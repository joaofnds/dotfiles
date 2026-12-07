import { afterEach, describe, expect, test } from "bun:test";
import { chmod, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const boardsExport = join(import.meta.dir, "..", "dot_scripts", "executable_boards-export");
const wikiRemote = "git@github.com:joaofnds/boards.wiki.git";
const directories = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { force: true, recursive: true })));
});

const FAKE_GH = String.raw`#!/usr/bin/env zsh
set -eu
if [[ -n $GH_FAIL_ON && "$*" == *$GH_FAIL_ON* ]]; then
  print -u2 "fake gh: failing $*"
  exit 1
fi
filter=
pages='.[]'
[[ " $* " == *" --paginate "* ]] || pages='.[0]'
for (( i = 1; i < $#; i++ )); do
  [[ $argv[i] == --jq ]] && filter=$argv[i+1]
done
case "$*" in
  *issues/comments*) source=comments ;;
  *repos/joaofnds/boards/issues\?*) source=issues ;;
  *projectsV2*) source=projects ;;
  *blockedBy*) source=relations ;;
  "project view "*) source=project-$3 ;;
  "project field-list "*) source=fields-$3 ;;
  "project item-list "*) source=items-$3 ;;
  *) print -u2 "fake gh: no pages for $*"; exit 2 ;;
esac
jq -c "$pages" "$GH_PAGES/$source.json" | while IFS= read -r page; do
  if [[ -n $filter ]]; then
    print -r -- "$page" | jq -r -c "$filter"
  else
    print -r -- "$page"
  fi
done
`;

async function temporaryDirectory() {
  const directory = await mkdtemp(join(tmpdir(), "boards-export-test-"));
  directories.push(directory);
  return directory;
}

function git(...args) {
  const run = Bun.spawnSync(["git", ...args], { env: isolatedGit() });

  expect(run.stderr.toString()).toBe("");
  return run.stdout.toString().trim();
}

