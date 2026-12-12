# The review pipeline

For a person deciding whether to change how review works here. Agents do not
read this file: it sits under `docs/`, which `.chezmoiignore` keeps out of
`$HOME`. The rules themselves live in the skills and agent definitions this
describes, and where the two disagree, the skills are what runs.

![The review pipeline](review-pipeline.svg)

## What runs

A finished task invokes the `review` skill. That skill routes and reviews
nothing itself: it names each product of the task and sends it to the skill that
owns that kind of product. Instruction files go to `review-instructions`,
documents to `review-docs`, a decision with no document to `adversarial-review`,
and code or configuration to `review-code`. A corpus import and a process defect
are already reviewed inside `absorb` and `kaizen`, so they stop at the router.

Routing mostly reads off the product kind, though one call takes judgment: a
shaped task or a plan reads like instructions and is still a document. The
instruction path sends each file the session wrote to a reviewer once, before
the commit.

`review-code` materializes the diff as a patch, collects the goal, runs the
project's suite once, and dispatches two `reviewer` agents in one message. One
holds spec conformance, architecture, and security. The other holds style,
testing, and refactoring. Each gets the patch path, the changed-file list, the
goal, and the direction to change no file, and reads `references/axes.md` whole
as the rest of its brief. That file names, for each axis, the house standard the
reviewer holds beside the diff. A reviewer that reports a changed file unexamined
is followed by a further reviewer for that file. A direction naming one axis gets
one reviewer holding that axis.

Each dispatch is a call that waits for its report, so both reports are in hand
before the session writes its reply. That held in every call counted in the
desktop app and in the measured sessions, and in all but a few in T3 Code. The
one interactive terminal session probed, with fork mode on, could not make a
waiting call, and its reports arrived in a later turn. The sub-agent entry in
`dot_agents/skills/review-instructions/references/external-facts.md` holds the
counts, the probe, and the switch that turns fork mode off.

The session then verifies each finding against a tool result, fixes what names a
defect, and writes every finding to the task's record. Each line on the record
carries the reviewer and the number that reviewer gave the finding, so a numbered
finding left off the record shows as a missing number. A point dropped from
inside a numbered note does not.

## Why two reviewers and no screener

Every reviewer reads the changed files, the code around them, and the standards
before it finds anything, so each added reviewer pays for that reading again.
The design before this one dispatched a `screener` agent first, which chose
the reviewers, and was followed by three to five of them. Measured against it,
two reviewers named every planted defect it named and cost 30 to 40 percent
less. One reviewer holding all six axes cost less again and missed its bound by
one finding, which the evidence neither clears nor rules out.
[The decision record](decisions/2026-12-12-code-review-sends-two-reviewers-and-no-screener.md)
holds the figures, what was not measured, and where the evidence is.

## What keeps the review whole

The split is fixed in the skill, so the session that wrote the change chooses
no axes. That matters because the author is the one reader who cannot see what
they stopped seeing. It is a rule and nothing enforces it: the session writes
the two briefs, and a brief that named fewer axes would be honored. Each report
names the axes its reviewer held, which is where a narrowed brief would show.

## Model and effort

The reviewer definition pins no model, so a reviewer runs on the host's model
unless a role selection or a typed direction names another. On Claude its
frontmatter sets effort high, and `review-code` passes no effort of its own. In
the measured sessions each reviewer ran on the session's model at high.

Codex and Gemini each have an adapter that renders the shared reviewer body,
under `dot_codex/agents/` and `dot_gemini/config/agents/`. Neither sets an
effort, and neither was run for this design.

## What to check

A session that edits an agent definition keeps that definition's first-loaded
text for the rest of the session, so a session changing the pipeline cannot
observe its own change. Verifying any edit here takes a fresh session.

On a run, check three things. Each report names the axes held, the standard
files read, and every changed file as examined, above its first finding. Every
finding number of both reports appears on the record. The closing reply came
after both reports.
