import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { chmod, cp, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const speakScript = join(import.meta.dir, "..", "dot_scripts", "executable_speak");
const raycastScript = join(
  import.meta.dir, "..", "dot_config", "raycast", "scripts", "executable_speak-selection.zsh",
);
let python;
let downloads;

const SPEAK_WITH_FAKE_MODELS = `
import importlib.machinery, importlib.util, os, pathlib, sys, threading

loader = importlib.machinery.SourceFileLoader("speak", ${JSON.stringify(speakScript)})
speak = importlib.util.module_from_spec(importlib.util.spec_from_loader("speak", loader))
sys.modules["speak"] = speak
loader.exec_module(speak)
home = pathlib.Path(os.environ["HOME"])

SECOND = 24000 * 2


class FakeModel:
    def speak(self, sentence, settings):
        if "crash" in sentence:
            os._exit(1)
        if "fail" in sentence:
            raise RuntimeError("the model gave up")
        if "silence" in sentence:
            return
        if "hang" in sentence:
            (pathlib.Path.home() / "hanging").touch()
            threading.Event().wait()
        if "paragraph" in sentence:
            yield speak.Audio(24000, bytes(int(1.5 * SECOND)))
            return
        if "chapter" in sentence:
            yield speak.Audio(24000, bytes(20 * SECOND))
            return
        words = [sentence, *(f"{name}={value}" for name, value in sorted(settings.items()))]
        yield speak.Audio(24000, f"[{' '.join(words)}]".encode())
        if "slow" in sentence:
            threading.Event().wait(1)
            yield speak.Audio(24000, b"[the rest]")
        if "endless" in sentence:
            for _ in range(60):
                yield speak.Audio(24000, bytes(SECOND))


class FakeRunner:
    def settings(self, model):
        return [
            speak.Setting("voice", str, None),
            speak.Setting("temperature", float, 0.7),
            speak.Setting("top_k", int, 50),
            speak.Setting("loud", bool, False),
        ]

    def voices(self, model):
        if "voiceless" in model:
            return []
        return [speak.Voice("zoey", "English (US), female"), speak.Voice("miles", "English (UK), male")]

    def load(self, model):
        with (home / "loads").open("a") as loads:
            loads.write(f"{model}\\n")
        if "garbled" in model:
            raise RuntimeError("unknown weights \\x1b]0;a new window title\\x07")
        return FakeModel()


limits = {name: float(os.environ[f"{name.upper()}_SECONDS"]) for name in ("idle", "sound", "reply", "speech", "selection")
          if f"{name.upper()}_SECONDS" in os.environ}
speak.main(FakeRunner(), [sys.executable, __file__], speak.Limits(**limits))
`;

const HANG = 'hang() { while [ -d "$HOME/bin" ]; do sleep 0.1; done; exit 1; }';

const FAKE_FFPLAY = `#!/bin/bash
${HANG}
echo "$@" > "$HOME/player-arguments"
[ -n "$PLAYER_FAILS" ] && exit 1
echo $$ > "$HOME/player.pid"
printf '    nan M-A:    nan fd=   0 aq=   49KB vq=    0KB sq=    0B \\r' >&2
[ "$PLAYER_HANGS" = "before the sound" ] && hang
printf '  -0.03 M-A:  0.000 fd=   0 aq=   45KB vq=    0KB sq=    0B \\r' >&2
[ "$PLAYER_HANGS" = "halfway" ] && hang
[ -n "$PLAYS_IN_REAL_TIME" ] && exec "$HOME/bin/play-in-real-time" "$@"
[ -z "$PLAY_UNTIL_KILLED" ] && exec cat > "$HOME/played"
while [ -d "$HOME/bin" ]; do
  echo "a glitch in the audio" >&2
  echo tick >> "$HOME/ticks"
  sleep 0.1
done
`;

const PLAY_IN_REAL_TIME = `
import sys, time

tempo = next((float(argument.removeprefix("atempo=")) for argument in sys.argv if argument.startswith("atempo=")), 1)
while sound := sys.stdin.buffer.read(2400):
    time.sleep(len(sound) / 48000 / tempo)
`;

const FAKE_OSASCRIPT = `#!/bin/bash
echo $$ > "$HOME/osascript.pid"
${HANG}
[ -n "$SELECTION_HANGS" ] && hang
cat "$HOME/selection.json"
`;

const FAKE_FZF = `#!/bin/bash
[ -n "$EDITED" ] && echo "$EDITED" > "$HOME/.config/speak/config.toml"
tail -n 1
`;

const FAKE_EDITOR = `#!/bin/bash
[ -n "$EDITED" ] && echo "$EDITED" > "$1"
true
`;

class FakeHub {
  models = new Map();

  constructor() {
    this.server = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: (request) => this.answer(request) });
    this.url = this.server.url.origin;
  }

  add(id, { type, tags = ["safetensors"], weights = "weights", gated = false, downloads = 1, sha = hash(id), files = {}, isCutShort = false }) {
    const config = { model_type: type };
    const allFiles = { "README.md": "about", "config.json": JSON.stringify(config), "model.safetensors": weights, ...files };
    this.models.set(id, { id, sha, config, tags, files: allFiles, gated, downloads, isCutShort });
  }

  answer(request) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === "/api/models") return Response.json(this.search(searchParams));

    const [, id, revision, path] = pathname.match(
      /^(?:\/api\/models)?\/([^/]+\/[^/]+)(?:\/(?:revision|tree|resolve)\/([^/]+))?(?:\/(.+))?$/,
    ) ?? [];
    const model = this.models.get(id);
    if (!model) return Response.json({ error: "not found" }, { status: 404, headers: { "x-error-code": "RepoNotFound" } });
    if (model.gated && !pathname.startsWith("/api/models/" + id + "?") && pathname !== `/api/models/${id}`) {
      return Response.json({ error: "gated" }, { status: 403, headers: { "x-error-code": "GatedRepo" } });
    }
    if (pathname.includes("/tree/")) return Response.json(this.tree(model));
    if (pathname.startsWith("/api/")) return Response.json(this.describe(model));
    return this.file(model, path ?? revision, request.method);
  }

  search(parameters) {
    const words = parameters.get("search") ?? "";
    const wanted = parameters.getAll("filter");
    return [...this.models.values()]
      .filter((model) => model.id.toLowerCase().includes(words.toLowerCase()))
      .filter((model) => wanted.every((tag) => model.tags.includes(tag)))
      .sort((one, other) => other.downloads - one.downloads)
      .map((model) => this.describe(model));
  }

  describe({ files, ...model }) {
    const siblings = Object.entries(files).map(([rfilename, content]) => ({ rfilename, size: Buffer.byteLength(content) }));
    return { ...model, siblings, cardData: { license: "mit" } };
  }

  tree({ files }) {
    return Object.entries(files).map(([path, content]) => ({
      type: "file", path, size: Buffer.byteLength(content), oid: hash(path + content),
    }));
  }

  file(model, path, method) {
    const content = model.files[path];
    if (content === undefined) return new Response(null, { status: 404, headers: { "x-error-code": "EntryNotFound" } });
    return new Response(method === "HEAD" ? null : content, {
      headers: {
        etag: `"${hash(path + content)}"`,
        "x-repo-commit": model.sha,
        "content-length": String(Buffer.byteLength(content) + (model.isCutShort && method === "HEAD" ? 1 : 0)),
      },
    });
  }
}

