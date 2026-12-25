---
name: explainer
description: Explains finished work, such as a bug fix or a feature, or how a part of a system works, from its users down to its code and storage, to a reader new to it, as one rendered page. Use when the work is to explain a whole change or a whole part of a system, as in "how does billing work?" or "walk me through the import". A question about one fact, or a single point under discussion, gets a plain reply.
argument-hint: "A commit range, a PR, a card, or how a part of the system works, whole or only some layers (defaults to all the work this session did)"
---

Explain what the invocation names, or all the work this session did as one story when it
names nothing, so a reader who did not watch it, and may be reading in a hurry,
understands it quickly and can judge it or work on it. Finished work, such as a fix or a
feature, gets the page under Finished work. A question about how something works gets
the guide under How something works, and so does a session that only looked into one.
The rules under Every page hold for both.

Before drawing anything, read in this session what the page explains, because a page
drawn from memory presents guesses as facts.

## Finished work

Read the diff, the commits, and the deploy record for where each part runs now, since
a card's note of where the work runs goes stale once another session ships. Read the
card or ticket behind the work too, searching the tracker for it when nothing names
one, since it holds what the investigation found, such as who met a bug and how often.

Build the page in three parts, a summary, the story, and the depth folded under the
story, so a reader can stop after any of them with a true picture, and one who knows
the work can go straight to the evidence.

In the summary, say what was wrong or missing, which users it reached and for how long,
and what changed. Give whether the change is sound as a plain verdict no wider than its
evidence, and name in it any real use nobody has tried yet, as in "Sound for rows with a
date, seen working in staging only, and no customer has exported since". Name the
decisions it leaves open, and name in words the work the page covers and any it leaves
out.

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

Keep the page's text, folded parts included, under 1,200 words, or under 600 for a
single fix, and the text left showing with every fold closed under 600, because a reader
skimming a long page reads about a fifth of its words. Write for a reader who knows the
product but not the code, and tell the story in the product's words. Outside the parts
map, name a file, a symbol, a commit, a card, or a run only where the reader would go to
it, with what it holds beside it. Replace other internal names with what they do, and
technical terms with what they mean, as in "safe to run twice" for "idempotent", because
a defined term still reads as jargon.

Make the page's first figure the mechanism the page explains, whether that is the
failure or the need, with the scene's own values running through it. Draw before and
after on one layout with the change marked, since a reader comparing two separate
pictures has to hunt for the difference. Give each state its own column that reads
straight down, because a reader has to pick apart two states drawn over each other.
Draw the parts as layers at the coarsest level that contains the change. Label each
part with its real name, since the map is where a reader goes to find the code, and
mark the changed ones in one style that a legend explains.

## How something works

Write the guide that the engineer who knows this part best would give a colleague who
starts work on it tomorrow. From the page alone, that reader should know who uses the
thing, predict what it does in a case the page does not show, go to the right place in
the code for a change, and know what the change could break. Cover each layer below that
the thing has and this reader needs, unless the invocation asks for some of them, such
as only what a user sees or only the code and the storage, and then write those alone.

Read each layer in the code, from the screens and calls that reach the thing down to its
queries and migrations, along with its settings, its tests, and the commits, cards, and
docs that say what was decided and why. Follow every way in to its end, because two
paths that do the same job often apply different rules.

Where the guide covers the users or the domain rules, have a sub-agent read the written
page as each person who uses the thing, from setting it up to stopping, without opening
the code. Have it list each rule that leaves out what they do because of it, and each
thing they would expect, try, or look for that the page does not answer, such as what a
number counts, who is told when something fails, or a feature that similar products have.
A page written from the code leaves these out, since the code shows only what the product
does. Answer from the code each one that would change what someone does, and put the
answers in the users or the domain rules, folded where few people meet them. Keep each
to two or three sentences, even where the domain rules ask for a paragraph, since every
further sentence is one more that can be wrong.

