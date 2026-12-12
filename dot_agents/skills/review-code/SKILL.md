---
name: review-code
description: Runs independent review of code or configuration and disposes of every finding. Use before calling such a change done.
---

# Code review

## Inputs

- Materialize the diff as a patch at a readable path, with the changed-file list. A
  bare ref range can resolve to a different diff in the reviewer's context.
- Collect the goal: the card's description and acceptance criteria, the documents
  attached to it, and the words the goal was stated in where the conversation
  carries them. A deferral a design doc records as spec-authorized is part of the
  goal. Implementing less than the goal asked is not a miss when the doc records
  why. A change with no card and no stated goal cannot be checked against anything,
  so ask for the goal in a line before dispatching.
- Dispatch one native `screener` through the delegation contract, with medium assigned
  effort and the recorded role selection, patch path, changed-file list and goal. Pass any requested single-axis scope so it
  assigns that axis a dedicated reviewer with an effort, even when its
  checks would not otherwise apply.
- Run the project's suite once, with the command from the project's own manifests.
  Keep the output for the record. The reviewers do not run it. Do not give them the
  result or what worries you. A primed reviewer repeats your reading instead of
  making its own.

## One round, fresh eyes

Treat the screener's axis and effort assignments as minimums because the
author may miss risks an independent reader sees. Record a reason for any increase.
Read [references/axes.md](references/axes.md). Dispatch one reviewer per dedicated
axis and one for all bundled axes, with the patch, goal, shared brief, and assigned
axis briefs pasted whole. Send the dispatches in one message so the reviewers run at
the same time, each as a call that waits for its report, because the next step needs
every report, and a reviewer left in the background reports in a later turn, after a
reply that could not include its findings. Use the shared reviewer role, and pass its
assigned high, medium or low effort on the dispatch call through the delegation
contract. Apply explicit role overrides after the assigned effort.
A bundled reviewer uses the highest selected effort.
Record each skipped axis with the screener's reason. For a requested single-axis
review, dispatch only that axis. A reviewer that reports a changed file unexamined
has not reviewed it, so spawn a fresh reviewer with the same axes and inputs and
those files as its scope, in the same round.

[references/wiki-checks.md](references/wiki-checks.md) holds further checks from
the engineering wiki, grouped by axis, with the reasoning and the quotations. Read
it when a finding needs its source.

One round: the reviewer advises and you own the verdict. Settle a disagreement with
evidence, or report it unresolved with your recommendation. Never send it back to the
reviewer.

## Verify, then classify

Each finding is a claim. Confirm or refute it with a tool result: run the test, read
the line, reproduce the input. Refuting requires positive disproof: the failure
cannot occur, the cited clause doesn't say that, or the code already handles it. A
blocking claim you can neither reproduce nor disprove is reported as escalated,
with the probe you couldn't run named. Record refuted findings as refuted, with the
evidence. Never drop one silently. To dismiss a finding because the repo's own
instructions allow the pattern, quote the sentence that allows it, with its path. If
you can't quote it, the repo doesn't say it, and the finding stands. When the same
defect arrives from two axes, record it once, keeping the stronger evidence and the
better fix.

Two checks classify what survives:

- **The revert test.** If the finding's evidence would still stand with the change
  reverted, the finding is about the codebase rather than the change. Pre-existing debt
  cannot block this change. A pre-existing defect is fixed in this session or
  captured, as `~/.agents/rulebook/ownership.md` decides, and a finding that names
  no defect takes the advisory route under Dispose. Record each finding's
  disposition. The change owns what it created: the duplication it
  introduced, the site it added to an existing smell's or coupling's span, the
  function it grew past the point the finding rests on. Line overlap does not
  decide it. A two-line edit inside a pre-existing 300-line function did not
  introduce that function's length. Two findings are exempt and stay real wherever
  they sit: a concrete correctness defect (wrong output a nameable input reaches),
  and a test whose outcome is independent of its subject, which claims safety it
  does not provide.
- **The stability probe.** When a coupling finding's weight rests on the coupled
  target changing, run the git-history check and apply the threshold in
  `~/.agents/rulebook/coupling.md` §Necessary or unnecessary: the stability test. Record the count with the
  disposition.

## Severity

