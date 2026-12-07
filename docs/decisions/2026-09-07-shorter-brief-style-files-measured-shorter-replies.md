# Shorter brief style files measured shorter replies on Opus 5; the style is one lever and /brief stays

Status: accepted, 2026-09-07.

## Context

[The decision to stop editing the brief style](2026-09-04-stop-editing-the-brief-style-for-length.md) said stop editing `dot_claude/output-styles/brief.md` for length, on two
measurements where a shorter file produced longer replies. Direction on 2026-09-08:
let go of the previous measurements, make the file shorter and more direct, and
measure now.

Measured 2026-09-08 with the doc-4 fork-replay harness, `--model opus --effort high`
(Claude Code 2.1.263, model id claude-opus-5), three live turns that drew /brief,
three runs per cell. Words in the reply:

| turn (live fired / kept) | v0, 225 lines | v1, 76 lines | v2, 42 lines | v3, v2 plus em dash line |
| --- | --- | --- | --- | --- |
| runsmith e1967997 idx 1478 (289 / 126) | 200, 239, 281 | 237, 239, 207 | 160, 220, 212 | 240, 223, 210 |
| trunk 29a44898 idx 263 (248 / 140) | 221, 217, 231 | 191, 222, 219 | 175, 196, 184 | not run |
| dotfiles 0e26f922 idx 2375 (548 / 132) | 503, 655, 694 | 476, 531, 498 | 577, 386, 452 | 428, 577, 507 |

Every short file's mean sits below the old file's on every turn, by 5 to 24 percent
across variants and by 7 and 13 percent for the landed file. Within-cell spread is 6
to 82 words at three runs, so the 76-line file does not separate from the old one,
the short files do not separate from each other, and nothing separates on the
dotfiles turn. The em dash line moved
no em dash count. Every cell stays 1.4 to 3.8 times the kept length, so the file is
a small lever and not the mechanism. Positive control: v0 replays land at 83, 90 and
113 percent of the live fired reply. Arms are disjoint only on the trunk turn. A 49-line version, the 42-line file with nine literal-reading fixes from an
unprimed review, ran 231, 205, 193 and 202, 198, 219 on the first two turns, inside
the same band, and is the file that landed. Cost $70 for 39 runs. Full record in
doc-18.

## Decision

The 49-line file lands. [The decision to stop editing the brief style](2026-09-04-stop-editing-the-brief-style-for-length.md)'s "do not shorten" is superseded on this
measurement, and its "measure with the replay before it lands" stands. /brief stays
as the second pass on long turns.

## Consequences

The old measurements were on the same model, so the reversal is unexplained. The
earlier short variants were a template-only 140 words and a 276-word reduction,
both shorter than v2's 286 words, and neither was in the register the reply should
have. Whether register or size is the difference is not measured.