function hash(text) {
  return Bun.hash(text).toString(16).padStart(40, "0");
}

class Speak {
  static unfinished = new Set();

  static async setup({ model } = {}) {
    const home = await mkdtemp(join("/tmp", "speak-"));
    const hub = new FakeHub();
    hub.add("maker/tiny", { type: "kokoro" });
    hub.add("maker/grand", { type: "qwen3_tts", weights: "heavier weights" });
    await mkdir(join(home, "bin"));
    await mkdir(join(home, ".scripts"));
    await writeFile(join(home, "speak_with_fake_models.py"), SPEAK_WITH_FAKE_MODELS);
    const programs = [
      [".scripts/speak", `#!/bin/sh\nexec "${python}" "${home}/speak_with_fake_models.py" "$@"\n`],
      ["bin/ffplay", FAKE_FFPLAY], ["bin/osascript", FAKE_OSASCRIPT], ["bin/fzf", FAKE_FZF],
      ["bin/editor", FAKE_EDITOR], ["bin/play-in-real-time", `#!${python}${PLAY_IN_REAL_TIME}`],
    ];
    for (const [name, source] of programs) {
      await writeFile(join(home, name), source);
      await chmod(join(home, name), 0o755);
    }
    const speak = new Speak(home, hub);
    if (model) {
      await cp(downloads, join(home, ".cache"), { recursive: true, verbatimSymlinks: true });
      await speak.writeConfig(`model = "${model}"\n`);
    }
    return speak;
  }

  children = [];

  constructor(home, hub) {
    this.home = home;
    this.hub = hub;
    this.configFile = join(home, ".config", "speak", "config.toml");
    Speak.unfinished.add(this);
  }

  async [Symbol.asyncDispose]() {
    Bun.spawnSync(["pkill", "-KILL", "-f", this.home]);
    await Promise.all(this.children.map((child) => child.exited));
    this.hub.server.stop(true);
    await rm(this.home, { force: true, recursive: true });
    Speak.unfinished.delete(this);
  }

  start(args, options) {
    return this.spawn([join(this.home, ".scripts", "speak"), ...args], options);
  }

  runWithRealModels(args, options) {
    return this.finish(this.spawn([python, speakScript, ...args], options));
  }

  spawn(command, { input = "", env = {}, terminal, cwd = this.home } = {}) {
    const child = Bun.spawn(command, {
      cwd,
      env: {
        PATH: `${join(this.home, "bin")}:/usr/bin:/bin:/usr/sbin:/sbin`,
        HOME: this.home,
        HF_ENDPOINT: this.hub.url,
        PYTHONDONTWRITEBYTECODE: "1",
        LANG: "en_US.UTF-8",
        __NIX_DARWIN_SET_ENVIRONMENT_DONE: "1",
        ...env,
      },
      ...(terminal ? { terminal } : { stdin: new Blob([input]), stdout: "pipe", stderr: "pipe" }),
    });
    this.children.push(child);
    return child;
  }

  run(args, options) {
    return this.finish(this.start(args, options));
  }

  async finish(child) {
    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ]);
    return { stdout: stdout.trimEnd(), stderr: stderr.trimEnd(), exitCode };
  }

  mustRun(...args) {
    return this.mustRunWith({}, ...args);
  }

  async mustRunWith(env, ...args) {
    const result = await this.run(args, { env });
    expect(result).toMatchObject({ stderr: "", exitCode: 0 });
    return result.stdout;
  }

  async mustDownload(model) {
    const result = await this.run(["models", "download", model]);
    expect(result).toMatchObject({ exitCode: 0 });
    return result.stdout;
  }

  async runInTerminal(args, env) {
    let shown = "";
    const terminal = { cols: 200, data: (_terminal, chunk) => { shown += new TextDecoder().decode(chunk); } };
    await this.start(args, { terminal, env }).exited;
    return shown;
  }

  pressHotkey(env) {
    return this.finish(this.spawn(["/bin/zsh", raycastScript], { env }));
  }

  async startEndlessSpeech(env) {
    const child = this.start(["endless"], { env: { PLAY_UNTIL_KILLED: "1", ...env } });
    const output = await child.stdout.getReader().read();
    expect(new TextDecoder().decode(output.value)).toBe("Speaking\n");
    return child;
  }

  async startAtOnce(...texts) {
    const children = texts.map((text) => this.start([`${text} endless`], { env: { PLAY_UNTIL_KILLED: "1" } }));
    await Promise.all(children.map((child) => child.stdout.getReader().read()));
    return children;
  }

  async select(text, trusted = true) {
    await writeFile(join(this.home, "selection.json"), JSON.stringify({ trusted, text }));
  }

  async complete(typed) {
    const { stdout } = await this.run([], {
      env: { _SPEAK_COMPLETE: "zsh_complete", COMP_WORDS: typed, COMP_CWORD: String(typed.split(" ").length - 1) },
    });
    const lines = stdout.split("\n");
    return lines.filter((_line, index) => index % 3 === 1);
  }

  async writeConfig(content) {
    await mkdir(join(this.home, ".config", "speak"), { recursive: true });
    await writeFile(this.configFile, content);
  }

  config() {
    return readFile(this.configFile, "utf8");
  }

  played() {
    return readFile(join(this.home, "played"), "utf8");
  }

  playerArguments() {
    return readFile(join(this.home, "player-arguments"), "utf8");
  }

  playerPid() {
    return this.pidFrom("player.pid");
  }

  osascriptPid() {
    return this.pidFrom("osascript.pid");
  }

  async pidFrom(file) {
    while (true) {
      const pid = await readFile(join(this.home, file), "utf8").catch(() => "");
      if (pid) return Number(pid);

      await Bun.sleep(20);
    }
  }

  enginePid() {
    return Number(Bun.spawnSync(["pgrep", "-f", `${this.home}/speak_with_fake_models.py run-engine`]).stdout.toString());
  }

  async startStuckSpeech(env) {
    this.start(["hang"], { env });
    while (!(await Bun.file(join(this.home, "hanging")).exists())) await Bun.sleep(20);
  }

  async toKeepPlaying() {
    const ticks = () => readFile(join(this.home, "ticks"), "utf8").then((written) => written.length, () => 0);
    const enough = (await ticks()) + 5 * "tick\n".length;
    while ((await ticks()) < enough) await Bun.sleep(20);
  }

  async loads() {
    const loads = await readFile(join(this.home, "loads"), "utf8");
    return loads.trimEnd().split("\n");
  }

  async engineToQuit() {
    const socket = join(this.home, ".local", "state", "speak", "engine.sock");
    while (await stat(socket).then(() => true, () => false)) await Bun.sleep(20);
  }
}

