---
name: explainer
description: Explains finished work, a bug fix or a feature, to a reader who did not watch it, as one rendered page. Runs only when typed. A single point under discussion goes to show-me.
argument-hint: "The work to explain, such as a commit range, a PR, or a card (defaults to all the work this session did)"
disable-model-invocation: true
---

Explain the work the invocation names, or all the work this session did as one
story, so a reader who did not watch it, and may be reading in a hurry, understands
it quickly and can judge it. Read the diff, the commits, and the deploy record for
where each part runs now, in this session before drawing anything. A page drawn from
memory presents guesses as facts, and a card's note of where the work runs goes stale
once another session ships. Read the card or ticket behind the work too,
searching the tracker for it when nothing names one, since it holds what the
investigation found, such as who met a bug and how often.

Build the page in three layers, a summary, the story, and the depth folded under the
story, so a reader can stop after any of them with a true picture, and one who knows
the work can go straight to the evidence.

Open the page with a summary that fits the first screen of a phone. Say what was
wrong or missing, which users it reached and for how long, and what changed. Give
whether the change is sound as a plain verdict no wider than its evidence, as in
"Sound for rows with a date, seen working in staging only". Name the decisions it
leaves open, and name in words the work the page covers and any it leaves out. Put
nothing above the summary, because the first screen gets most of a reader's
attention.

Write the story so it stands alone for a reader who opens nothing folded. Start from
one scene a user of the product would meet, with the values they met and what each
value led to, worked out for the reader. Then follow that scene through the mechanism
in the product's words, and only then give the precise version in a sentence or two,
because a reader grasps a rule from a case faster than from its statement. Leave out
comparisons from outside the product, since a reader who knows the product rereads
them and comes away surer than the page supports. Write it the way you would explain
it aloud to that reader, since a conversational explanation is easier to follow than
a formal one.

Make the page title and every heading, fold summary, and figure title state its
finding, such as "Exports dropped every row with an empty date", and keep it no
broader than what sits under it, because a reader who scans only the headings should
still get a true story. Name what every count is of, in headings and figure labels
too, as in "exported every row in 3 of 10 test runs", since a bare count reads as a
rate or a score. Say where each fact you did not see in this session comes from, in
the sentence that states it, as in "the card records" or "worked out from the code,
not seen in a run", since a reader takes an unsourced fact as checked.

Cover each topic below, in the order the story needs. Tell in the story what the
verdict rests on. Fold the exact values, the evidence, the alternatives, the edge
cases the change handles, the stored records, and the parts map under it, closed by
default, each where a reader of the story would ask for it. Keep in the story each
answer the summary gives with the fact it rests on, such as which users a bug reached
with the count behind it. Keep there too every fact that weakens the verdict, such as
a break the work caused on its way out, and every gap, risk, and open decision, since
a reader who opens nothing must still meet all of these. Give a section only to a
topic the verdict rests on, since a section that holds only "none" reads as a form.
Cover each other topic in a sentence or two inside the section it touches, such as
"No stored data changed" beside the rollback, since a missing topic reads as one
nobody checked.

- What went wrong or was missing, in the product's words, and the mechanism in the
  code behind it.
- The real situations that set it off, or where the need arises, as concrete scenes
  with the values a user meets, and for a bug how long it was live, from the commit
  that introduced it to the release that fixed it.
- What each kind of user it reached did and saw, before and after, in the words the
  product showed them, from the investigation's record or production data. Where
  neither shows it, give your reading of the code, and list the missing record among
  the gaps, since a fix made without knowing who met the bug may not reach all of
  them.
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
where it decides something, and check that the summary, the headings, and the
decisions give it the same way, since a reader who meets two versions trusts neither.
Keep the page's text, folded parts included, under 1,200 words, or under 600 for a
single fix, and the text left showing with every fold closed under 600, because a
reader skimming a long page reads about a fifth of its words. Count both before you
show the page, since length is hard to judge while writing. Fold to meet that, never
clip sentences, since a reader without the code needs the words that join one fact to
the next. Write for a reader who knows the product but not the code. Outside the
parts map, name a file, a symbol, a commit, a card, or a run only where the reader
would go to it, with what it holds beside it. Replace other internal names with what
they do, and technical terms with what they mean, as in "safe to run twice" for
"idempotent", because a defined term still reads as jargon.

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
page. Fold with `<details>` and `<summary>`, which work without a script.

Close the page with the open decisions, each beside the evidence it rests on and the
option you recommend, since a decision put without one leaves the reader to redo
your analysis. The reply holds only the verdict on soundness in one sentence and
those decisions, since the page holds the rest.

`~/.agents/skills/deslop/SKILL.md` under Documents carries the summary, heading,
length, figure and closing rules for every other document. Change a rule the two
share in both files together.
