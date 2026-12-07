import { afterEach, describe, expect, test } from "bun:test";
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const backrest = join(import.meta.dir, "..", "dot_scripts", "executable_backrest");
const directories = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { force: true, recursive: true })));
});

const FAKE_RESTIC = String.raw`#!/usr/bin/env zsh
print -r -- "restic $*" >>"$HOME/calls"
`;

const STUB_BOARDS_EXPORT = String.raw`#!/usr/bin/env zsh
print -r -- "boards-export $*" >>"$HOME/calls"
[[ -z $BOARDS_EXPORT_FAILS ]]
`;

async function machine() {
  const home = await mkdtemp(join(tmpdir(), "backrest-test-"));
  directories.push(home);
  const bin = join(home, "bin");
  await mkdir(join(home, "code", "backlog", "boards"), { recursive: true });
  await mkdir(join(home, ".config", "emacs", ".local", "elfeed"), { recursive: true });
  await mkdir(bin);
  await writeFile(join(bin, "restic"), FAKE_RESTIC);
  await writeFile(join(bin, "boards-export"), STUB_BOARDS_EXPORT);
  await chmod(join(bin, "restic"), 0o755);
  await chmod(join(bin, "boards-export"), 0o755);
  await writeFile(join(home, "calls"), "");

  return {
    home,
    run: (args, env = {}) =>
      Bun.spawnSync(["zsh", backrest, ...args], {
        env: { ...process.env, HOME: home, PATH: `${bin}:${process.env.PATH}`, ...env },
      }),
    calls: async () => (await readFile(join(home, "calls"), "utf8")).trimEnd().split("\n").filter(Boolean),
  };
}

describe("backrest", () => {
  describe("backlogs backup", () => {
    test("exports GitHub into the boards before backing them up", async () => {
      const box = await machine();

      box.run(["backlogs", "backup"]);

      expect(await box.calls()).toEqual([
        `boards-export ${box.home}/code/backlog/boards/github-export`,
        `restic backup --verbose --exclude artifacts --exclude evidence --exclude node_modules ${box.home}/code/backlog/boards`,
      ]);
    });

    describe("when the export fails", () => {
      test("exits with an error and backs up nothing", async () => {
        const box = await machine();

        const run = box.run(["backlogs", "backup"], { BOARDS_EXPORT_FAILS: "1" });

        expect({ exitCode: run.exitCode, calls: await box.calls() }).toEqual({
          exitCode: 1,
          calls: [`boards-export ${box.home}/code/backlog/boards/github-export`],
        });
      });
    });
  });

  describe("elfeed backup", () => {
    test("backs up the feeds without exporting GitHub", async () => {
      const box = await machine();

      box.run(["elfeed", "backup"]);

      expect(await box.calls()).toEqual([
        `restic backup --verbose --exclude artifacts --exclude evidence --exclude node_modules ${box.home}/.config/emacs/.local/elfeed`,
      ]);
    });
  });
});
