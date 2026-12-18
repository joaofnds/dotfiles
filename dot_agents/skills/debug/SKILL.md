---
name: debug
description: Finds the cause of a failure, unexpected behavior, or a cost symptom such as slowness or a hang, fixes it when the work includes fixing, and writes the cause up when someone else owns the fix. Use at the start of looking into a failure, before the cause is known, including a mid-task defect whose cause survives a direct look, and whenever a cause has to reach a reader outside this session. A defect in the session's own process is a kaizen candidate.
---

# Debug

The goal is the failure's cause, confirmed, and where the direction covers fixing,
a fix that removes it, committed to the standards the global file's read table
names for code work. The work is done when the symptom switches on and off through
the cause, every observation fits it, every probe is gone or recorded, and either
the fix is committed with the reproduction as its first failing test, or the cause
is written for a reader who was not here.

Hold to these while you work:

- Get one command that goes red on the bug before any theory, and test every
  hypothesis against it. Where a direct reproduction is hard, any check that goes
  red now serves: a failing test, a request against the running server, a replayed
  trace, a bisection, or a differential run of two configurations. Minimize it one
  element at a time until every remaining element has been tried and each cut goes
  green. A cost symptom goes red as a measured cost on representative real input
  through the real caller and has to reach the reported magnitude, since a smaller
  number, or a minimization cut that lowers the cost, means the measurement lost the
  cause.
- Name at least two causes the evidence could support, unless it already names one,
  and find the observation that tells them apart. Change one thing between
  observations.
- Change no code to fix the bug while probing, because a fix changes the system
  under study and the probes stop isolating anything. On a live service,
  observation is read-only.
- Confirmed means switchable. An intermittent symptom confirms by frequency, with
  enough runs with the cause present and absent to tell the two rates apart. "It
  works now" with no known why is unconfirmed.
- Ask why past the triggering line to the cause whose fix removes every observed
  symptom at once, since several call sites needing the same patch share one cause.
- Tag every probe with one prefix per investigation, and grep it out before you
  finish. A probe that must stay is recorded on the card with its path and purpose.
- Sensitive real input never enters version control. Commit a synthesized or
  redacted reproduction that still goes red, or record the command and where the
  input lives.
- A failure you cannot reproduce is the first finding and supports no theory of the
  cause.

When the direction stops at the cause, or someone else owns the code, write the
cause for a reader with no memory of the session, and attach it to the defect's
card where one exists, or otherwise capture one under the board rules. Change no code while you write it, since a
repair leaves the reader a cause that no longer matches the code. The write-up holds:

- The defect, its impact, and the commit and branch it was diagnosed against.
- Each symptom with its evidence inline, a path and line, a command's output, or a
  failing test, each path re-read against the code before you write it down.
- The chain from symptom to cause, each step naming why the one above it happened,
  down to the step whose fix would remove every symptom, and the principle it
  broke where one applies.
- What is absent, what was tried and ruled out, and what is still unknown that the
  fix will have to settle.
- A label on every finding, each effect and each ruled-out cause included, as
  confirmed or as hypothesis, so the reader can tell what was shown from what was
  guessed. A hypothesis names the observation that would confirm it.

Describe the cause, never the remedy. Write "the configuration loads before the
environment file is regenerated, so the path is empty", not "so load the
configuration lazily". Propose no fix and never rate one against another, since the
owner of the code picks the remedy. Point to an issue, a commit, or an earlier
document by path or URL rather than restating it, since a copy goes stale where the
original does not. Write no "as we discussed", since the reader was not there. Keep
secrets and personal data out. Where your own earlier conclusion now looks wrong,
say so rather than writing it forward as settled.

Findings that need work across several sessions get a plan through the
remediation-plan skill instead.

An investigation that stalls records what was established, what is missing, and
the next observation needed, and the reply says the cause is unsettled.
