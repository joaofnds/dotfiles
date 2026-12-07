# Stop editing the brief output style; the /brief pass is the mechanism

Status: accepted, 2026-09-04.

## Context

Replies drew /brief 36 times between 2026-09-02 and 2026-09-04. Nine commits, a
style split, a Stop hook and a rewriting sub-agent were spent on it, and the fires
continued. Evidence: doc-1 through doc-4, doc-8, doc-12, and DOT-11, DOT-17, DOT-21,
DOT-26, DOT-46.

The style file does real work. It is measurably better than no style and better than
the built-in Concise. It fails in one condition, the end of a long turn, where a first
draft runs two to five times the length João accepts.

Everything tried against that condition has failed:

- Fourteen instruction-only variants in doc-4, covering wording, placement,
  checklists, procedure, thinking budget, discharge, and adjacency. None moved the
  band.
- Shortening the file. Measured twice independently, doc-4 vD and doc-12. Both times
  the shorter file produced longer replies.
- A Stop hook. Reverted twice, most recently 73d14ee. The harness shows the reply
  before the hook fires, so the rewrite lands as a second message and the same answer
  is read twice.
- A rewriting sub-agent. Reverted under DOT-17. It cuts detail João asked for, because
  it never sees his request.

What does reach the accepted band, every time it is measured, is a reader whose whole
task is the rewrite, holding the finished draft and the rules but not the work. The
manual /brief is that reader.

## Decision

Stop editing `dot_claude/output-styles/brief.md` in pursuit of the length band. Keep
the file as it stands at 8982ab6. Keep /brief as the second pass on long turns, and
treat it as the mechanism rather than a workaround for a badly written file.

A future change to the file needs a defect the record does not already cover, and it
is measured with the doc-4 replay before it lands, not argued from reasoning.

## Consequences

João keeps typing /brief on long turns. That cost is accepted and it is the price of
the only pass measured to work.

Register defects were left in scope when this was written. That carve-out is now
narrower. The concession opener, a reply that opens by addressing João rather than on
the finding, was measured across five wordings and 22 fork-replays on two real turns
and did not move. It is recorded in doc-12 and it is not movable by instruction.

The working line, inference rather than measurement, is that formatting habits move
under instruction and conversational reflexes do not. doc-8 moved bold labels and
announcing preambles. Length and the concession opener both resist.

Two register defects remain unmeasured: a session staging a decision its own evidence
has already settled, and the style's colon rule being broader than what João enforces.
Either may justify a measured edit. Neither is a length fix, and neither should be
attempted by reasoning alone.

The record lives on a board under `.boris/`, which is gitignored, so roughly seventy
dollars of replay measurement across six documents exists on one machine and is not in
version control. That exposure is unaddressed.