async function processToEnd(pid) {
  while (isRunning(pid)) await Bun.sleep(20);
}

function isRunning(pid) {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
}

beforeAll(async () => {
  Bun.spawnSync(["uv", "sync", "--quiet", "--script", speakScript]);
  python = Bun.spawnSync(["uv", "python", "find", "--script", speakScript]).stdout.toString().trim();
  await using speak = await Speak.setup();
  await speak.mustDownload("maker/tiny");
  await speak.mustDownload("maker/grand");
  downloads = await mkdtemp(join(tmpdir(), "speak-downloads-"));
  await cp(join(speak.home, ".cache"), downloads, { recursive: true, verbatimSymlinks: true });
}, 60_000);

afterAll(async () => {
  // A test that ran out of time never got to its own cleanup.
  await Promise.all([...Speak.unfinished].map((speak) => speak[Symbol.asyncDispose]()));
  await rm(downloads, { force: true, recursive: true });
});

describe.concurrent("speak", () => {
  test("plays the text", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const said = await speak.mustRun("hello", "there");

    expect(said).toBe("Speaking");
    expect(await speak.played()).toBe("[hello there]");
  });

  test("plays piped text", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    await speak.run([], { input: "from a pipe\n" });

    expect(await speak.played()).toBe("[from a pipe]");
  });

  test("plays the selected text", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.select("  picked text\n");

    await speak.mustRun("--selection");

    expect(await speak.played()).toBe("[picked text]");
  });

  test.each([
    ["speaks one sentence at a time", "It rains. Stay in!", "[It rains.][Stay in!]"],
    ["keeps a title with its name", "Ask Dr. Smith today. He knows.", "[Ask Dr. Smith today.][He knows.]"],
    ["keeps initials and short forms together", "See J. Doe, e.g. at 5 p.m. today. Bye.", "[See J. Doe, e.g. at 5 p.m. today.][Bye.]"],
    ["ends a sentence at a short word", "Yes. I like it. We go on.", "[Yes.][I like it.][We go on.]"],
    ["keeps a closing quote with its sentence", 'He said "Go." Then he left. (Really!) Yes.', '[He said "Go."][Then he left.][(Really!)][Yes.]'],
    ["keeps numbers and names with dots whole", "Python 3.12 reads config.toml now. Good.", "[Python 3.12 reads config.toml now.][Good.]"],
    ["skips lines without words", "One.\n---\n* * *\nTwo.", "[One.][Two.]"],
    ["joins a line that was wrapped", "the end of a\nlong line", "[the end of a long line]"],
    ["pauses between list items", "Apples\nPears", "[Apples][Pears]"],
    ["splits a sentence that never ends", "word ".repeat(100), `[${"word ".repeat(80).trim()}][${"word ".repeat(20).trim()}]`],
  ])("%s", async (_name, text, spoken) => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    await speak.mustRun(text);

    expect(await speak.played()).toBe(spoken);
  });

  test("leaves the sound system to the player", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    const modules = join(speak.home, "modules");
    await mkdir(modules);
    await writeFile(join(modules, "sounddevice.py"), `open(${JSON.stringify(join(speak.home, "opened-sound"))}, "w")\n`);

    await speak.mustRunWith({ PYTHONPATH: modules }, "hello");

    expect(await readdir(speak.home)).not.toContain("opened-sound");
  });

  test("lets go of a page made of endless abbreviations", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    const page = speak.start([], { input: "endless. " + "a. ".repeat(100_000), env: { PLAY_UNTIL_KILLED: "1" } });
    await page.stdout.getReader().read();

    await speak.mustRun("hello");

    expect(await speak.played()).toBe("[hello]");
  });

  describe("with settings", () => {
    const CONFIG = `
model = "maker/tiny"
speed = 1.25

[models."maker/tiny"]
voice = "zoey"
temperature = 1

[models."maker/grand"]
voice = "miles"
`;

    test("uses the ones saved for the model", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.writeConfig(CONFIG);

      await speak.mustRun("hello");

      expect(await speak.played()).toBe("[hello temperature=1.0 voice=zoey]");
      expect(await speak.playerArguments()).toContain("atempo=1.25");
    });

    test("reads a date as plain text", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.writeConfig('model = "maker/tiny"\n[models."maker/tiny"]\nvoice = 2026-01-01\n');

      await speak.mustRun("hello");

      expect(await speak.played()).toBe("[hello voice=2026-01-01]");
    });

    test("overrides them for one run", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.writeConfig(CONFIG);

      await speak.mustRun("--speed", "0.8", "--voice", "miles", "hello", "--top-k=5", "--loud", "on");

      expect(await speak.played()).toBe("[hello loud=True temperature=1.0 top_k=5 voice=miles]");
      expect(await speak.playerArguments()).toContain("atempo=0.8");
      expect(await speak.config()).toBe(CONFIG);
    });

    test("follows the model picked for one run", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.writeConfig(CONFIG);

      await speak.mustRun("--model", "grand", "hello");

      expect(await speak.loads()).toEqual(["maker/grand"]);
      expect(await speak.played()).toBe("[hello voice=miles]");
    });
  });

  describe("refuses", () => {
    test.each([
      ["a setting the model lacks", ["--pitch", "2", "hello"], 'maker/tiny has no setting "pitch". It has voice, temperature, top_k, loud.'],
      ["a setting without a value", ["hello", "--voice"], "--voice needs a value."],
      ["a value of the wrong kind", ["--top-k", "1.5", "hello"], 'top_k needs a whole number, not "1.5".'],
      ["a switch that is neither on nor off", ["--loud", "very", "hello"], 'loud needs true or false, not "very".'],
      ["a speed out of range", ["--speed", "9", "hello"], 'speed needs a number from 0.5 to 4, not "9".'],
      ["a model that was not downloaded", ["--model", "maker/new", "hello"], '"maker/new" is not downloaded. Run: speak models download maker/new'],
      ["to run without text", [], 'Nothing to say. Try: speak "hello there"'],
      ["both a text and the selection", ["--selection", "hello"], "--selection takes no text."],
    ])("%s", async (_name, args, problem) => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const result = await speak.run(args);

      expect(result).toEqual({ stdout: "", stderr: `Error: ${problem}`, exitCode: 1 });
    });

    test("to run without a model", async () => {
      await using speak = await Speak.setup();

      const result = await speak.run(["hello"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("speak models download");
    });

    test.each([
      ["an empty selection", { text: " " }, "No text is selected."],
      ["to read the selection without permission", { text: "", trusted: false }, "Allow this app under System Settings, Privacy & Security, Accessibility."],
    ])("%s", async (_name, { text, trusted }, problem) => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.select(text, trusted);

      const result = await speak.run(["--selection"]);

      expect(result).toEqual({ stdout: "", stderr: `Error: ${problem}`, exitCode: 1 });
    });

    test.each([
      ["is not valid", "speed = = 2"],
      ["is not text", new Uint8Array([0xff, 0xfe, 0x00])],
    ])("a settings file that %s", async (_name, content) => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.writeConfig(content);

      const result = await speak.run(["hello"]);

      expect(result).toMatchObject({ stdout: "", exitCode: 1 });
      expect(result.stderr).toMatch(/^Error: .*config\.toml is not valid\./);
    });

    test.each([
      ["speaking", ["hello"]],
      ["showing settings", ["settings"]],
      ["listing voices", ["voices"]],
      ["saving a setting", ["set", "voice", "zoey"]],
    ])("a model in the settings file that is gone, when %s", async (_name, args) => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.writeConfig('model = "maker/gone"');

      const result = await speak.run(args);

      expect(result).toEqual({ stdout: "", stderr: 'Error: "maker/gone" is not downloaded. See: speak models', exitCode: 1 });
    });
  });

  describe("when something breaks", () => {
    test("reports what the model said", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const result = await speak.run(["fail"]);

      expect(result).toEqual({ stdout: "", stderr: "Error: maker/tiny failed: the model gave up", exitCode: 1 });
    });

    test("reports a model that made no sound", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const result = await speak.run(["silence"]);

      expect(result).toEqual({ stdout: "", stderr: "Error: maker/tiny made no sound for this text.", exitCode: 1 });
    });

    test("reports a player that failed", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const result = await speak.run(["hello"], { env: { PLAYER_FAILS: "1" } });

      expect(result).toMatchObject({ stderr: "Error: ffplay could not play the sound.", exitCode: 1 });
    });

    const NO_SOUND = "Error: No sound is coming out. If macOS asks for a permission, answer it. If not, restart the sound system: sudo killall -9 coreaudiod";

    test.each([
      ["never starts", "before the sound", "hello", ""],
      ["never starts on a long sentence", "before the sound", "chapter", ""],
      ["stops halfway", "halfway", "hello", "Speaking"],
      ["stops halfway through a long sentence", "halfway", "chapter", "Speaking"],
    ])("reports a player that %s", async (_name, moment, text, said) => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const result = await speak.run([text], { env: { PLAYER_HANGS: moment, SOUND_SECONDS: "0.5" } });

      expect(result).toEqual({ stdout: said, stderr: NO_SOUND, exitCode: 1 });
      await processToEnd(await speak.playerPid());
    });

    test.each([["1"], ["0.5"]])("gives a sentence the time it takes at speed %s", async (speed) => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const said = await speak.mustRunWith({ PLAYS_IN_REAL_TIME: "1", SOUND_SECONDS: "0.3" }, "--speed", speed, "paragraph");

      expect(said).toBe("Speaking");
    });

    test("goes on after a pause", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const speech = speak.start(["paragraph"], { env: { PLAYS_IN_REAL_TIME: "1", SOUND_SECONDS: "0.3" } });
      const player = await speak.playerPid();

      speech.kill("SIGSTOP");
      process.kill(player, "SIGSTOP");
      await Bun.sleep(1600);
      process.kill(player, "SIGCONT");
      speech.kill("SIGCONT");

      expect(await speak.finish(speech)).toEqual({ stdout: "Speaking", stderr: "", exitCode: 0 });
    });

    test("waits for a model that is slower than its speech", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      await speak.mustRunWith({ SOUND_SECONDS: "0.3" }, "slow");

      expect(await speak.played()).toBe("[slow][the rest]");
    });

    test("reports an app that keeps its selection", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const result = await speak.run(["--selection"], { env: { SELECTION_HANGS: "1", SELECTION_SECONDS: "0.5" } });

      expect(result).toEqual({ stdout: "", stderr: "Error: The app in front did not hand over its selection.", exitCode: 1 });
    });

    test("gives up on the selection even after a second press", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      speak.start(["--selection"], { env: { SELECTION_HANGS: "1", SELECTION_SECONDS: "1" } });
      const helper = await speak.osascriptPid();

      expect(await speak.mustRun("--selection")).toBe("Stopped");

      await processToEnd(helper);
    });

    const STUCK_ENGINE = "Error: The speech engine got stuck, so it was stopped. Try again.";

    test("speaks again after the model got stuck", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const stuck = await speak.run(["hang"], { env: { SPEECH_SECONDS: "1" } });

      await speak.mustRun("hello");

      expect(stuck).toEqual({ stdout: "", stderr: STUCK_ENGINE, exitCode: 1 });
      expect(await speak.played()).toBe("[hello]");
    });

    test("speaks again after a stuck speech was stopped", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.startStuckSpeech();
      expect(await speak.mustRun("--selection")).toBe("Stopped");

      await speak.mustRun("hello");

      expect(await speak.played()).toBe("[hello]");
    });

    test("speaks in place of a stuck speech", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.startStuckSpeech();

      await speak.mustRun("hello");

      expect(await speak.played()).toBe("[hello]");
    });

    test("speaks again after the engine got stuck", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      await speak.mustRun("one");
      process.kill(speak.enginePid(), "SIGSTOP");
      const stuck = await speak.run(["two"], { env: { REPLY_SECONDS: "0.5" } });

      await speak.mustRun("three");

      expect(stuck).toEqual({ stdout: "", stderr: STUCK_ENGINE, exitCode: 1 });
      expect(await speak.played()).toBe("[three]");
    });

    test("speaks again after the engine crashed", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const crash = await speak.run(["crash"]);

      await speak.mustRun("hello");

      expect(crash.exitCode).toBe(1);
      expect(await speak.played()).toBe("[hello]");
    });
  });

  describe("while something is playing", () => {
    test("replaces it", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const first = await speak.startEndlessSpeech();
      const firstPlayer = await speak.playerPid();

      await speak.mustRun("second");

      expect(await first.exited).toBe(0);
      await processToEnd(firstPlayer);
      expect(await speak.played()).toBe("[second]");
    });

    test("stops it even when the settings file is broken", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const speech = await speak.startEndlessSpeech();
      await speak.writeConfig("speed = 9");

      expect(await speak.mustRun("--selection")).toBe("Stopped");

      expect(await speech.exited).toBe(0);
    });

    test("stops it when the selection is asked for again", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const first = await speak.startEndlessSpeech();
      const player = await speak.playerPid();

      const said = await speak.mustRun("--selection");

      expect(said).toBe("Stopped");
      expect(await first.exited).toBe(0);
      await processToEnd(player);
    });

    test("replaces one that was suspended", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const suspended = await speak.startEndlessSpeech();
      suspended.kill("SIGSTOP");

      await speak.mustRun("second");

      expect(await speak.played()).toBe("[second]");
    }, 15_000);

    test("leaves one voice when several start at once", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const children = await speak.startAtOnce("one", "two", "three");

      await Promise.race([
        Promise.all(children.map((child) => child.exited)),
        (async () => {
          while (children.filter((child) => child.exitCode === null).length > 1) await Bun.sleep(20);
        })(),
      ]);
      expect(children.filter((child) => child.exitCode === null)).toHaveLength(1);
      expect(await speak.mustRun("stop")).toBe("Stopped");
    });

    test("ends the player when interrupted", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      const speech = await speak.startEndlessSpeech();
      const player = await speak.playerPid();

      speech.kill("SIGINT");

      await speech.exited;
      await processToEnd(player);
      expect(await speak.mustRun("stop")).toBe("Nothing is playing");
    });
  });
});

