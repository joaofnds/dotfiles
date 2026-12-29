import { afterEach, describe, expect, test } from "bun:test";
import { chmod, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const speakScript = join(import.meta.dir, "..", "dot_scripts", "executable_speak");
const raycastScript = join(
  import.meta.dir, "..", "dot_config", "raycast", "scripts", "executable_speak-selection.zsh",
);
const KEY = "sk_test";
const cleanups = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const FAKE_FFPLAY = `#!/bin/bash
echo $$ > "$HOME/player.pid"
cat > "$HOME/played"
while [ -n "$PLAY_UNTIL_KILLED" ] && [ -d "$HOME/bin" ]; do
  echo "a glitch in the audio" >&2
  sleep 0.1
done
`;

const FAKE_OSASCRIPT = `#!/bin/bash
cat "$HOME/selection.json"
`;

const FAKE_FZF = `#!/bin/bash
head -n 1
`;

class FakeElevenLabs {
  speech = [];
  previews = [];
  voicePages = [[]];
  refusal = undefined;
  breaksOff = false;

  constructor() {
    this.server = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: (request) => this.answer(request) });
    this.url = this.server.url.origin;
  }

  async answer(request) {
    const url = new URL(request.url);
    const key = request.headers.get("xi-api-key");
    if (url.pathname.startsWith("/preview/")) {
      this.previews.push({ path: url.pathname, key });
      if (url.pathname === "/preview/gone") return new Response("not audio", { status: 404 });
      if (url.pathname === "/preview/moved") return Response.redirect("/preview/elsewhere");
      return new Response("preview audio");
    }
    if (key !== KEY) return Response.json({ detail: { message: "bad key" } }, { status: 401 });
    if (this.refusal) return Response.json({ detail: { message: this.refusal } }, { status: 402 });
    if (url.pathname === "/v2/voices") return this.voices(Number(url.searchParams.get("next_page_token") ?? 0));

    const body = await request.json();
    this.speech.push({ path: url.pathname, body });
    return new Response(this.breaksOff ? brokenStream() : `audio of ${body.text}`);
  }

  voices(page) {
    const hasMore = page + 1 < this.voicePages.length;
    return Response.json({
      voices: this.voicePages[page],
      has_more: hasMore,
      next_page_token: hasMore ? String(page + 1) : null,
    });
  }
}

function brokenStream() {
  return new ReadableStream({
    async start(controller) {
      controller.enqueue(new TextEncoder().encode("audio of"));
      await Bun.sleep(50);
      controller.error(new Error("broken"));
    },
  });
}

class Speak {
  static async setup() {
    const home = await mkdtemp(join(tmpdir(), "speak-"));
    const elevenLabs = new FakeElevenLabs();
    cleanups.push(() => rm(home, { force: true, recursive: true }), () => elevenLabs.server.stop(true));
    await mkdir(join(home, "bin"));
    await mkdir(join(home, ".scripts"));
    await symlink(speakScript, join(home, ".scripts", "speak"));
    await mkdir(join(home, ".local", "share", "mise", "shims"), { recursive: true });
    await symlink(process.execPath, join(home, ".local", "share", "mise", "shims", "bun"));
    for (const [name, source] of [["ffplay", FAKE_FFPLAY], ["osascript", FAKE_OSASCRIPT], ["fzf", FAKE_FZF]]) {
      await writeFile(join(home, "bin", name), source);
      await chmod(join(home, "bin", name), 0o755);
    }
    return new Speak(home, elevenLabs);
  }

  constructor(home, elevenLabs) {
    this.home = home;
    this.elevenLabs = elevenLabs;
  }

  start(args, options) {
    return this.spawn([process.execPath, ...speakFlags, speakScript, ...args], options);
  }

  pressHotkey(env) {
    const PATH = `${join(this.home, "bin")}:/usr/bin:/bin:/usr/sbin:/sbin`;
    return this.finish(this.spawn(["/bin/zsh", raycastScript], { env: { PATH, ...env } }));
  }

