import { afterEach, describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { NoInstructionFiles, findDashes, findDashesInRepo } from "./dashes.js";

const EM_DASH = "\u2014";
const EN_DASH = "\u2013";

const directories = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { force: true, recursive: true })));
});

async function repo(tracked, untracked = {}) {
  const directory = await mkdtemp(join(tmpdir(), "dashes-test-"));
  directories.push(directory);
  execFileSync("git", ["init", "--quiet"], { cwd: directory });

  for (const [path, contents] of Object.entries({ ...tracked, ...untracked })) {
    await mkdir(dirname(join(directory, path)), { recursive: true });
    await writeFile(join(directory, path), contents);
  }

  execFileSync("git", ["add", "--", ...Object.keys(tracked)], { cwd: directory });
  return directory;
}

describe("findDashesInRepo", () => {
  test("names the file and line of a dash in a tracked instruction file", async () => {
    const root = await repo({ "dot_agents/rulebook/core.md": `# Core\n\nKeep it ${EM_DASH} short.\n` });

    expect(await findDashesInRepo(root)).toEqual([{ file: "dot_agents/rulebook/core.md", line: 3, dash: "em dash" }]);
  });

  test("reads every instruction source the corpus installs", async () => {
    const root = await repo({
      "AGENTS.md": `a ${EM_DASH} b`,
      "dot_claude/output-styles/brief.md": `a ${EM_DASH} b`,
      "dot_codex/AGENTS.md.tmpl": `a ${EM_DASH} b`,
      "dot_gemini/config/agents/reviewer.md.tmpl": `a ${EM_DASH} b`,
    });

    const files = (await findDashesInRepo(root)).map(({ file }) => file);

    expect(files.sort()).toEqual([
      "AGENTS.md",
      "dot_claude/output-styles/brief.md",
      "dot_codex/AGENTS.md.tmpl",
      "dot_gemini/config/agents/reviewer.md.tmpl",
    ]);
  });

  test("ignores files that are untracked or not instructions", async () => {
    const root = await repo(
      { "dot_agents/AGENTS.md": "# Clean\n", "dot_config/notes.md": `a ${EM_DASH} b` },
      { "dot_agents/scratch.md": `a ${EM_DASH} b` },
    );

    expect(await findDashesInRepo(root)).toEqual([]);
  });

  test("refuses a checkout that tracks no instruction file", async () => {
    const root = await repo({ "README.md": "# Readme\n" });

    await expect(findDashesInRepo(root)).rejects.toThrow(NoInstructionFiles);
  });
});

describe("findDashes", () => {
  test("finds nothing in text without dashes", () => {
    expect(findDashes("# Rule\n\nWrite the relation out.\n")).toEqual([]);
  });

  test("reports an em dash with its line number", () => {
    const text = `# Rule\n\nWrite it ${EM_DASH} plainly.\n`;

    expect(findDashes(text)).toEqual([{ line: 3, dash: "em dash" }]);
  });

  test("reports an en dash used as an aside", () => {
    expect(findDashes(`Write it ${EN_DASH} plainly.`)).toEqual([{ line: 1, dash: "spaced en dash" }]);
  });

  test("reports an em dash joining two words", () => {
    expect(findDashes(`word${EM_DASH}word`)).toEqual([{ line: 1, dash: "em dash" }]);
  });

  test("reports every line that holds a dash, and both kinds on one line", () => {
    const text = `One ${EM_DASH} line.\nTwo ${EM_DASH} and ${EN_DASH} here.`;

    expect(findDashes(text)).toEqual([
      { line: 1, dash: "em dash" },
      { line: 2, dash: "em dash" },
      { line: 2, dash: "spaced en dash" },
    ]);
  });

  test("accepts an en dash joining a range", () => {
    expect(findDashes(`See pages 3${EN_DASH}5.`)).toEqual([]);
  });

  describe("when an en dash aside wraps across a line break", () => {
    test("reports it at the end of a line", () => {
      expect(findDashes(`Write it ${EN_DASH}\nplainly.`)).toEqual([{ line: 1, dash: "spaced en dash" }]);
    });

    test("reports it at the start of a line", () => {
      expect(findDashes(`Write it\n${EN_DASH} plainly.`)).toEqual([{ line: 2, dash: "spaced en dash" }]);
    });
  });
});