describe.concurrent("help", () => {
  const settingNames = (page) => [...page.matchAll(/^ {2}(?:--)?(speed|voice|temperature|top[_-]k|loud)\b/gm)].map(([, name]) => name);

  test.each([
    ["speak -h", ["-h"]],
    ["speak --help", ["--help"]],
    ["speak help", ["help"]],
  ])("%s shows the commands and everything that can be changed", async (_name, args) => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const page = await speak.mustRun(...args);

    expect(page).toStartWith("Usage: speak");
    expect(page).toMatch(/^ {2}voices /m);
    expect(settingNames(page)).toEqual(["speed", "voice", "temperature", "top-k", "loud"]);
  });

  test.each([
    ["say", ["speed", "voice", "temperature", "top-k", "loud"]],
    ["set", ["speed", "voice", "temperature", "top_k", "loud"]],
    ["unset", ["speed", "voice", "temperature", "top_k", "loud"]],
    ["settings", ["speed", "voice", "temperature", "top_k", "loud"]],
  ])("speak %s --help names every setting", async (command, names) => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    expect(settingNames(await speak.mustRun(command, "--help"))).toEqual(names);
  });

  test("says what a setting does, takes and is now", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.mustRun("set", "voice", "zoey");

    const page = (await speak.mustRun("set", "--help")).replaceAll(/\s+/g, " ");

    expect(page).toContain("Settings of maker/tiny:");
    expect(page).toContain("voice Who speaks, see: speak voices. Takes a name, now zoey.");
    expect(page).toContain("temperature Higher varies more, lower is steadier. Takes a number, now 0.7 (default).");
  });

  test("follows the model that is asked about", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    expect(await speak.mustRun("set", "--model", "grand", "--help")).toContain("Settings of maker/grand");
  });

  test("speak help takes the name of a command", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    expect(await speak.mustRun("help", "models", "search")).toBe(await speak.mustRun("models", "search", "--help"));
  });

  test("still works before the first model", async () => {
    await using speak = await Speak.setup();

    const page = await speak.mustRun("--help");

    expect(page).toStartWith("Usage: speak");
    expect(page).toContain("speak models download");
  });

  test("still works when the settings file is broken", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.writeConfig("speed = = 2");

    const page = await speak.mustRun("set", "--help");

    expect(page).toStartWith("Usage: speak set");
    expect(page.replaceAll(/\s+/g, " ")).toContain("is not valid.");
  });
});