  async runInTerminal(...args) {
    let shown = "";
    const terminal = { data: (_terminal, chunk) => { shown += new TextDecoder().decode(chunk); } };
    const child = this.start(args, { terminal });
    await child.exited;
    return shown;
  }

  spawn(command, { input = "", env = {}, terminal } = {}) {
    const child = Bun.spawn(command, {
      env: {
        ...process.env,
        HOME: this.home,
        BUN_INSTALL_CACHE_DIR: bunCache,
        PATH: `${join(this.home, "bin")}:${process.env.PATH}`,
        ELEVENLABS_API_KEY: KEY,
        ELEVENLABS_API_URL: this.elevenLabs.url,
        ...env,
      },
      ...(terminal ? { terminal } : { stdin: new Blob([input]), stdout: "pipe", stderr: "pipe" }),
    });
    cleanups.push(() => {
      child.kill("SIGKILL");
      return child.exited;
    });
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
    return { stdout: stdout.replace(/\n$/, ""), stderr: stderr.replace(/\n$/, ""), exitCode };
  }

  async mustRun(...args) {
    const result = await this.run(args);
    expect(result).toMatchObject({ stderr: "", exitCode: 0 });
    return result.stdout;
  }

  async startEndlessSpeech(text) {
    const child = this.start([text], { env: { PLAY_UNTIL_KILLED: "1" } });
    const output = await child.stdout.getReader().read();
    expect(new TextDecoder().decode(output.value)).toBe("Speaking\n");
    return child;
  }

  async startAtOnce(...texts) {
    const children = texts.map((text) => this.start([text], { env: { PLAY_UNTIL_KILLED: "1" } }));
    await Promise.all(children.map((child) => child.stdout.getReader().read()));
    return children;
  }

  async playerPid() {
    while (true) {
      const pid = await readFile(join(this.home, "player.pid"), "utf8").catch(() => "");
      if (pid) return Number(pid);

      await Bun.sleep(20);
    }
  }

  select(text, trusted = true) {
    return writeFile(join(this.home, "selection.json"), JSON.stringify({ trusted, text }));
  }