Assign severity after verification, in the reviewer's three words: blocking (wrong
behavior, data loss, or a security hole; fixed before done), should-fix (a real
defect that doesn't block), note (an observation, no action required). The concrete
failure picks the word. Inflating is as much a defect as under-reporting: a note
called blocking teaches the reader to ignore the word.

- Blocking also covers a failed required suite until it is diagnosed, and a
  change-introduced test whose outcome is independent of its subject.
- A pre-existing correctness defect outside the task's own work, as
  `~/.agents/rulebook/ownership.md` defines it, belongs to the owning code. Track it
  there or escalate it. It is never this change's blocking condition. State it apart
  in the brief.
- A refactoring finding measures friction. It is at most should-fix, and only when
  the change created the friction. Otherwise the revert test disposes of it.
- A testing finding takes its severity from what the test costs. Blocking: false
  safety, or production code contaminated by test logic. Should-fix: the test
  obstructs change or hides defects, which covers interaction assertions on code
  we own, coupling to implementation detail, a framework mock outside the escape
  hatch, shared mutable fixtures, a missing reset or teardown, a sleep-based wait,
  Mystery Guest, Interacting Tests, Resource Leakage, and Slow Test. Note: friction
  on the next reader, which covers naming, AAA structure, Eager Test, Obscure Test,
  Free Ride, Assertion Roulette, Hard-Coded Test Data, Trivial Test, and an
  assertion weaker than the situation allows. Low regression value alone does not
  block.

Security is part of this pass, with no separate pass later: what untrusted data
enters, what authority the code exercises, what a hostile input could reach.

## Dispose

Fix every verified finding that names a defect and whose fix fits in this session,
blocking or not, before done. Dispose of the rest one of three ways: not a defect,
with why; tracked as a task, with its id, when `~/.agents/rulebook/ownership.md`
sends it to capture; escalated, with your recommendation. Observe every fix: rerun
the suite and the check the finding names. You verify the fixes. Never send the
change back to a reviewer after fixing.

Remove a test to dispose of a finding only when another test fails once the
production change it came with is undone. Otherwise replace it with one that fails
on every run once that change is undone, adding the seam it needs, since deleting it
leaves the change untested.

A disposition covers a defect: something behaves wrongly, or a result is unverified.
A finding that names no defect, an observation about naming, scope, or documentation,
takes the advisory route instead, reported with its evidence and its cost and no
trigger. A smell, a test-structure note, and a coupling finding go either way, and
the revert test decides: verdict-bearing when the evidence would not stand with the
change reverted, advisory when it survives. A correctness defect is never advisory,
and neither is a test whose outcome is independent of its subject, which is false
safety rather than friction.

A blocking or should-fix finding names its trigger: the caller, input, configuration,
or sequence that reaches the defect. A note names the probe instead, what you searched
and over what scope. An exported surface always has a nameable trigger, so "no caller
in this repo" does not make a finding a note. A real defect whose trigger resists cheap
probing, a race, a production-only configuration, a third-party response you cannot
induce, is escalated with the probe you could not run.

Deferred work is not a finding, and takes the same dispositions when a closeout lists
it, with a line of reason for the deferral in place of the trigger.

A reviewer's severity words rank impact and say nothing about whether a finding is a
defect. Map them: its top word always names one; its middle word names one where its
ladder ranks defect impact, and where the ladder ranks friction instead, the revert
test decides; its lower words name a defect only where the concrete effect is the
system behaving wrongly. Severity does not survive the mapping. An advisory-routed
finding is advisory, not a lesser defect, and holds no gate open.

A finding can repeat the shape of one already fixed in this task: the same
invariant broken again, the same window guarded again. Treat the repeat as a
defect in the mechanism rather than in the fix. Only you can see it, because the
reviewer has one round. Before writing another guard, ask whether the mechanism
should exist, and record the answer with the disposition.

## Record everything, brief the decision

Every finding goes on the task's record with its severity and disposition, along
with the suite output, the axes that ran and the ones skipped, and for each axis the
model and effort its reviewer ran at, the standard files it read, and the changed
files it examined. The spec reviewer's accounting of the goal, one line per
requirement and criterion, goes on the record whole. None are dropped or folded
into "a few minor things". Each finding
carries what a zero-context session needs to act on it: the place; the concrete
failure, as a rule, spec clause, or attack path, never a preference; the trigger
that reaches it (the caller, input, configuration, or action sequence; revert-test
evidence stands in for a change-created smell; an exported surface always has a
nameable trigger); the simplest viable fix, where a heavier fix must cite the
verified reason the simpler one fails; and how to verify the fix. Order worst
first. Group notes under one no-action heading, a line each.

The review ends when every finding has its disposition. A clean
report is one line on the record and in the brief. An empty review of a clean diff
is correct.

The reply is the brief. It names the findings that need a decision and the ones
whose damage predates the work under review. The `brief` output style says
how everything else appears.
When nothing blocks, say so plainly. Then the verdict: proceed, or what blocks.