Then, before you show the page, have another sub-agent that had no part in it check the
page's text, those answers included, against the code and name each statement the code
contradicts, with the line that shows it. Point it at what this reader acts on without
looking again, such as a statement that says every, only, never, or how many, what a
command or a check is said to do, and a list of the places a change touches. A writer
rereading a page misses errors that a fresh reader finds. Correct what it names from what
you confirm in the code, and make no new claim after that, since nobody checks one
written later. Say at the end of the summary which of these readings were made, since
nothing else on the page shows it.

In the summary, say what the thing does and for whom, the rule that decides what a user
gets, what it runs on, and in a sentence where it falls short today. Also name the
choice in that rule that a newcomer is most likely to guess wrong, and what it makes
people do, as in "The team chose to make an invite work once, so ten people need ten
invites".

After it, give each layer its own section, unfolded, in this order, since each one
explains the next. Name the layer in its heading together with the finding, so a reader
who comes back for one layer finds it. Where a layer has little to say, such as the
architecture of a script that runs alone, give it a sentence in the section beside it.
Name there too each layer the thing does not have, as in "Nothing is stored" at the end
of the architecture, since a missing layer reads as one nobody checked.

- Users. Each kind of person or program that uses it, including whoever sets it up and
  whoever it keeps out, what each comes to do, and the path each takes through the
  screens or calls to what they get. Draw that path for the scene's own user, because a
  drawing of who may do what says no more than a sentence.
- Domain rules. The things the product names and how they relate, the rule that decides
  each outcome, the states a thing passes through from its creation to its removal, and
  the cases at the edge of the rule.
- Architecture. The machines, processes, stores, and outside services it runs on, what
  passes between them, and what runs while the user waits and what runs later.
- Code. The path each kind of request takes from its entry point through each layer of
  the code, such as controller, service, and repository, to the store, with the file and
  function at every step and the check each one makes.
- Storage. The records with the fields that matter, their types, keys, and indexes, how
  one record points at another, what writes each, and what a delete or a write that
  fails halfway leaves behind.
- Working on it. What must stay true through any change, what in the code surprises a
  newcomer and why it is built that way, its settings, how to run it and which logs and
  numbers show it working in production, what the tests cover and miss and how to run
  them, and for each change most likely to come next, every place it touches.

Open each layer that has parts to relate with a figure of it, and carry one scene
through all of them with the values it has at that layer, so a reader can find a box of
one figure opened up in the next. Give a layer a second figure where one would have to
hold two paths, such as how a mark is saved and how it is checked. Beside each figure,
write only what it does not show.

In the users and the domain rules, say after each rule, limit, and default what a person
does because of it, the outcomes of the main rule included, as in "An invite lapses
after seven days, so someone back from a holiday asks for a new one". A rule told
without it reads as a detail of the code.

In the domain rules, point out each choice the product made where a newcomer would guess
otherwise, because they build on the guess until someone corrects it. Give each one a
paragraph with what they would guess, what the product does, who chose that and where it
is written, and what it makes people do, now and after a later change. Where only the
code shows it, name the places you searched for a record and found none, since a reader
who takes a choice for a bug undoes it. One could read "You might expect one invite link
to share. An invite works once, which the security review of 3 May asked for, so an
admin who adds ten people sends ten". Another could read "Removing a member leaves their
comments up. Only the code shows this, and the docs, tests, and commit messages never
say it was meant. A member who wants them gone has to delete each one before leaving".

State in the domain rules what is meant to happen, because a reader cannot judge a fault
in something they do not yet understand. Where the code breaks any of it, end that
section with one short sentence that says parts of it do not hold today and which layers
show them, since an engineer who reads only the rule builds on a check that is not
there. Show in the code what does happen, and mark each step where it breaks the rule.
Explain each fault only in the layer that causes it, and draw the other layers as they
work, because a fault told again in every layer hides how the thing works. After the
last layer, give the faults a section of their own. Put one as a decision only where its
fix is a real choice, and give each of the others a line with its fix, including any
that belongs to no layer.

Use the product's words for the users and the domain rules. From the architecture
down, use the names in the code with the path to each file, and say which name in the
code stands for which word of the product, since this reader's next step is to open
them.