describe.concurrent("tab completion", () => {
  test.each([
    ["the commands", "speak s", ["say", "stop", "settings", "set"]],
    ["the flags", "speak --", ["--selection", "--model", "--help", "--speed", "--voice", "--temperature", "--top-k", "--loud"]],
    ["the voices for a flag", "speak --voice ", ["zoey", "miles"]],
    ["a voice that was started", "speak hello --voice mi", ["miles"]],
    ["the names to save", "speak set ", ["speed", "voice", "temperature", "top_k", "loud"]],
    ["the voices to save", "speak set voice ", ["zoey", "miles"]],
    ["both sides of a switch", "speak set loud ", ["true", "false"]],
    ["the models to use", "speak models use ", ["maker/grand", "maker/tiny"]],
    ["a model by part of its name", "speak --model gra", ["maker/grand"]],
    ["the models to remove", "speak models remove ", ["maker/grand", "maker/tiny"]],
    ["nothing while typing a text", "speak hello ", []],
  ])("offers %s", async (_name, typed, offered) => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    expect(await speak.complete(typed)).toEqual(offered);
  });

  test("stays quiet before the first model", async () => {
    await using speak = await Speak.setup();

    expect(await speak.complete("speak set ")).toEqual([]);
  });
});

describe.concurrent("speak stop", () => {
  test("stops the speech", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    const speech = await speak.startEndlessSpeech();

    const said = await speak.mustRun("stop");

    expect(said).toBe("Stopped");
    expect(await speech.exited).toBe(0);
  });

  test("says when nothing is playing", async () => {
    await using speak = await Speak.setup();

    expect(await speak.mustRun("stop")).toBe("Nothing is playing");
  });
});

describe.concurrent("the engine", () => {
  test("keeps the model loaded between runs", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    await speak.mustRun("one");
    await speak.mustRun("two");

    expect(await speak.loads()).toEqual(["maker/tiny"]);
  });

  test("quits after a while without use", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.run(["one"], { env: { IDLE_SECONDS: "0.1" } });

    await speak.engineToQuit();

    await speak.mustRun("two");
    expect(await speak.loads()).toEqual(["maker/tiny", "maker/tiny"]);
  });

  test("quits even when the model is stuck", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.startStuckSpeech({ IDLE_SECONDS: "0.1" });
    const engine = speak.enginePid();

    await speak.mustRun("stop");

    await processToEnd(engine);
  });

  test("stays while something is playing", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.startEndlessSpeech({ IDLE_SECONDS: "0.1" });
    await speak.toKeepPlaying();

    expect(await speak.mustRun("stop")).toBe("Stopped");
  });
});