  played() {
    return readFile(join(this.home, "played"), "utf8");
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

const speakFlags = ["--no-env-file", "--config=/dev/null", "--install=fallback"];
const bunCache = Bun.spawnSync(["bun", "pm", "cache"], { cwd: tmpdir() }).stdout.toString().trim();

describe("speak", () => {
  test("plays the text in the saved voice", async () => {
    const speak = await Speak.setup();
    await speak.mustRun("config", "set", "voice", "george");

    await speak.mustRun("hello", "there");

    expect(await speak.played()).toBe("audio of hello there");
    expect(speak.elevenLabs.speech).toEqual([
      { path: "/v1/text-to-speech/george/stream", body: { text: "hello there", model_id: "eleven_flash_v2_5" } },
    ]);
  });

  test("plays piped text", async () => {
    const speak = await Speak.setup();

    await speak.run(["--voice", "george"], { input: "from a pipe\n" });

    expect(await speak.played()).toBe("audio of from a pipe");
  });

  test("plays the selected text", async () => {
    const speak = await Speak.setup();
    await speak.select("chosen words");

    await speak.mustRun("--selection", "--voice", "george");

    expect(await speak.played()).toBe("audio of chosen words");
  });

  test("sends saved settings, with flags winning over them", async () => {
    const speak = await Speak.setup();
    await speak.mustRun("config", "set", "voice", "george");
    await speak.mustRun("config", "set", "speed", "1.1");
    await speak.mustRun("config", "set", "similarity", "0.8");
    await speak.mustRun("config", "set", "boost", "off");
    await speak.mustRun("config", "set", "language", "pt");

    await speak.mustRun("--speed", "0.9", "--stability", "0.4", "--style", "0", "--model", "eleven_v4", "oi");

    expect(speak.elevenLabs.speech[0].body).toEqual({
      text: "oi",
      model_id: "eleven_v4",
      language_code: "pt",
      voice_settings: { speed: 0.9, stability: 0.4, similarity_boost: 0.8, style: 0, use_speaker_boost: false },
    });
  });

  test("names the reason when ElevenLabs refuses", async () => {
    const speak = await Speak.setup();
    speak.elevenLabs.refusal = "Free users cannot use library voices via the API.";

    const result = await speak.run(["--voice", "george", "hello"]);

    expect(result).toEqual({
      stdout: "",
      stderr: "error: ElevenLabs answered 402: Free users cannot use library voices via the API.",
      exitCode: 1,
    });
  });

  test("fails when the audio breaks off", async () => {
    const speak = await Speak.setup();
    speak.elevenLabs.breaksOff = true;

    const result = await speak.run(["--voice", "george", "hello"]);

    expect(result).toMatchObject({ stderr: expect.stringContaining("No answer from ElevenLabs"), exitCode: 1 });
    expect(await speak.played()).toBe("audio of");
  });

  test("refuses a malformed key in one line that hides it", async () => {
    const speak = await Speak.setup();

    const result = await speak.run(["--voice", "george", "hello"], { env: { ELEVENLABS_API_KEY: "sk_\u201csecret" } });

    expect(result).toEqual({
      stdout: "",
      stderr: 'error: The API key is malformed. Run "speak login" to change it.',
      exitCode: 1,
    });
  });

  test.each([
    { name: "no voice is chosen", args: ["hello"], selection: "", trusted: true, reason: "No voice chosen" },
    { name: "nothing is selected", args: ["--selection", "--voice", "george"], selection: " \n", trusted: true, reason: "No text is selected" },
    { name: "the app may not read the selection", args: ["--selection", "--voice", "george"], selection: "", trusted: false, reason: "Accessibility" },
  ])("sends nothing when $name", async ({ args, selection, trusted, reason }) => {
    const speak = await Speak.setup();
    await speak.select(selection, trusted);

    const result = await speak.run(args);

    expect(result).toMatchObject({ stdout: "", stderr: expect.stringContaining(reason), exitCode: 1 });
    expect(speak.elevenLabs.speech).toEqual([]);
  });

  describe("while something is playing", () => {
    test("stops it when asked for the selection", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "voice", "george");
      await speak.select("chosen words");
      const playing = await speak.startEndlessSpeech("a long story");

      const output = await speak.mustRun("--selection");

      expect(output).toBe("Stopped");
      expect(await playing.exited).toBe(0);
      expect(speak.elevenLabs.speech.map(({ body }) => body.text)).toEqual(["a long story"]);
    });

    test("stops it on request", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "voice", "george");
      const playing = await speak.startEndlessSpeech("a long story");

      expect(await speak.mustRun("stop")).toBe("Stopped");
      expect(await playing.exited).toBe(0);
    });

    test("replaces it with new text", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "voice", "george");
      const playing = await speak.startEndlessSpeech("a long story");

      await speak.mustRun("news");

      expect(await playing.exited).toBe(0);
      expect(await speak.played()).toBe("audio of news");
    });

    test("silences the player when it is terminated", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "voice", "george");
      const playing = await speak.startEndlessSpeech("a long story");
      const player = await speak.playerPid();

      playing.kill("SIGTERM");

      await processToEnd(player);
    });

    test("leaves one speaker when several start at once", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "voice", "george");
      const speakers = await speak.startAtOnce("one", "two", "three", "four", "five");

      await speak.mustRun("stop");

      expect(await Promise.all(speakers.map((speaker) => speaker.exited))).toEqual([0, 0, 0, 0, 0]);
    });

    test("speaks again after a speaker was killed", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "voice", "george");
      const playing = await speak.startEndlessSpeech("a long story");
      playing.kill("SIGKILL");
      await playing.exited;

      await speak.mustRun("news");

      expect(await speak.played()).toBe("audio of news");
    });
  });

  describe("from the Raycast hotkey", () => {
    test("starts on one press and stops on the next", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "voice", "george");
      await speak.select("chosen words");

      const first = await speak.pressHotkey({ PLAY_UNTIL_KILLED: "1" });
      const second = await speak.pressHotkey();

      expect([first.stdout, second.stdout]).toEqual(["Speaking", "Stopped"]);
    });

    test("shows why nothing is spoken", async () => {
      const speak = await Speak.setup();

      const press = await speak.pressHotkey();

      expect(press.stdout).toBe('error: No voice chosen. Run "speak voices".');
    });
  });

  describe("config", () => {
    test("shows what is saved", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "speed", "1.1");

      expect(await speak.mustRun("config")).toMatch(/^speed +1\.1 /m);
    });

    test("forgets an unset value", async () => {
      const speak = await Speak.setup();
      await speak.mustRun("config", "set", "speed", "1.1");

      await speak.mustRun("config", "unset", "speed");

      expect(await speak.mustRun("config")).toMatch(/^speed +default /m);
    });

    test.each([
      ["speed", "1.5"],
      ["speed", ""],
      ["stability", "high"],
      ["boost", "maybe"],
      ["voice", "../user"],
      ["volume", "3"],
    ])("rejects %s %p", async (name, value) => {
      const speak = await Speak.setup();

      const result = await speak.run(["config", "set", name, value]);

      expect(result).toMatchObject({ stdout: "", exitCode: 2 });
    });
  });

  describe("voices", () => {
    test("lists the voices of every page", async () => {
      const speak = await Speak.setup();
      const labels = { gender: "male", accent: "british" };
      speak.elevenLabs.voicePages = [
        [{ voice_id: "george", name: "George\tthe Warm", labels, preview_url: "https://example.com/g.mp3" }],
        [{ voice_id: "mine", name: "Mine", labels: {}, preview_url: null }],
      ];

      const output = await speak.mustRun("voices");

      expect(output.split("\n").map((line) => line.split("\t"))).toEqual([
        ["george", "George the Warm", "male, british", "https://example.com/g.mp3"],
        ["mine", "Mine", "", ""],
      ]);
    });

    test("saves the picked voice", async () => {
      const speak = await Speak.setup();
      speak.elevenLabs.voicePages = [[{ voice_id: "george", name: "George" }, { voice_id: "mine", name: "Mine" }]];

      const shown = await speak.runInTerminal("voices");

      expect(shown).toContain("Saved George");
      expect(await speak.mustRun("config")).toMatch(/^voice +george /m);
    });

    test("strips control characters from a voice name", async () => {
      const speak = await Speak.setup();
      speak.elevenLabs.voicePages = [[{ voice_id: "george", name: "\u001b]0;title\u0007George" }]];

      const shown = await speak.runInTerminal("voices");

      expect(shown).toContain("Saved  ]0;title George");
    });

    test("leaves out a sample that is not on https", async () => {
      const speak = await Speak.setup();
      speak.elevenLabs.voicePages = [[{ voice_id: "george", name: "George", preview_url: "file:///etc/hosts" }]];

      expect(await speak.mustRun("voices")).toBe("george\tGeorge\t\t");
    });

    test.each(["gone", "moved"])("plays nothing for a sample that is %s", async (sample) => {
      const speak = await Speak.setup();

      const result = await speak.run(["preview", `${speak.elevenLabs.url}/preview/${sample}`]);

      expect(result).toMatchObject({ stdout: "", exitCode: 1 });
      expect(speak.elevenLabs.previews.map((preview) => preview.path)).toEqual([`/preview/${sample}`]);
    });

    test("plays a sample without sending the key along", async () => {
      const speak = await Speak.setup();

      await speak.mustRun("preview", `${speak.elevenLabs.url}/preview/george.mp3`);

      expect(await speak.played()).toBe("preview audio");
      expect(speak.elevenLabs.previews).toEqual([{ path: "/preview/george.mp3", key: null }]);
    });
  });
});
