#!/usr/bin/env bun
// Fails on an em dash or a spaced en dash in a tracked instruction file, since the house rule
// forbids both in anything written and a reviewer reading for them misses some.
//
// Usage: check-dashes.js
// Exits 0 when no tracked instruction source holds one, and 1 on a finding or when no
// instruction file is tracked at all.

import { join } from "node:path";

import { findDashesInRepo } from "./dashes.js";

const findings = await findDashesInRepo(join(import.meta.dir, ".."));

if (findings.length === 0) {
  console.log("no em dash or spaced en dash in any tracked instruction file");
  process.exit(0);
}

for (const { file, line, dash } of findings) console.log(`${file}:${line}  ${dash}`);

console.log(`\n${findings.length} dash(es) to rewrite`);
process.exit(1);
