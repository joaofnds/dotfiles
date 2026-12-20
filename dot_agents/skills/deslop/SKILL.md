---
name: deslop
description: Shapes text a person will read, such as a review reply, a pull request description, an issue, a design record, or a page, and cuts repetition and stilted phrasing in it. Use before writing or revising such text. Standing agent instructions go to review-instructions.
---

# Deslop

## What to say

Write for what the reader needs to know, given what they already know.
Include the context they need to understand the point or act on it.

In a reply, cut explanations the reader already gave. If you accepted a
suggestion, acknowledge it and say what changed. If you disagree, give your
decision and reason. Stop there if the reader asked for a decision. Omit
directions for actions they already proposed, even paraphrased. Omit their
command and flags unless they ask you to check or repeat them. Write a reply as
sentences, with a list only for links, and without headings, tables, or
figures, since its reader is in the middle of a conversation.

Link to the exact primary source when it settles an open technical question.
Put multiple links in a plain Markdown list.

## How to say it

State the point in words you'd use with a colleague. Name a file, a symbol, or
a command only where the reader would go to it, and replace other internal
names with what they do, because a defined term still reads as jargon. State
each fact once, in the place where it decides something, because a reader who
meets it twice rereads it to find what changed. Preserve the facts, scope, and
uncertainty. If a source gives a suspected cause, report it as such. Leave out
any explanation of how it happened or what would prove it unless the evidence
establishes that too. Flag a missing fact only if it blocks an accurate
answer. When editing someone else's prose, preserve their voice and make the
smallest change that answers the request.

Use [phrases](references/phrases.md), [structures](references/structures.md), or
[examples](references/examples.md) when you need help spotting a pattern.

Apply the [code comment rule](../../rulebook/coding-style/core.md) to comments
in code, and write a commit message as `~/.agents/skills/delivery/SKILL.md`
says under Commits.

## Documents

Apply this section to a document you write for someone to read on its own
later, such as a pull request description, an issue, a design record, or a
rendered page. When you revise someone else's document, How to say it
governs instead.

Open with a summary that fits a phone's first screen. Say what was wrong or
needed, what changed or is proposed, and which decisions the reader owns, since
the first screen gets most of a reader's attention. Repeat a fact from the body
only in the summary and the closing decisions.

Make every heading state its finding, such as "Exports dropped every row with
an empty date", because a reader who scans only the headings should still get
the story. Keep a heading the project's template fixes, and put the finding in
its first sentence. Give a section only to a topic the conclusion rests on, and
cover any other in a sentence inside the section it touches, since a section
that holds only "none" reads as a form.

Keep a document under 600 words when it covers one change, however many
alternatives it weighs, and under 1,200 when it explains work larger than one
change. Count the words with `wc -w` before you post or show it, because a
skimming reader reads about a fifth of a page and length is hard to judge
while writing.

Add a figure or a table only where prose would make the reader work harder.
Draw a relation the reader must trace, such as a cause, a sequence, or a call
path, as a diagram. Put exact values compared across several attributes in a
table, and keep reasoning in prose. Title each figure with its finding, and draw
before and after on one layout with the change marked, since a reader comparing
two pictures has to hunt for the difference.

Close with each decision the reader owns as a question, with your
recommendation and the evidence it rests on beside it. Head that section with
your recommendation, such as "Keep the old export for one more release", since
"Open questions" tells a scanning reader nothing.

`~/.agents/skills/explainer/SKILL.md` keeps its own version of these rules, and
where the two differ its rules govern the page it builds. Change a rule the two
share in both files together.
