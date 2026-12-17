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
  hypothesis against it. Minimize it one element at a time until every remaining
  element has been tried and each cut goes green. A cost symptom goes red as a
  measured cost through the real caller and has to reach the reported magnitude,
  since a smaller number means the measurement lost the cause.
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
cause for a reader with no memory of the session: what is broken and why, each
claim at a path and line or in a command's output, and what was ruled out, and
attach it to the defect's card where one exists. Label every finding, each effect
and each ruled-out cause included, as confirmed or as hypothesis, so the reader can
tell what was shown from what was guessed. Propose no fix in the write-up, and never
rate one against another, since the owner of the code picks the remedy. Findings
that need work across several sessions get a plan through the remediation-plan
skill instead.

An investigation that stalls records what was established, what is missing, and
the next observation needed, and the reply says the cause is unsettled.