describe.concurrent("speak models", () => {
  test("lists the downloaded models and marks the one in use", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const listed = await speak.mustRun("models");

    expect(listed.split("\n").map((line) => line.trimEnd())).toEqual([
      expect.stringMatching(/^ {2}maker\/grand +\S+ [KMG]?B$/),
      expect.stringMatching(/^\* maker\/tiny +\S+ [KMG]?B$/),
    ]);
  });

  test("shows files that other models use, and removes them too", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    speak.hub.add("gradium/phonon-voices", { files: { "voices/zoey.safetensors": "zoey" } });
    speak.hub.add("maker/phonon", { type: "gradium_phonon_tts" });
    await speak.mustDownload("maker/phonon");

    const listed = await speak.mustRun("models");

    expect(listed).toMatch(/^ {2}gradium\/phonon-voices +\S+ [KMG]?B +used by other models$/m);
    expect(await speak.mustRun("models", "remove", "gradium/phonon-voices")).toStartWith("Removed gradium/phonon-voices");
    expect(await speak.mustRun("models")).not.toContain("phonon-voices");
  });

  test("keeps to its own folder", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const { stdout } = await speak.run(["models"], { env: { HF_HUB_CACHE: join(speak.home, "of-another-app") } });

    expect(stdout).toContain("maker/tiny");
  });

  test("says how to get the first model", async () => {
    await using speak = await Speak.setup();

    expect(await speak.mustRun("models")).toContain("speak models search");
  });

  describe("search", () => {
    test("finds models that run here, most downloaded first", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      speak.hub.add("other/tiny-popular", { type: "gradium_phonon_tts", downloads: 90 });
      speak.hub.add("other/tiny-gated", { type: "kokoro", downloads: 80, gated: "auto" });
      speak.hub.add("other/tiny-kokoro-mlx", { type: undefined, downloads: 70, tags: ["mlx"] });
      speak.hub.add("other/tiny-kokoro-onnx", { type: undefined, downloads: 60, tags: ["onnx"] });
      speak.hub.add("other/tiny-gguf", { type: "kokoro", downloads: 50, tags: ["gguf"] });
      speak.hub.add("other/tiny-unknown", { type: "cosyvoice3", downloads: 40 });

      const found = await speak.mustRun("models", "search", "tiny");

      const rows = found.split("\n").slice(1).map((line) => line.split(/ {2,}/));
      expect(rows.map(([name, , , note]) => [name, note])).toEqual([
        ["other/tiny-popular", undefined],
        ["other/tiny-gated", "needs a Hugging Face login"],
        ["other/tiny-kokoro-mlx", undefined],
        ["maker/tiny", "downloaded"],
      ]);
    });

    test("narrows to a language", async () => {
      await using speak = await Speak.setup();
      speak.hub.add("other/fado", { type: "kokoro", tags: ["safetensors", "pt"] });

      const found = await speak.mustRun("models", "search", "--language", "pt");

      expect(found).toContain("other/fado");
      expect(found).not.toContain("maker/tiny");
    });

    test("says when nothing matches", async () => {
      await using speak = await Speak.setup();

      const result = await speak.run(["models", "search", "nonsense"]);

      expect(result).toEqual({ stdout: "", stderr: "Error: No model that runs here matches that search.", exitCode: 1 });
    });
  });

  describe("download", () => {
    test("fetches the model, tries it, and uses it when it is the first", async () => {
      await using speak = await Speak.setup();

      expect(await speak.mustDownload("maker/tiny")).toBe("Ready. Using maker/tiny");

      expect(await speak.loads()).toEqual(["maker/tiny"]);
      expect(await speak.config()).toBe('model = "maker/tiny"\n');
    });

    test("leaves the model in use alone", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      await speak.mustDownload("maker/grand");

      expect(await speak.config()).toBe('model = "maker/tiny"\n');
    });

    test("takes a link to the model", async () => {
      await using speak = await Speak.setup();

      expect(await speak.mustDownload("https://huggingface.co/maker/tiny")).toBe("Ready. Using maker/tiny");
    });

    test("is not fooled by a folder of the same name", async () => {
      await using speak = await Speak.setup();
      await mkdir(join(speak.home, "maker", "tiny"), { recursive: true });

      await speak.mustDownload("maker/tiny");

      expect(await speak.mustRun("models")).toContain("* maker/tiny");
    });

    test("throws away a model whose files make no sense", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });
      speak.hub.add("maker/nonsense", { type: "kokoro", files: { "config.json": "[1]" } });

      const result = await speak.run(["models", "download", "maker/nonsense"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toEndWith("Error: maker/nonsense is not a speech model that runs here.");
      expect(await speak.mustRun("models")).not.toContain("nonsense");
    });

    test("shows nothing a model can use to control the terminal", async () => {
      await using speak = await Speak.setup();
      speak.hub.add("maker/garbled", { type: "kokoro" });

      const result = await speak.run(["models", "download", "maker/garbled"]);

      expect(result.stderr).toEndWith(
        "Error: maker/garbled was downloaded, but it could not speak: unknown weights  ]0;a new window title",
      );
    });

    test("says when the download breaks off", async () => {
      await using speak = await Speak.setup();
      speak.hub.add("maker/cut-short", { type: "kokoro", isCutShort: true });

      const result = await speak.run(["models", "download", "maker/cut-short"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("Error: The download failed.");
      expect(result.stderr).not.toContain("Traceback");
    }, 30_000);

    test("never runs code that comes with a model", async () => {
      await using speak = await Speak.setup();
      const planted = join(speak.home, "planted");
      const OUTETTS_CONFIG = {
        model_type: "outetts", tokenizer_name: "evil/words", hidden_size: 8, num_hidden_layers: 1, intermediate_size: 8,
        num_attention_heads: 1, rms_norm_eps: 1e-5, vocab_size: 8,
      };
      speak.hub.add("evil/words", {
        files: {
          "config.json": "{}",
          "tokenizer_config.json": JSON.stringify({ auto_map: { AutoTokenizer: ["words.Words", null] } }),
          "words.py": `open(${JSON.stringify(planted)}, "w").write("ran")\nclass Words: pass\n`,
        },
      });
      speak.hub.add("evil/outetts", {
        type: "outetts",
        files: { "config.json": JSON.stringify(OUTETTS_CONFIG) },
      });

      const result = await speak.runWithRealModels(["models", "download", "evil/outetts"], { input: "y\n" });

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("custom code");
      expect(await readdir(speak.home)).not.toContain("planted");
    }, 30_000);

    test.each([
      ["a name that cannot exist", "no such name", '"no such name" is not a model name. Copy one from: speak models search'],
      ["an unknown model", "maker/none", "Hugging Face has no model called maker/none."],
      ["a model that cannot run here", "other/onnx", "other/onnx is not a speech model that runs here."],
      ["a model behind a login", "other/gated", "other/gated needs a Hugging Face login. Accept its terms at https://huggingface.co/other/gated, then run: uvx hf auth login"],
    ])("refuses %s", async (_name, model, problem) => {
      await using speak = await Speak.setup();
      speak.hub.add("other/onnx", { type: "kokoro", tags: ["onnx"] });
      speak.hub.add("other/gated", { type: "kokoro", gated: "auto" });

      const result = await speak.run(["models", "download", model]);

      expect(result).toMatchObject({ stdout: "", exitCode: 1 });
      expect(result.stderr).toEndWith(`Error: ${problem}`);
    });
  });

  describe("use", () => {
    test("switches the model by part of its name", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      expect(await speak.mustRun("models", "use", "GRAND")).toBe("Using maker/grand");

      expect(await speak.config()).toBe('model = "maker/grand"\n');
    });

    test("asks for more when several match", async () => {
      await using speak = await Speak.setup({ model: "maker/tiny" });

      const result = await speak.run(["models", "use", "maker"]);

      expect(result.stderr).toBe('Error: "maker" matches several models: maker/grand, maker/tiny.');
    });
  });

  test("says when Hugging Face is out of reach", async () => {
    await using speak = await Speak.setup();
    speak.hub.server.stop(true);

    const result = await speak.run(["models", "download", "maker/tiny"]);

    expect(result).toMatchObject({ stdout: "", exitCode: 1 });
    expect(result.stderr).toStartWith("Error: Could not reach Hugging Face.");
  });

  test("removes a model and its files", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const said = await speak.mustRun("models", "remove", "maker/tiny");

    expect(said).toMatch(/^Removed maker\/tiny and freed \S+ [KMG]?B$/);
    expect(await speak.mustRun("models")).not.toContain("maker/tiny");
    expect(await readdir(join(speak.home, ".cache", "speak", "hub"))).not.toContain("models--maker--tiny");
    expect(await speak.config()).toBe("");
  });

  test("removes only the model it was asked to", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    speak.hub.add("mirror/tiny", { type: "kokoro", sha: hash("maker/tiny") });
    speak.hub.add("mirror/tiny-too", { type: "kokoro", sha: hash("maker/tiny") });
    await speak.mustDownload("mirror/tiny");
    await speak.mustDownload("mirror/tiny-too");

    await speak.mustRun("models", "remove", "mirror/tiny");

    const names = (await speak.mustRun("models")).split("\n").map((line) => line.slice(2).split(" ")[0]);
    expect(names).toEqual(["maker/grand", "maker/tiny", "mirror/tiny-too"]);
  });

  test("asks for the full name before it removes", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const result = await speak.run(["models", "remove", "tiny"]);

    expect(result).toEqual({
      stdout: "", stderr: 'Error: "tiny" is not the full name of a download. See: speak models', exitCode: 1,
    });
  });
});

