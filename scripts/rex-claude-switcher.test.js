import { afterEach, expect, test } from "bun:test";
import { chmod, mkdir, mkdtemp, rm, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const switcher = join(import.meta.dir, "..", "dot_scripts", "executable_rex-claude-switcher");
const directories = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { force: true, recursive: true })));
});

async function stub(bin, name, body) {
  const path = join(bin, name);
  await writeFile(path, `#!/usr/bin/env bash\n${body}\n`);
  await chmod(path, 0o755);
}

// One agent per row: [name, status, pid, tty, cwd, minutesSinceLastActivity].
// A null age leaves the transcript out, which is how a brand-new session looks.
async function fixture(agents, { blockHost = "host:local", foregroundPidOffset = 0, sessions = [{ session_id: "session:work", label: "work" }] } = {}) {
  const directory = await mkdtemp(join(tmpdir(), "switcher-test-"));
  directories.push(directory);

  const home = join(directory, "home");
  const bin = join(directory, "bin");
  const projects = join(home, ".claude", "projects", "fixture");
  await mkdir(projects, { recursive: true });
  await mkdir(bin, { recursive: true });

  const json = agents.map(([name, status, pid, , cwd]) => ({
    pid,
    cwd,
    kind: "interactive",
    sessionId: name,
    name,
    status,
  }));

  const now = Date.now();
  for (const [name, , , , , age] of agents) {
    if (age === null) continue;
    const transcript = join(projects, `${name}.jsonl`);
    await writeFile(transcript, "");
    const seconds = (now - age * 60_000) / 1000;
    await utimes(transcript, seconds, seconds);
  }

  const blocks = agents.map(([name], index) => ({
    block_id: `block:${index}`,
    creator_name: "com.superlogical.terminal",
    placement: "placed",
    window_id: "window:0",
    host_id: blockHost,
  }));
  const processes = agents.flatMap(([, , pid, tty]) => {
    const terminal = tty.replace("/dev/", "");
    return [`${pid} ${terminal}`, `${pid + foregroundPidOffset} ${terminal}`];
  }).join("\n");
  const caseBranches = agents.map(([name, , pid, , cwd], index) => {
    const process = { foreground: { name: "claude", pid: pid + foregroundPidOffset, cwd } };
    return [
      `"call process -b block:${index} -s session:work") echo '${JSON.stringify(process)}' ;;`,
      `"call title -b block:${index} -s session:work") echo '${JSON.stringify({ title: name })}' ;;`,
    ].join("\n");
  });

  await stub(bin, "claude", `cat <<'JSON'\n${JSON.stringify(json)}\nJSON`);
  await stub(bin, "ps", `cat <<'EOF'\n${processes}\nEOF`);
  await stub(bin, "rex", [
    'case "$1 $2" in',
    `"ls --json") echo '${JSON.stringify({ sessions })}' ;;`,
    `"block ls") [ "$3 $4 $5" = "-s session:work --json" ] && echo '${JSON.stringify({ blocks })}' ;;`,
    `"whoami --json") printf '{"principal":{"transport":"unix","pid":%s},"host_id":"host:local"}\\n' "$$" ;;`,
    '  "block call")',
    '    case "$2 $3 $4 $5 $6 $7" in',
    ...caseBranches,
    '      *) exit 1 ;;',
    '    esac ;;',
    '  *) exit 1 ;;',
    'esac',
  ].join("\n"));

  return { bin, home };
}

function rows({ bin, home }) {
  const result = Bun.spawnSync(["bun", switcher, "--rows"], {
    env: { ...process.env, HOME: home, PATH: `${bin}:${process.env.PATH}` },
    stderr: "pipe",
    stdout: "pipe",
  });

  expect(result.exitCode).toBe(0);

  return new TextDecoder()
    .decode(result.stdout)
    .split("\n")
    .filter((line) => line.length > 0);
}

function names(lines) {
  return lines.map((line) => line.split("\t")[1].trim().split(/\s+/).at(-1));
}

test("puts an agent waiting on you above the ones that need nothing", async () => {
  const setup = await fixture([
    ["busy-one", "busy", 101, "/dev/ttys001", "/tmp/a", 1],
    ["idle-one", "idle", 102, "/dev/ttys002", "/tmp/b", 1],
    ["waiting-one", "waiting", 103, "/dev/ttys003", "/tmp/c", 1],
  ]);

  expect(names(rows(setup))).toEqual(["waiting-one", "idle-one", "busy-one"]);
});

test("marks a waiting agent with a colour rather than a bare word", async () => {
  const setup = await fixture([["blocked", "waiting", 101, "/dev/ttys001", "/tmp/a", 1]]);

  const [row] = rows(setup);

  expect(row).toContain("\x1b[35m◐\x1b[0m");
  expect(row).not.toContain("waiting");
});

test("ages each agent by its last transcript write", async () => {
  const setup = await fixture([
    ["fresh", "idle", 101, "/dev/ttys001", "/tmp/a", 2],
    ["stale", "idle", 102, "/dev/ttys002", "/tmp/b", 90],
  ]);

  const [fresh, stale] = rows(setup);

  expect(fresh).toContain("2m");
  expect(stale).toContain("1h");
});

test("renders a dash for an agent that has written no transcript", async () => {
  const setup = await fixture([["newborn", "idle", 101, "/dev/ttys001", "/tmp/a", null]]);

  expect(rows(setup)[0]).toContain("-");
});

test("sorts the agents that need nothing by how long they have sat", async () => {
  const setup = await fixture([
    ["older", "idle", 101, "/dev/ttys001", "/tmp/a", 30],
    ["newer", "idle", 102, "/dev/ttys002", "/tmp/b", 3],
  ]);

  expect(names(rows(setup))).toEqual(["newer", "older"]);
});

test("lists no panes when the server has no sessions", async () => {
  const setup = await fixture([], { sessions: null });

  expect(rows(setup)).toEqual([]);
});

test("does not expose a local agent PID for a pane on another Rex host", async () => {
  const setup = await fixture([["remote", "waiting", 101, "/dev/ttys001", "/tmp/a", 1]], {
    blockHost: "host:remote",
  });

  const [row] = rows(setup);

  expect(row.split("\t")[2]).toBe("");
});

test("matches the agent through the tty when the foreground PID differs", async () => {
  const setup = await fixture([["local", "waiting", 101, "/dev/ttys001", "/tmp/a", 1]], {
    foregroundPidOffset: 400,
  });

  const [row] = rows(setup);

  expect(row.split("\t")[2]).toBe("101");
});

const agentsSharingTty = [
  ["foreground", "busy", 101, "/dev/ttys001", "/tmp/a", 1],
  ["background", "idle", 102, "/dev/ttys001", "/tmp/a", 1],
];

test("prefers the exact foreground PID when two agents share a tty", async () => {
  const setup = await fixture(agentsSharingTty);

  const row = rows(setup).find((entry) => entry.startsWith("block:0\t"));

  expect(row?.split("\t")[2]).toBe("101");
});

test("omits the stop target when the tty match is ambiguous", async () => {
  const setup = await fixture(agentsSharingTty, { foregroundPidOffset: 400 });

  const targets = rows(setup).map((row) => row.split("\t")[2]);

  expect(targets).toEqual(["", ""]);
});
