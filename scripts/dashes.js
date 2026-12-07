import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const DASHES = [
  { dash: "em dash", pattern: /\u2014/ },
  { dash: "spaced en dash", pattern: /(^|\s)\u2013(\s|$)/ },
];

export function findDashes(text) {
  const findings = [];

  for (const [index, content] of text.split("\n").entries()) {
    for (const { dash, pattern } of DASHES) {
      if (pattern.test(content)) findings.push({ line: index + 1, dash });
    }
  }

  return findings;
}

export class NoInstructionFiles extends Error {}

const INSTRUCTION_SOURCES = ["AGENTS.md", "dot_agents/*.md", "dot_claude*/*.md", "dot_codex/*.md.tmpl", "dot_gemini/*.md.tmpl"];

export async function findDashesInRepo(root) {
  const listing = execFileSync("git", ["ls-files", "-z", "--", ...INSTRUCTION_SOURCES], { cwd: root, encoding: "utf8" });
  const files = listing.split("\0").filter((file) => file !== "");

  if (files.length === 0) throw new NoInstructionFiles(`no tracked instruction file under ${root}`);

  const findings = [];

  for (const file of files) {
    for (const { line, dash } of findDashes(await readFile(join(root, file), "utf8"))) {
      findings.push({ file, line, dash });
    }
  }

  return findings;
}