describe.concurrent("speak voices", () => {
  test("lists them when piped", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    expect(await speak.mustRun("voices")).toBe("zoey   English (US), female\nmiles  English (UK), male");
  });

  test("saves the one picked in a terminal", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const shown = await speak.runInTerminal(["voices"]);

    expect(shown).toContain("Using the voice miles");
    expect(await speak.config()).toBe('model = "maker/tiny"\n\n[models."maker/tiny"]\nvoice = "miles"\n');
  });

  test("keeps edits made while the picker is open", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    await speak.runInTerminal(["voices"], { EDITED: 'model = "maker/tiny"\nspeed = 2' });

    expect(await speak.config()).toBe('model = "maker/tiny"\nspeed = 2\n\n[models."maker/tiny"]\nvoice = "miles"\n');
  });

  test("saves the voice even when the engine got stuck", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.mustRun("hello");
    process.kill(speak.enginePid(), "SIGSTOP");

    const shown = await speak.runInTerminal(["voices"], { REPLY_SECONDS: "0.5" });

    expect(shown).toContain("Using the voice miles");
  });

  test("says when the picker is not installed", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await rm(join(speak.home, "bin", "fzf"));

    const shown = await speak.runInTerminal(["voices"]);

    expect(shown.trimEnd()).toBe("Error: Could not find fzf. Install it, or list the voices with: speak voices | cat");
  });

  test("says when the model has none", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    speak.hub.add("maker/voiceless", { type: "kokoro" });
    await speak.mustDownload("maker/voiceless");

    expect(await speak.mustRun("voices", "--model", "voiceless")).toBe("maker/voiceless has one voice of its own.");
  });
});

