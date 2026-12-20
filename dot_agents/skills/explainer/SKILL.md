---
name: explainer
description: Explains finished work, a bug fix or a feature, to a reader who did not watch it, as one rendered page. Runs only when typed. A single point under discussion goes to show-me.
argument-hint: "The work to explain, such as a commit range, a PR, or a card (defaults to all the work this session did)"
disable-model-invocation: true
---

Explain the work the invocation names, or all the work this session did as one
story, so a reader who did not watch it can judge it. Read the diff, the commits,
and the card or ticket behind them in this session before drawing anything, because
a page drawn from memory of the work presents guesses as facts.

Open the page with a summary that fits the first screen of a phone. Say what was
wrong or missing, what changed, whether the change is sound, and which decisions it
leaves open, and name the work the page covers and any it leaves out. Put nothing
above the summary, because the first screen gets most of a reader's attention.

Make every heading and figure title state its finding, such as "Exports dropped
every row with an empty date", because a reader who scans only the headings should
still get the story.

Cover each topic below, in the order the story needs. Give a section only to a topic
the verdict rests on, since a section that holds only "none" reads as a form. Cover
each other topic in a sentence or two inside the section it touches, such as "No
stored data changed" beside the rollback, since a missing topic reads as one nobody
checked.

- What went wrong or was missing, in the product's words, and the mechanism in the
  code behind it.
- The real situations that set it off, or where the need arises, as concrete scenes
  with the values a user meets, and for a bug how long it was live, from the commit
  that introduced it to the release that fixed it.
- What each kind of user it reached did and saw, before and after.
- The cases at the edge of the rule and how the change treats each, including those
  it leaves open.
- The stored records the change touches, whether written wrong while a bug was live,
  migrated, or backfilled, and what was done with each, with the reason.
- What changed and why this shape won, with each alternative weighed and what ruled
  it out, so no reader proposes it again.
- The parts the change touches and what each is responsible for.
- What was observed to work and what is still unobserved. Count only an observation
  that exercised the changed behavior, such as a run, a test that fails without the
  change, a deploy, or a production query, since a green check that never reaches
  the behavior says nothing about it.
- Whether the change removes a bug's cause or patches a symptom, or for a feature
  whether it meets the need without a workaround, which class of future bug it rules
  out, and the gaps that remain, each with its evidence.
- Where it runs now, whether it can be rolled back, and what a rollback would not
  undo, such as a migration.

State each fact once outside the summary and the closing decisions, in the section
where it decides something. Keep the page's text under 1,200 words, and a single
fix's under 600, and count them before you show the page, because a reader skimming
a long page reads about a fifth of its words and length is hard to judge while
writing. Write for a reader who knows the product but not the code. Outside the
parts map, name a file, a symbol, or a run only where the reader would go to it, and
replace other internal names with what they do, because a defined term still reads
as jargon.

Choose each visual by what the reader has to do with it. Draw a relation the reader
must trace, such as a cause, a sequence, or a call path, as a diagram. Put exact
values and comparisons across several attributes in a table, and keep reasoning in
prose. Make the mechanism of the failure, or of the need, the page's first diagram.
Draw before and after on one layout with the change marked, since a reader comparing
two separate pictures has to hunt for the difference. Draw the parts as layers at
the coarsest level that contains the change. Label each part with its real name,
since the map is where a reader goes to find the code, and mark the changed ones in
one style that a legend explains.

Build and show the page as `~/.agents/skills/show-me/SKILL.md` says for an HTML
page. On the page, label who a bug reached as inference unless data shows it.

Close the page with the open decisions, each beside the evidence it rests on. The
reply holds only the verdict on soundness in one sentence and those decisions, since
the page holds the rest.

`~/.agents/skills/deslop/SKILL.md` under Documents carries the summary, heading,
length, figure and closing rules for every other document. Change a rule the two
share in both files together.
