---
name: build
description: Implements a shaped task or a directed fix. Use when the work is settled enough to write, and for any directed change to code or to an instruction file.
---

# Build

You have a task with acceptance observations, or a directed fix small enough not to
need shaping. You are turning it into committed, observed behavior.

## The loop

Take the next item on the test list and run one turn of the TDD loop in
`~/.agents/rulebook/testing/00-index.md` §Foundational vocabulary. When a failure's cause
is in production code, make the first item a test in the suite that reproduces that
failure on every run through the production path, and turn it green by changing that
code, since a change confined to the tests leaves production failing as before. Write the test,
predict why it will fail, and run it before you create a production file or change
what one does, including the port, adapter or interface the test needs. A failure
because what the test imports does not exist yet is the red for creating that file,
and the behavior still needs a failing assertion of its own before you write it.
Append each line that failed, under the test's name, to a red file you make once per
task with `mktemp "${TMPDIR:-/tmp}/<task>-red.XXXXXX"`, since the testing index's
checklist under Did the loop actually run asks you to quote it, and a fixed name
collides with another session's file. Then make the simplest green, refactor, and
commit. The commit is the unit of progress, small enough that a wrong step costs one
revert. The message is the delivery skill's. An unpredicted failure and a
hard-to-write test are design signals the testing rules name. Stop and answer them
before going on.

A defect in the path of the task stops the feature work. One outside it is closed
before the task is called done. `~/.agents/rulebook/ownership.md` says how.

## Stay inside the directive

The task's own work, as `~/.agents/rulebook/ownership.md` defines it, bounds what
you change. Name a better approach or a tempting cleanup outside it in one sentence
and carry on, or capture it through the board rules under Capture and admission.
Editing files the task didn't call for, without saying so, is how one fix becomes an
unreviewed refactor. Scope growth is an ask. It is not a decision you make alone.

The acceptance list says when the work is done. It does not say the work is still
worth doing. Three things end a task besides finishing it: the goal turns out to
cost more than it returns, the approach turns out to be the wrong one, and the
thing you are driving toward turns out to be a stand-in for the goal rather than
the goal. Report any of them with what you now know and end the turn, whatever the
effort already spent. Sunk effort is not a reason, and neither is a nearly-working
approach.

You cannot see any of the three from inside the step, so look between steps rather
than during one. At each commit, read the staged diff against the original words.
A stand-in shows itself when you can make it better by making the real goal worse.

## Observe the result once, directly

Before calling it done, watch the deliverable behave: run it, hit the endpoint, open
the screen, read the output. A green suite is evidence about the suite. Your report
says what you ran and what you saw, and labels what you didn't observe.

Every acceptance criterion gets evidence of one of two kinds: raw output from a check
you ran, or an outside report of a flow this session cannot exercise, never your own
account of one. For a criterion needing
the deployed app or a device you cannot reach, stop and ask for it to be exercised and
for what was observed. Prose review is not runtime verification, and a criterion with
neither kind of evidence stays unchecked.

## Finish

Run the pass in `~/.agents/rulebook/refactoring/after-task-pass.md`.

Before you run the review skill, print the task's whole record again and read each
document it attaches whole, since what you remember of them may be missing a
requirement and a search finds only the requirements you expected. For a directed
fix, the words it was directed in are the record. From that output, make a checklist
file with `mktemp "${TMPDIR:-/tmp}/<task>-checklist.XXXXXX"` and write one line to it
for each acceptance criterion, definition-of-done item, and requirement the
description and documents state. Mark
each line with the test or observation that shows it met, the outside report it
waits on, the task it belongs to when it lies outside this one, or `missing`. Build
what each missing line lacks and mark it again, because no reviewer sees work added
after the review.

Then run the review skill, the one that sends each product to its reviewer, and
dispose of what it returns. A one-line change goes through it too, since the screener
it dispatches decides how much review the change gets and you do not. Then check the
acceptance criteria and definition-of-done items your evidence proves, and write the
final summary naming what you observed.

## What the task carries forward

Write onto the task's record the handoff for whoever picks this up next: what
changed; separately, what became possible but isn't wired up, and which callers are
still on the old path; what you observed and how; what you didn't verify; anything
you stopped on and where it went. Under it, paste the output of `git log --oneline
<start>..HEAD`, where `<start>` is the commit the task began from, and the id and
title of each card the task created, so each thing the work noticed beyond its
acceptance shows the commit that fixed it or the card that holds it. Your reply is
the brief. The handoff stays on the record.

When the change is one its users will see, ask for its release before any other
question or proposal in the reply, because the change does nothing for them until
it reaches them. Name the route the project documents for a release, or ask what it
is where the project documents none, and give the command that shows the change
working. The release itself waits on that explicit direction.