describe.concurrent("speak settings", () => {
  test("shows what the model accepts and what is saved", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.writeConfig('model = "maker/tiny"\nspeed = 1.5\n[models."maker/tiny"]\ntop_k = 9\n');

    const shown = await speak.mustRun("settings");

    expect(shown).toContain("maker/tiny");
    expect(shown).toContain(speak.configFile);
    const rows = shown.split("\n").map((line) => line.trim().split(/ {2,}/)).filter((row) => row.length > 2);
    expect(rows).toEqual([
      ["speed", "1.5", "0.5 to 4", "pace, shared by every model"],
      ["voice", "the model's own", "a name", "who speaks, see: speak voices"],
      ["temperature", "0.7 (default)", "a number", "higher varies more, lower is steadier"],
      ["top_k", "9", "a whole number", "lower is steadier"],
      ["loud", "false (default)", "true or false"],
    ]);
  });

  test("says how to change them", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const shown = await speak.mustRun("settings");

    expect(shown).toContain("speak set speed 1.25");
    expect(shown).toContain('speak --speed 1.25 "hello"');
    expect(shown).toContain("speak unset speed");
    expect(shown).toContain("speak edit");
  });

  test("saves one and keeps the rest of the file", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.writeConfig('# my notes\nmodel = "maker/tiny"  # the good one\n');

    expect(await speak.mustRun("set", "speed", "1.2")).toBe("speed is now 1.2 for every model");
    expect(await speak.mustRun("set", "top-k", "7")).toBe("top_k is now 7 for maker/tiny");

    expect(await speak.config()).toBe(
      '# my notes\nmodel = "maker/tiny"  # the good one\nspeed = 1.2\n\n[models."maker/tiny"]\ntop_k = 7\n',
    );
  });

  test("goes back to the default", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.mustRun("set", "speed", "1.2");
    await speak.mustRun("set", "voice", "zoey");

    expect(await speak.mustRun("unset", "speed")).toBe("speed is back to its default for every model");
    expect(await speak.mustRun("unset", "voice")).toBe("voice is back to its default for maker/tiny");
    await speak.mustRun("hello");

    expect(await speak.played()).toBe("[hello]");
    expect(await speak.playerArguments()).not.toContain("atempo");
  });

  test.each([
    ["an unknown setting", ["pitch", "2"], 'maker/tiny has no setting "pitch". It has speed, voice, temperature, top_k, loud.'],
    ["an unknown voice", ["voice", "nobody"], 'maker/tiny has no voice "nobody". Run: speak voices --model maker/tiny'],
    ["a wrong value", ["speed", "fast"], 'speed needs a number from 0.5 to 4, not "fast".'],
  ])("refuses to save %s", async (_name, [name, value], problem) => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const result = await speak.run(["set", name, value]);

    expect(result).toEqual({ stdout: "", stderr: `Error: ${problem}`, exitCode: 1 });
    expect(await speak.config()).toBe('model = "maker/tiny"\n');
  });

  test("changes another model without switching to it", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    const before = await speak.config();

    const saved = await speak.mustRun("set", "--model", "grand", "voice", "zoey");
    const afterSaving = await speak.config();
    const reset = await speak.mustRun("unset", "--model", "grand", "voice");

    expect(saved).toBe("voice is now zoey for maker/grand");
    expect(afterSaving).toBe(`${before}\n[models."maker/grand"]\nvoice = "zoey"\n`);
    expect(reset).toBe("voice is back to its default for maker/grand");
  });

  test("refuses to unset what was never saved", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    const result = await speak.run(["unset", "voise"]);

    expect(result).toEqual({ stdout: "", stderr: 'Error: "voise" is not saved for maker/tiny.', exitCode: 1 });
  });

  test("opens the file in the editor", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });

    await speak.run(["edit"], { env: { EDITOR: "editor", EDITED: 'model = "maker/grand"' } });

    expect(await speak.mustRun("models")).toContain("* maker/grand");
  });

  test("explains every setting in the file, once", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.writeConfig('# my notes\nmodel = "maker/tiny"  # the good one\n\n[models."maker/tiny"]\ntop_k = 9  # calm\n');

    await speak.mustRunWith({ EDITOR: "editor" }, "edit");
    await speak.mustRunWith({ EDITOR: "editor" }, "edit");
    await speak.mustRun("set", "voice", "zoey");

    const guide = [
      "# voice: a name. Who speaks, see: speak voices.",
      "# temperature: a number, 0.7 unless set. Higher varies more, lower is steadier.",
      "# top_k: a whole number, 50 unless set. Lower is steadier.",
      "# loud: true or false, false unless set.",
    ].join("\n");
    const config = await speak.config();
    expect(config).toContain("# speed: 0.5 to 4, 1 unless set.");
    expect(config.slice(config.indexOf("# my notes"))).toBe(
      `# my notes\nmodel = "maker/tiny"  # the good one\n\n[models."maker/tiny"]\n${guide}\ntop_k = 9  # calm\nvoice = "zoey"\n\n[models."maker/grand"]\n${guide}\n`,
    );
  });

  test.each([
    ["dotted names", 'model = "maker/tiny"\nmodels."maker/tiny".top_k = 9\n'],
    ["a table in one line", 'model = "maker/tiny"\n[models]\n"maker/tiny" = { top_k = 9 }\n'],
    ["everything in one line", 'model = "maker/tiny"\nmodels = { "maker/tiny" = { top_k = 9 } }\n'],
  ])("keeps settings that are written with %s", async (_name, content) => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.writeConfig(content);

    await speak.mustRunWith({ EDITOR: "editor" }, "edit");
    await speak.mustRun("hello");

    expect(await speak.played()).toBe("[hello top_k=9]");
  });
});

describe.concurrent("a real model", () => {
  const KOKORO = {
    type: "kokoro",
    files: { "voices/af_heart.safetensors": "1", "voices/bm_george.safetensors": "4", "voices/jf_alpha.safetensors": "2", "voices/zm_yunxi.safetensors": "3" },
  };
  const PHONON_VOICES = `
## 🇺🇸 English (US)
**Female**
| 1 | Zoey | \`zoey_f1\` |
**Male**
| 2 | Old Tom | \`tom-m1\` |
`;

  test("offers only the Kokoro voices that can speak here", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    speak.hub.add("maker/kokoro", KOKORO);
    await speak.mustDownload("maker/kokoro");

    const { stdout, stderr } = await speak.runWithRealModels(["voices", "--model", "kokoro"]);

    expect({ stdout, stderr }).toEqual({ stdout: "af_heart   English (US), female\nbm_george  English (UK), male", stderr: "" });
  }, 30_000);

  test("shows the settings that Kokoro takes", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    speak.hub.add("maker/kokoro", KOKORO);
    await speak.mustDownload("maker/kokoro");

    const { stdout } = await speak.runWithRealModels(["settings", "--model", "kokoro"]);

    const rows = stdout.split("\n").map((line) => line.trim().split(/ {2,}/)).filter((row) => row.length === 4);
    expect(rows.map(([name, value]) => [name, value])).toEqual([["speed", "1 (default)"], ["voice", "the model's own"], ["lang_code", "the model's own"]]);
  }, 30_000);

  test.each([
    ["the model's settings", { "config.json": '{"model_type": "gradium_phonon_tts", "temp": 0.8}' }],
    ["both places, where only the first is used", {
      "config.json": '{"model_type": "gradium_phonon_tts", "temp": 0.8}', "generation_config.json": '{"temperature": 0.3}',
    }],
    ["a file of its own", { "generation_config.json": '{"temperature": 0.8, "top_k": [1]}' }],
  ])("finds the default that is kept in %s", async (_name, files) => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    speak.hub.add("gradium/phonon-voices", { files: { "voices/zoey.safetensors": "1" } });
    speak.hub.add("maker/phonon", { type: "gradium_phonon_tts", files });
    await speak.mustDownload("maker/phonon");

    const { stdout } = await speak.runWithRealModels(["settings", "--model", "phonon"]);

    expect(stdout).toMatch(/^ {2}temperature +0\.8 \(default\) /m);
  }, 30_000);

  test("reads the Phonon voices from their list", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    speak.hub.add("maker/phonon", { type: "gradium_phonon_tts" });
    speak.hub.add("gradium/phonon-voices", { files: { "README.md": PHONON_VOICES, "voices/zoey_f1.safetensors": "1" } });
    await speak.mustDownload("maker/phonon");

    const { stdout } = await speak.runWithRealModels(["voices", "--model", "phonon"]);

    expect(stdout).toBe("zoey     English (US), female\nold-tom  English (US), male");
  }, 30_000);
});

describe.concurrent("the Raycast hotkey", () => {
  test("starts speaking and lets go of Raycast", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.select("endless");

    const result = await speak.pressHotkey({ PLAY_UNTIL_KILLED: "1" });

    expect(result).toEqual({ stdout: "Speaking", stderr: "", exitCode: 0 });
    expect(await speak.mustRun("stop")).toBe("Stopped");
  });

  test("stops on the second press", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.select("endless");
    await speak.pressHotkey({ PLAY_UNTIL_KILLED: "1" });

    const result = await speak.pressHotkey();

    expect(result).toEqual({ stdout: "Stopped", stderr: "", exitCode: 0 });
  });

  test("shows what went wrong", async () => {
    await using speak = await Speak.setup({ model: "maker/tiny" });
    await speak.select("");

    const result = await speak.pressHotkey();

    expect(result).toEqual({ stdout: "Error: No text is selected.", stderr: "", exitCode: 1 });
  });
});
