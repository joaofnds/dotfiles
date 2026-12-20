---
name: explainer
description: Explains a finished change, a bug fix or a feature, to a reader who did not watch the work, as one rendered page. Runs only when typed. A single point under discussion goes to show-me.
argument-hint: "The change to explain, such as a commit range, a PR, or a card (defaults to the change this session made)"
disable-model-invocation: true
---

Explain the change the invocation names, or the one this session made, so a reader
who did not watch the work can judge it. Read the diff, the commits, and the card or
ticket behind them in this session before drawing anything, because a page drawn
from memory of the work presents guesses as facts.

Give each item below its own section of one page, in this order. Where an item has
nothing to show, say so in one line, since a missing section reads as one nobody
checked.

1. Say what went wrong, or what was missing, in the product's own words, then show
   in the code why it happened or could not be done, drawn so the mechanism is
   visible.
2. Show the real situations that set it off, or where the need arises, each as a
   concrete scene with the values a user would meet. For a bug, add how long it was
   live, from the commit that introduced it to the release that fixed it.
3. Show, for each kind of user it reached, what they did and what they saw, before
   and after the change side by side.
4. List each case at the boundary of the rule and how the change treats it,
   including the ones it leaves open.
5. Say which stored records the change touches, whether written wrong while a bug
   was live, migrated, or backfilled, and what was done with each, with the reason.
6. Show what changed and why this shape won, with each alternative that was weighed
   and what ruled it out, so no reader proposes it again.
7. Draw a call graph of the parts the change touches, with their real names, paths,
   and layers, and say what each part is responsible for.
8. Show what was observed to work, such as a test, a run, a deploy, or a production
   query, and name what is still unobserved.
9. Judge whether the change removes a bug's cause or patches a symptom, or for a
   feature whether it meets the need without a workaround, and which class of future
   bug it rules out. Then list the gaps that remain, each with its evidence.
10. Say where it runs now, whether it can be rolled back, and what a rollback would
    not undo, such as a migration.

On the page, label who a bug reached as inference unless data shows it.

Take each visual's form from the list in `~/.agents/skills/show-me/SKILL.md`, and
build and show the page as that file says for an HTML page.

The page holds the detail, so the reply holds only the verdict on soundness in one
sentence and the decisions the page leaves open.
