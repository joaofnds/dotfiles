---
name: regroup
disable-model-invocation: true
argument-hint: "What you saw go wrong (optional)"
description: Stops work that has drifted into patching and restarts it from the direction and the rules it runs under. Runs only when typed.
---

# Regroup

Take the drift as observed and find it in the work, because a session that has
drifted reads its own course as reasonable. An argument names what was seen, and
every step below still runs.

Stop working on the fix, and change nothing in the work until you have chosen a
route below. Each further patch changes the system you are trying to understand, so
the next failure tells you less than the last one did.

## Read again

Read the direction in the words it arrived in, on the card or in the typed message,
and work from that text, because what you recall of it is a summary.

Read again every rule file this work is under, as the read table in the
always-loaded instructions names them. `~/.agents/rulebook/engineering.md` is one of
them whatever the work is.

## List the patches

Read every change this session has made since the task began, in the commits it made
and in the working tree, where `git status --short` names the new files a diff
leaves out. Leave out of the list a change you cannot tell is this session's, and
name it in the reply.

List every change that exists because something failed, whether it added, removed,
or loosened something, and every change that departs from the rules you just read.
For each one, write what failed, what the change was expected to do, and what
happened instead. An attempt that did not hold disproves the idea of the cause it
rested on, so name that idea beside it.

A change comes off the list only when a confirmed cause requires it. A cause is
confirmed as the debug skill says under Confirmed means switchable, when the symptom
turns on and off through it.

Write the list on the card. Where the work has no card, put it in the reply.

## Choose the route

Take the first route that fits.

- The failure has no confirmed cause, which includes a failure that a patch made
  pass for a reason no output shows. Run the debug skill and start from its
  reproduction.
- The cause is confirmed and its fix needs a change that is on the list. Apply Find
  the box in `~/.agents/rulebook/engineering.md`, listing every path with the one
  where the problem does not exist first.
- Otherwise make the fix the confirmed cause requires, where a failure is still
  open.

When the list comes out empty and no failure is open, say in the reply what you read
and ask what was seen.

The work is not done while a change on the list is still in the tree. Take out each
one that exists because something failed, and rework each one that departs from a
rule. Edit an uncommitted change out by hand, since restoring the file from git also
discards the work beside it.
