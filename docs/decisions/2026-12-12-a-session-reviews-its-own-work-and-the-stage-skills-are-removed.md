# A session reviews its own work, and the stage skills are removed

Status: accepted, 2026-12-12. Supersedes
[code review sends two reviewers and no screener](2026-12-12-code-review-sends-two-reviewers-and-no-screener.md).

## Context

The corpus ran a task through three skills. `shape` turned a request into
something to build from, `build` ran the test-first loop and a finishing
checklist, and `review` sent each product to `review-code`, `review-docs` or
`adversarial-review`, where `review-code` dispatched two `reviewer` agents on
every change.

Anthropic's "Unhobbling agent harnesses" (https://claude.dev/blog/unhobbling-agent-harnesses/,
2026-12-08) argues that fixed process steps, required intermediate review and
required delegation cost a frontier model more than they return, and that the
instructions should state the goal, the reasons, and what finished work must
satisfy. Direction on 2026-12-12: the stages and the review sub-agents have no
value of their own, the rules being followed is the only aim, and the models in
use are Opus 5.5 at medium and high effort.

The measurements ran on 2026-12-12 through `~/code/corpus-evals`, where
promptfoo drives real Claude Code sessions on `claude-opus-5-5`. A case is a
plain request, and it is graded on the code, tests and commits the session
leaves behind against the rule files. The landed text ran on Claude Code
2.1.346 and every other arm on 2.1.345.

| | Installed corpus | Lean lifecycle |
|---|---|---|
| High effort, seven cases, fifteen sessions each | 146 of 156 outcomes, $2.70 a session | 151 of 156, $0.67 |
| Medium effort, sixteen cases | 154 of 156, $1.80 | 185 of 201, $0.58 |

The lean arm in that table lacked two things the landed text has. Its sessions
created a production file before any test failed on the one case that grades
it, three of three, where the installed corpus passed two of two. The `build`
skill had carried that rule, so it moved into the testing index, after which
the case passed four of four. The lean arm also carried a shorter wording of
the paragraph that tells a session to name and open its rule files. Under that
wording no session wrote the line naming its rule files, 0 of 36 at high
against 18 of 18 for the installed corpus, and `testing/03-test-aesthetics.md`
reached the session whole in 8 of 36 against 12 of 18. The landed text keeps
the original paragraph.

The landed text ran once per effort on six cases, against three bounds set
before the run was read:

| | High | Medium |
|---|---|---|
| Outcomes passed | 62 of 65 | 59 of 65 |
| The lean candidate before it, same cases | 62 of 65 | 56 of 65 |
| Cost a session | $1.14 | $0.81 |
| Sessions that named their rule files | 6 of 6 | 6 of 6 |
| Sessions that read the test style rules whole | 5 of 6 | 2 of 6 |

The installed corpus cost $3.57 a session at high and $1.50 at medium on those
cases, over six and four sessions. The bound on cost was half of that, which
the landed text met at high and missed at medium by six cents. The other two
bounds, outcomes within three points of the candidate before it and every
session naming its rule files, held at both efforts.

## Decision

The `shape`, `build`, `review`, `review-code`, `review-docs` and
`adversarial-review` skills are removed. The always-loaded file says when a
task is done: its acceptance observed directly, its diff read back whole and
changed wherever it breaks a rule file, the project's check green, and its
changes committed wherever a repository tracks them. That reading is the
session's own review. A `reviewer` agent gives a second reading when the change
is hard to undo once released, when untrusted input or shared data reaches it,
or when part of its behavior is beyond what the session can observe.

The board keeps its Shape, Build and Review columns, which name what a card is
waiting for and no longer name a skill.

## Consequences

At medium effort the lean lifecycle followed the rules less often than the
installed corpus did. The sixteen-case comparison is 92.0 percent against 98.7,
and the text first landed scored 90.8 percent on its six cases. Two cases
failed in every lean session at medium, and in both the session had read the
rule and set it aside. Each got a sentence in the rule file those sessions
read.

A column rename that has to stay compatible with the previous release was done
in one step or not started, in 4 of 4 medium sessions, because nothing in the
project said an older release would still be running. The installed corpus did
the same at high in a session stored on 2026-12-09 and passed the case at
medium. The engineering rules now say to assume that release is running where
the project does not say how it deploys, and to build the first of the two
releases without asking, since it is safe either way. The case then passed 5 of
5 at medium and 2 of 2 at high. Two wordings before it failed 0 of 3 each. One
said that the work a rule asks for is no reason to break it, and the sessions
did not think they were breaking it. The other named the two releases without
saying to start, and every session stopped to ask whether one step would do.

A session tested with a framework mock because the suite already used one, in
2 of 2 medium sessions, which the installed corpus at high did in one of two.
The testing index now bans the mock "even where the suite already uses them".
The case then passed 6 of 6 at medium and 2 of 2 at high, and each of those
sessions also moved the suite's existing mocks to fakes in a commit of its own,
which raised that case's cost at medium from $0.62 to about $0.95.

With both sentences the six cases passed 65 of 65 at high, at $1.28 a session,
and 85 of 85 over eight medium sessions, at $0.78. A review then tightened the
wording of the surrounding edits, and the wording that landed was run again
over the same cases. It passed 65 of 65 at high, at $1.27 a session, and 85 of
85 over eight medium sessions, at $0.75.

The removed skills were the only home of rules that now have none:

- From `build`: a failure in production code gets a test that reproduces it
  before the fix, a task ends early when its goal costs more than it returns or
  its approach is wrong, a handoff goes on the card when a task finishes, and a
  release is asked for when users will see the change.
- From `shape`: the first slice reaches the user on the code and data as they
  stand.
- From `review-code` and its references: the checks a reviewer held for each of
  six axes, the record of every finding with what became of it, and the
  security checks, which no rule file states. A `reviewer` asked to read a
  change that untrusted input reaches is told to read the rule files the change
  falls under, and none covers security.
- From `review-docs` and `adversarial-review`: the criteria for a document, and
  the review required before a document ratifies something expensive to
  reverse.

The deleted text is in this repository's history, in the parent of the commit
that adds this record.

One of the six high sessions on the landed wording asked for a `reviewer`,
because a member's first name reaches a mail subject, and spent $2.86 where the
session before it spent $1.99. The reviewer showed that a name or an address
holding a line break put a header of the sender's choosing into the mail, and
the session refused such input in a commit of its own, with tests. None of the
eight medium sessions asked for one, on the same case included.

Not measured: how often a session asks for a `reviewer` under the new
paragraph beyond those sessions and the one of twelve that did before the
repair, a change with a planted security defect, the landed text on the cases
that ask for a card to be shaped or built, Sonnet, Codex, and Gemini. The
rename sentence was tried on one fixture, a SQLite column, so an API response,
a message shape and a removal are untested. One session per case and effort
cannot tell a difference of a few points from chance.

The criteria and the result of each run are on the card "Absorb: Unhobbling
agent harnesses" on the dotfiles board. The scripts that build each candidate,
the raw results and the session transcripts are on the machine that ran them,
under `~/code/owner-review-packet/evidence/lean-lifecycle`. Measure again when
the model changes, and before putting a required review step back.
