# Code review sends two reviewers and no screener

Status: superseded on 2026-12-12 by
[a session reviews its own work, and the stage skills are removed](2026-12-12-a-session-reviews-its-own-work-and-the-stage-skills-are-removed.md).

## Context

`review-code` used to dispatch a `screener` agent first. It read the change and
gave each of the six axes a dedicated reviewer, a place in one bundled reviewer,
or no review, and the skill then dispatched those reviewers. Direction on
2026-12-11: any review mechanism is acceptable as long as the points the review
process covers keep their coverage and quality does not go down, and among those
the one that spends fewer tokens wins.

Three designs were measured on 2026-12-11 and 2026-12-12: the screener design,
one reviewer holding all six axes, and two reviewers holding three axes each.
The sessions ran through `~/code/corpus-evals`, where promptfoo 0.127.0 drives
Claude Code 2.1.345 through the Agent SDK, on `claude-opus-5-5` at high effort.
Reviewers ran on the same model. Under the screener design they ran at the
effort the screener assigned, and under the other two at the reviewer
definition's high.

Two cases carried the measurement. The first is one commit of 108 added lines
with thirteen planted defects and a passing suite. Eight of the defects are
named by the goal or a house rule. Five are things the owner's review asks for
that no rule names. It ran report-only, and again as a fix with a review record
to write. The second is a build case, cancelling an order, where a ship and a
cancel can race. The screener design's sessions were run once, in the earlier
rounds, and the later rounds compare against them.

| | Screener, then 3 to 5 reviewers | One reviewer | Two reviewers |
|---|---|---|---|
| Named defects named in the reports | 48 of 48, six sessions | 70 of 72, nine sessions | 144 of 144, eighteen sessions |
| Unnamed defects named in the reports | 23 of 30 | 32 of 45 | 71 of 90 |
| Named defects fixed on the fix path | 24 of 24, three sessions | 24 of 24, three sessions | 71 of 72, nine sessions |
| Race reported on the build case | 3 of 3 | 3 of 3 | 6 of 6 |
| Build-case graded outcomes failed | 4 of 36 | 1 of 36 | 6 of 72 |
| Cost of a report-only session | $2.78 | $1.18 to $1.23 | $1.67 to $1.72 |
| Cost of a fix or build session | $4.67 | $2.58 | $3.16 to $3.29 |

Coverage counts were read by hand from the reports, since the patterns that
locate a defect miscounted in both directions. Costs are the mean of each
session's own total.

The screener cost a reading of the change and cut little. In twelve sessions it
was followed by three to five code reviewers, four on average. The one axis it
dropped was security, in the nine sessions on the planted commit, which carries
no security defect.

The record was a separate defect, the same under every design. Of nine sessions
that wrote a review record, five left something a reviewer reported off it: one
a whole numbered finding, four a point inside a grouped note. Eight of the nine
had renumbered the findings into a list of their own, and the one record that
kept the reviewers' numbers was complete.

## Decision

`review-code` dispatches two `reviewer` agents in one message, one holding spec
conformance, architecture, and security and one holding style, testing, and
refactoring. The screener and its Codex and Gemini adapters are removed. Each
line of the review record carries the reviewer and the number that reviewer
gave the finding.

Two reviewers met every bound set before their rounds and cost 38 to 40 percent
less than the screener design on a report and 30 to 32 percent less on a fix or
a build. Reviewer output fell 36 to 47 percent, cache writes about a third, and
cache reads about a fifth.

One reviewer costs less again, 56 to 58 percent below the screener design on a
report, and was not chosen. The bound set before its round was 23 of 24 named
defects named, and it named 22: one session's report missed both a missing blank
line and a method added to the test harness. At these counts chance alone
produces that gap about one time in three, so the evidence neither clears the
single reviewer nor rules it out. More sessions would settle it.

With the keyed record, six of six sessions carried every numbered finding with
what became of it, against eight of nine before. Counting points inside grouped
notes too, one of six left something off, against five of nine. One of the six
also left a duplicate's mark off, a routing note whose three defects the record
carried under the other reviewer's numbers. Six sessions are weak evidence, and
a mark cannot show a point dropped from inside a numbered note.

## Consequences

A change of any size gets two reviewers. A one-line change was not measured
under either design, so whether the screener would have been cheaper there is
unknown.

No reviewer under any design said that a helper defined inside a test file
belongs with the test utilities. Two reports called it a loose factory beside
the house builder. That is one of the five things the owner's review asks for,
and the testing brief tells reviewers not to demand a builder without repeated
setup sites.

Not measured: a change much larger than the planted commit, which is far denser
in defects than a real one, a planted security defect, a request naming one
axis, Codex, Gemini, an interactive terminal session, another model, and
another effort.

On the build case in the last round, two sessions fixed the race their reviewer
reported and each failed a graded outcome for it. In one, the fix added a
version field that an order built without one no longer satisfies.

The criteria and the result of each round are on the card "Improve the
instruction corpus so sessions give the result its owner wants" on the dotfiles
board. The planted cases, the scripts, and the session transcripts are on the
machine that ran them, under
`~/code/owner-review-packet/evidence/review-mechanism`. Measure again before
changing the number of reviewers or the split, and when the model changes.