function isolatedGit() {
  return { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
}

async function wikiWithPage(directory, content) {
  const wiki = join(directory, "wiki.git");
  git("init", "--quiet", "--bare", wiki);
  const blob = join(directory, "page.md");
  await writeFile(blob, content);
  git("--git-dir", wiki, "update-ref", "refs/tags/page", git("--git-dir", wiki, "hash-object", "-w", blob));
  return wiki;
}

async function fakeGitHub() {
  const directory = await temporaryDirectory();
  const bin = join(directory, "bin");
  const pages = join(directory, "pages");
  await mkdir(bin);
  await mkdir(pages);
  await writeFile(join(bin, "gh"), FAKE_GH);
  await chmod(join(bin, "gh"), 0o755);

  const github = {
    directory,
    failOn: undefined,
    wiki: await wikiWithPage(directory, "# Home\n"),
    seed: (source, sourcePages) => writeFile(join(pages, `${source}.json`), JSON.stringify(sourcePages)),
    env: () => ({
      ...isolatedGit(),
      PATH: `${bin}:${process.env.PATH}`,
      GH_PAGES: pages,
      GH_FAIL_ON: github.failOn ?? "",
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: `url.${github.wiki}.insteadOf`,
      GIT_CONFIG_VALUE_0: wikiRemote,
    }),
  };

  await github.seed("issues", [[]]);
  await github.seed("comments", [[]]);
  await github.seed("relations", [relationsPage([])]);
  await github.seed("projects", [{ data: { repository: { projectsV2: { nodes: [] } } } }]);
  return github;
}

function relationsPage(nodes) {
  return { data: { repository: { issues: { pageInfo: { hasNextPage: false, endCursor: null }, nodes } } } };
}

function exportBoards(github, target) {
  return Bun.spawnSync(["zsh", boardsExport, target], { env: github.env() });
}

async function lines(path) {
  const text = await readFile(path, "utf8");
  return text.trimEnd().split("\n").map((line) => JSON.parse(line));
}

describe("boards-export", () => {
  test("writes the repository's issues, one per line, from every page", async () => {
    const github = await fakeGitHub();
    await github.seed("issues", [[{ number: 1, title: "first" }], [{ number: 2, title: "second" }]]);
    const target = join(github.directory, "export");

    const run = exportBoards(github, target);

    expect(run.stderr.toString()).toBe("");
    expect(await lines(join(target, "issues.ndjson"))).toEqual([
      { number: 1, title: "first" },
      { number: 2, title: "second" },
    ]);
  });

  test("writes every issue comment", async () => {
    const github = await fakeGitHub();
    await github.seed("comments", [[{ id: 10, body: "a note" }], [{ id: 11, body: "a summary" }]]);
    const target = join(github.directory, "export");

    exportBoards(github, target);

    expect(await lines(join(target, "comments.ndjson"))).toEqual([
      { id: 10, body: "a note" },
      { id: 11, body: "a summary" },
    ]);
  });

  test("writes each issue's parent and blockers", async () => {
    const github = await fakeGitHub();
    const child = { number: 3, parent: { number: 1 }, blockedBy: { nodes: [{ number: 2 }] } };
    const free = { number: 4, parent: null, blockedBy: { nodes: [] } };
    await github.seed("relations", [relationsPage([child]), relationsPage([free])]);
    const target = join(github.directory, "export");

    exportBoards(github, target);

    expect(await lines(join(target, "relations.ndjson"))).toEqual([child, free]);
  });

  test("writes each linked project's settings, fields and items", async () => {
    const github = await fakeGitHub();
    const project = { number: 4, title: "sample-board", readme: "# Project priorities\n" };
    const fields = { fields: [{ name: "Status", options: [{ name: "Inbox" }, { name: "Ship" }] }] };
    const items = { items: [{ status: "Ship", content: { number: 2 } }], totalCount: 1 };
    await github.seed("projects", [{ data: { repository: { projectsV2: { nodes: [{ number: 4 }] } } } }]);
    await github.seed("project-4", [project]);
    await github.seed("fields-4", [fields]);
    await github.seed("items-4", [items]);
    const target = join(github.directory, "export");

    exportBoards(github, target);

    expect({
      project: JSON.parse(await readFile(join(target, "projects", "4", "project.json"), "utf8")),
      fields: JSON.parse(await readFile(join(target, "projects", "4", "fields.json"), "utf8")),
      items: JSON.parse(await readFile(join(target, "projects", "4", "items.json"), "utf8")),
    }).toEqual({ project, fields, items });
  });

  test("mirrors the wiki", async () => {
    const github = await fakeGitHub();
    const target = join(github.directory, "export");

    exportBoards(github, target);

    expect(git("--git-dir", join(target, "wiki.git"), "cat-file", "-p", "page")).toBe("# Home");
  });

  test("replaces the previous export", async () => {
    const github = await fakeGitHub();
    await github.seed("issues", [[{ number: 2, title: "newer" }]]);
    const parent = await temporaryDirectory();
    const target = join(parent, "export");
    await mkdir(target);
    await writeFile(join(target, "issues.ndjson"), '{"number":1,"title":"older"}\n');

    exportBoards(github, target);

    expect({
      entries: await readdir(parent),
      issues: await lines(join(target, "issues.ndjson")),
    }).toEqual({ entries: ["export"], issues: [{ number: 2, title: "newer" }] });
  });

  test("removes what a killed export left behind", async () => {
    const github = await fakeGitHub();
    const parent = await temporaryDirectory();
    await mkdir(join(parent, ".export.Ab12Cd"));

    exportBoards(github, join(parent, "export"));

    expect(await readdir(parent)).toEqual(["export"]);
  });

  describe("when a call to GitHub fails", () => {
    test("exits with an error and leaves the previous export as it was", async () => {
      const github = await fakeGitHub();
      await github.seed("issues", [[{ number: 2, title: "newer" }]]);
      github.failOn = "issues/comments";
      const parent = await temporaryDirectory();
      const target = join(parent, "export");
      await mkdir(target);
      await writeFile(join(target, "issues.ndjson"), '{"number":1,"title":"older"}\n');

      const run = exportBoards(github, target);

      expect({
        exitCode: run.exitCode,
        entries: await readdir(parent),
        issues: await lines(join(target, "issues.ndjson")),
      }).toEqual({ exitCode: 1, entries: ["export"], issues: [{ number: 1, title: "older" }] });
    });
  });
});