Keep the text showing in each section, fold headings included, under 250 words, so that
the figure carries it, and fold under the section the exact values a reader comes back to
look up, such as every field, every setting with its default, or every route. The guide
as a whole has no limit, because a question it leaves out sends the reader back to the
code.

## Every page

Open the page with a summary that fits the first screen of a phone, and put nothing
above it, because the first screen gets most of a reader's attention.

Write what shows with every fold closed so it stands alone for a reader who opens
nothing. Start from one scene a user of the product would meet, with the values they met
and what each value led to, worked out for the reader. Then follow that scene through
the mechanism, and only then give the precise version in a sentence or two, because a
reader grasps a rule from a case faster than from its statement. Leave out comparisons
from outside the product, since a reader who knows the product rereads them and comes
away surer than the page supports. Write it the way you would explain it aloud to that
reader, since a conversational explanation is easier to follow than a formal one. After
the summary, use no name, value, or fault before the place that explains it, figures
included, since the page is read from top to bottom.

Make the page title and every heading, fold summary, and figure title state its
finding, such as "Exports dropped every row with an empty date", and keep it no
broader than what sits under it, because a reader who scans only the headings should
still get a true story. Name what every count is of, in headings and figure labels
too, as in "exported every row in 3 of 10 test runs", since a bare count reads as a
rate or a score. Say where each fact you did not see in this session comes from, in
the sentence that states it, as in "the card records" or "worked out from the code,
not seen in a run", since a reader takes an unsourced fact as checked.

State each fact once outside the summary and the closing decisions, in the section
where it decides something, and check that the summary, the headings, and the
decisions give it the same way, since a reader who meets two versions trusts neither.
Count the words against each limit above before you show the page, since length is
hard to judge while writing. Leave the words inside drawn figures out of every count,
so that no figure is cut to save words, and never move a sentence into a figure to
meet one. Fold to meet a limit, never clip sentences, since a reader without the code
needs the words that join one fact to the next.

Draw what a reader of the prose would otherwise have to hold in their head, and let
that choose the form. Draw parts that sit inside one another as nested frames, steps
in time as arrows running down the page between one lane per part, a rule as a path
that branches to each outcome, amounts as marks on one scale, and any other relation
as labeled arrows between the parts it joins. Use a table only for exact values a
reader looks up or compares across several attributes, and keep reasoning in prose.

Where the code breaks the rule a figure shows, draw the break the scene meets in the
next figure, or in a guide in the layer that causes it, because a reader shown only the
rule takes it for what happens. Tell the other breaks in prose, since a figure that
holds them all is hard to follow. For any figure other than the first on a page of
finished work or the first of a layer in a guide, the parts map included, write its
point in two sentences first, and where they or another figure already say all of it,
leave the figure out, because a picture that adds nothing still takes time to read.

Draw figures as inline SVG, so that position, nesting, arrows, and size carry the
relations, with horizontal labels of a few words that clear every line and box edge by a
letter's width, none under 12 px at phone width. A row of boxes with a sentence in each
is still prose. Put each fact on the part or the arrow it concerns, such as the check
that guards a request or the step that fails today, because a reader who has to match a
figure with another figure or with the prose is doing the joining the picture should
have done. Leave out every part the figure's title does not need, but never a hop
between two parts it shows, since an arrow that skips one tells the reader the hop does
not happen. Keep a part's name and color the same in every figure, and its place the
same in figures of one form, and give each color and mark one meaning, such as red for
where the rule breaks. Where a figure needs two kinds of arrow, such as "calls" and
"points at", draw each kind its own way, since a reader follows every arrow alike as the
next step.

Build and show the page as `~/.agents/skills/show-me/SKILL.md` says for an HTML
page. Fold with `<details>` and `<summary>`, which work without a script.

Close the page with the open decisions, each beside the evidence it rests on and the
option you recommend, since a decision put without one leaves the reader to redo
your analysis. The reply holds only one sentence, the verdict on soundness for
finished work or what the thing does for a guide, and those decisions, since the page
holds the rest.

`~/.agents/skills/deslop/SKILL.md` under Documents carries the summary, heading,
length, figure and closing rules for every other document. Change a rule the two
share in both files together.
