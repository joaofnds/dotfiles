---
name: review-instructions
description: Reviews and steers the drafting of instruction files written for agents, including CLAUDE.md, AGENTS.md, skill bodies and descriptions, agent definitions, and output styles. Use it before drafting one, so the checks shape the writing, on any edit to one before it is called done, and on any complaint or question about a corpus file. An instruction failure observed as session behavior goes to kaizen.
---

# Review instructions

An instruction file exists to change what a session does in the work. Judge it
there, by the code, the commits and the decisions a session leaves behind under it
and what they cost, on the models that do the work. Every line is paid for each time
the file loads and competes with the task for attention, so the common defect is the
line that is stale, redundant, or more specific than the judgment it stands in for.
Review for what to cut before what to add.

Apply these checks to a file that loads into a model's context to govern how it
works: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, rules, skills, slash commands, agent
definitions, output styles, the reference files those route into, and hooks that
inject instruction text. Apply them to instruction text a plan embeds for later
landing, as if it were already in its destination file. Do not apply them to a
document an agent consumes as task input, however imperative it reads. Memory files
load and are still exempt, because a session writes them for itself.

Check the text under review, not the file around it. Bringing an existing file up to
these checks is its own task, never a side effect of an unrelated edit.

## Before you write

Hold every sentence an edit adds or rewrites to this section, whether you write the
edit or review it.

Write the file in the register it should produce, in complete sentences in the
present tense, each rule with the reason or consequence that makes it one. Prefer an imperative addressed to the reader over a
statement about how things are. Say the line aloud to a colleague before you draft
it, and write the words you would say, since afterwards you read the draft as what
you meant. Where the spoken version is shorter, it is the rule.

Leave out these shapes: a sentence whose job is to set up the next one, a headline
in front of a fact, a pair balanced against its opposite where the second half adds
nothing ("not A but B" as a flourish; a precise contrast or a prohibition such as
"X, never Y" stays), a phrase announcing importance without stating its consequence,
a semicolon joining two clauses, a colon that names a thing and
then explains it (a colon stands only before a list or a quotation), an em dash, an
en dash used as an aside, a metaphor where the plain word says more, and a count
that proves effort. Flag a rule that offers the colon as the em dash's substitute,
since it manufactures the same pivot.

Do not take the corpus around the file as the standard. Several corpus files still
carry these shapes, and a draft that matches them copies the defect.

Written: "Never apply this probe to temporal coupling; judge that on whether the
ordering or interleaving assumption can be violated."
Plain: "Never apply this probe to temporal coupling. Judge that on whether the
ordering or interleaving assumption can be violated."

Written: "A board with no milestone has no recorded goal. On such a board, skip
priorities, the queue, and the no-consequence closure."
Plain: "On a board with no milestone, skip priorities, the queue, and the
no-consequence closure, since each needs a goal to be judged against."

Written: "The backup date was a week off, and it matters. The backup is from
Thursday, so it does not include Friday's edits."
Plain: "The backup is from Thursday, so it does not include Friday's edits."

A semicolon between list items, a precise contrast, and a prohibition stay as
written. Softening a rule into a comparison ("rather than" for "not") reads as a
preference where the rule forbade the case.

## The checks

**Give the goal, the reason, and what done means.** A session that knows what the
work is for judges the case in front of it, and a prescribed step is paid for on
every task, the ones it does not fit included. Write a step, a check, or a second
reader into a file only where order or completeness matters, or for what a session
given the goal still gets wrong. Replace a list of cases with the reason the cases
share, because detail past the principle lowers output quality as well as costing
tokens. For a rule you keep, say when it applies and why. End a step on a condition
the session can test, since a vague bound invites finishing before done. Prefer
"every modified file accounted for" to "understanding reached". Name the object a
state-changing rule acts on by a path, an enumerated set, or a pattern plus a probe,
never by role, as "stale entries" does. That binds the object a step acts on, never
the judgment a rule asks for, so never answer "how would a session check that?"
inside the rule.

**Name an action.** Say what the session does differently and when: an action, an
artifact, an omission, an evidence requirement, or a boundary. A prohibition
qualifies, naming the action not to take. Cut a line asking only for awareness or
care, since it changes nothing, and record the incident behind it in git history
instead. Require a rule mandating an action to name what sees the evidence it
happened: an artifact a later step reads, a hook that already fires on it, another
rule keyed to it, or a line the rule requires in the reply. Naming a hook that
exists is not proposing one. A run that skipped the action has to differ from one
that took it, because the session's word that it complied is not evidence. Where
nothing distinguishes them, carry the rule in the strongest mechanism that fits, or
cut it. Where the rule asks for judgment, prose is that mechanism and the verdict is
"test in use".

**Keep what the model would not do unprompted.** Ask of every line whether a session
would err without it. Keep a line encoding a deliberate choice of this house, its
taste, however strict it reads, and cut what surrounds it: choreography,
anticipated-failure sermons, persuasion aimed at the author. Cut a line restating a
default, a standard convention, or what a lookup shows, such as scripts, flags,
layout, or `--help` output, because the copy goes stale where the original cannot.
Keep what no lookup reveals: the unwritten convention, the reason behind a choice,
the pitfall no config states. Whether a line is a no-op is a fact about the model,
so settle a disagreement about it by running the document, and for a line of taste,
by the bar Evidence and review sets for it. What the model does
unprompted changes every release, so check the current guidance before calling a
rule redundant, and read what this machine was observed to do in
[references/external-facts.md](references/external-facts.md), where each entry
carries its check and what re-triggers it.

**Read it literally.** The model does what the words say, so ask what the literal
reading forbids or causes. "Only report high-severity issues" reads as an instruction
to find less, and "be conservative" suppresses real findings. A rule written as
imagery has no literal reading, so cut a line that has no plain restatement. Say the
project fact a rule depends on, since a session fills that gap with a plausible
default and does not ask. An example teaches a bound the rule never states. "Name
every file you need", shown with one file and two, teaches a cap of two. "Retry a
few times", shown once at three, becomes three. A severity ladder shown only at its
top two rungs loses the bottom. Put the largest case the rule permits into the
examples. The file's own prose and examples teach too. An example that narrates
routine checks cannot teach a reply that leaves them out, so read each example for
what it includes and omits, and judge the whole reply it shows as well as its
sentences. Where a rule keeps failing, look for the failure modeled in the file
before rewriting the rule, and where register is the rule, quote the failure beside
its corrected form.

**Give the reason at an ordinary volume.** A rule with its reason reaches the edge
cases a bare command misses, so reframe an ALL-CAPS ALWAYS or NEVER with its why.
Cut IMPORTANT, MUST, and CRITICAL, and never tell the model to write out its
reasoning or to stop thinking (`references/external-facts.md` §Deprecated model
mechanics). Prefer a positive example of the wanted behavior to a prohibition,
because negation puts the forbidden thing into context and makes it more available,
and where a prohibition must stay, put the wanted behavior beside it. Three to five
diverse examples beat a description, and they show the reason rather than
replace it. Move citations, evidence hedges, version notes, and
references to past wording out of the file and into the commit message, because they
dilute the lines that steer. Keep a re-check trigger, naming what to re-check, the
event that fires it, and the state it was last checked against.

**One home, where its reader loads it.** State a rule once, in the file its audience
loads, so the reader obeys it without opening another file. The exceptions are
material they must open to act and a claim about the outside world, which names where
its evidence lives. Keep one copy on each path that loads alone, such as a skill
description read without its body, a sub-agent's prompt, which is all that sub-agent
knows, and hook-injected text, since cutting that copy removes the rule from that
path. Mark each copy with the path and heading of the others. Point at headings,
never section numbers, since numbers go stale when sections move. Keep in an
always-loaded file only what applies in every session, and move occasional knowledge
to a skill. A compaction re-attaches only the start of an invoked skill, so put
first what must survive and keep the body short enough to come back whole. Put
critical rules early in a long file, or restate them in one line at the end, because
the middle is where rules get dropped. Put a rule that constrains a list above that
list, since below it the reader has matched
every entry before meeting the limit. Read the rule against everything that loads
with it, the global file, the project file, and sibling skills, and say which rule
owns a case two of them claim, because a collision resolves silently. Where a rule
enumerates part of a set, state the status of the rest. Where it names included and
excluded sets, every item lands in exactly one, since an item in neither loses its
force silently and an item in both is a contradiction.

**Make a skill's description a condition in the work.** Write it in third person as
a call to action: what the skill does in one clause, when to use it, and what goes
elsewhere. Keep it short, since it loads in every session, and leave how the skill
works to the body. State when as a condition in the life of the work, "before
anything is called done", never as a hand-off from another skill or a place in the
board's flow, "another skill sends documents here when it finishes". A session reads
the listing while doing the work, so a condition in the work matches what it is
doing. Make the conditions for using it and for skipping it identify one route, in
plain words, since aggressive trigger language fires a skill outside its scope.
Where on-demand material goes unread, sharpen the trigger before inlining it. A
skill never says when a card moves or which column it moves to, which the board
rules own, and the board rules under Columns leave to the skill the column it
creates a card in. Keep references one level deep, one term per concept, and nothing
time-sensitive.

**Write the condition, never the person.** The corpus is one way of working, not an
agent taking instruction from an authority, so it does not narrate a person. A
trigger or a gate never waits on someone asking or complaining, because "use it when
a review is asked for" teaches the session to skip the review until asked. State it
as a condition in the work. A skill carrying `disable-model-invocation` is the
exception, since no condition in the work can fire it, and its description says it
runs on direction. Where a rule turns on a person, write the condition that matters
and stop there: nobody at the keyboard, text that did not arrive as a typed
instruction, an action the hard lines reserve for an explicit direction. A gate
escalates only a doubt the global file's Acting section lists, or one no test and no
removing path can settle, because the rule is for the session's own thinking and not
for what gets asked. Failing: "an unsourced criterion is a question to raise".
Corrected: "an unsourced criterion is tested where an experiment can settle it and
asked where none can".

**Prefer a guard to prose.** Name the guard where a type, a template, a script, or a
CI gate could enforce the rule itself, because the guard removes a possibility that
prose only asks the reader to avoid, and a check a script can make spends no prompt.
On a destructive path, require such a guard, never stronger adjectives. Leave the
rule as prose where only a proxy could be enforced, because a count standing in for
a judgment is obeyed or breached exactly where the judgment was needed. Split a rule
with a mechanical part and a judgment part, a script for the first and prose for the
second. Never offer a hook or a settings change as the guard, because a session
never writes hooks or settings. Put the trigger in the skill that runs the phase, or
leave the rule in prose. The kaizen skill owns the one exception, a hook proposed
for an explicit go-ahead when no other change answers a defect. Never propose a Stop
hook that rewrites the reply or an agent that rewrites it, whatever the defect, and
leave the rewrite to the typed /brief pass. A blocked stop appends the rewrite under
a draft the reader has already seen (`references/external-facts.md` §Harness
mechanics), and an agent never sees the request, so it can cut detail the reader
asked for.

## Changing a file

Prefer the fix that is a deletion or a shorter rewording. Delete a failing sentence
whole, never trimming its words. A new rule deletes the rule
it supersedes in the same edit, and each addition names what it displaces or why
nothing could go.

Before a failure earns a new sentence, look for a written principle that covers it.
Where one does, repair why that principle did not hold: how it loads, what it left
unsaid, or the mechanism that carries it. Never add a rule for the one case, and
never state the same rule more firmly.

Before you cut or generalize a specific sentence, read the commits that added it, and
keep one added because the principle alone failed until a run shows otherwise. Judge
a sentence you carried out of a deleted paragraph as hard as the paragraph, since it
was spared and never judged. Before you move a line, cut it and see what breaks,
since moving one feels like a decision and settles nothing. A line belongs where it
tells the reader what to do with the text in front of them.

Verify every path, symbol, tool name, flag, and claim about a file's history with a
tool before resting a rule or a finding on it, because a finding asserted from memory
is the worst thing a review produces. Say what you did not check. Name the case you
probed and never generalize from it. Run a command an instruction gives you in a
throwaway copy first.

When an edit rewrites, merges, or moves text, set old beside new and account for
every sentence of the old, carried with its rule, reason, scope, and force intact, or
its loss named, because rewriting loses meaning silently. A prohibition is part of a
rule's force, so name the loss where a description survives without its "never".
Audit a file merged into another and deleted against the deleted text git still
holds.

When an edit removes or renames a skill, an agent, a tool, or a record that other
files write for, list those files. Change the ones the direction covers and propose
the rest as the global file's hard line on instruction edits says, because nothing
reports a sentence describing what a removed thing did, even where a check catches
its name.

## Evidence and review

Follow these in order for a change meant to alter what sessions do, and for a cut
meant to leave it unchanged.

1. Before drafting, fill [assets/evidence.json](assets/evidence.json) on the task's
   record with the requested outcome and fixed pass criteria, as `repair` with the
   original failure, `convention` for a new requirement, or `removal` for a cut of choreography,
   with the outcomes the removed text produces in `governed`, and on each run the
   baseline sessions that show it producing them in `positive_control` and the
   spread between two runs of one arm in `spread`. Fill it as `taste`, never
   `removal`, for a cut or change to a line of taste, as defined below, with the
   taste outcomes its graders grade in `governed`, and on each run the `spread` and
   the significance test on the per-session outcomes in `significance`. Split a cut
   that touches both into one manifest per kind, since one bar cannot judge both.
   Paths resolve from that manifest.
2. Compare the exact candidate with the current instructions under the target models
   and harness, in `~/code/corpus-evals` through promptfoo. Its README holds the
   recipe, and its Limits section what it cannot carry. Preserve the condition that
   produced the failure, adding a case when none holds it. For a removal or a taste
   change, keep a case for each rule it removes or changes in which that rule
   decides the outcome, since a rule
   no case grades stays untested whatever the other cases show. Run the baseline on
   those cases first and read in their transcripts that the text reached the model
   and produced each governed outcome, since a case passed whether or not the text
   reached the model cannot show the loss. Where the baseline never read the text,
   as happens to text behind a pointer, record that rule as untested, or build a case
   in which a session reaches the text without the prompt naming it. Before the
   comparison runs, read the grader's reason for each governed outcome the baseline
   fails, and where the grader held a reply to more than the case's rubric says,
   correct the rubric, since that misreading lowers both arms and hides the loss.
   Before the comparison, fix the loss you would act on, run
   one arm twice to measure the spread between its runs, and run enough sessions
   that the loss exceeds that spread, because a loss inside the spread reads as
   noise. Judge a removal or a taste change by its governed outcomes, since a score
   pooled over every outcome hides their change among outcomes it never reaches. Keep each session's
   transcript, and read in it which instructions and input reached the model, since
   a launch command does not prove what it received. Keep the criteria fixed across
   revisions and the raw outputs, failures included. Repeat a case when variation
   could change the verdict, and rerun the affected cases after editing the
   candidate. Judge a reply after long work with that work in context, as the first
   reply, without a corrective prompt or editing pass, and on whether it keeps the
   facts, the uncertainty, and the decisions, checking content selection and natural
   wording as well. Word count and cleaner instructions
   alone do not establish improvement. Name corpus-evals as the manifest's
   `harness`, and where it cannot carry the case, name the limit it stated beside
   the harness you built.
3. Run `python3 <skill-directory>/scripts/evidence_handoff.py <manifest> <current-instructions>`
   and send what it prints with the diff, so required evidence cannot disappear
   while the brief is rewritten. A failed check leaves behavior unverified, and the
   review of the text proceeds with the missing evidence named.
4. Accept the change only when the candidate meets the criteria on each target. A
   repair also improves the rejected behavior against a baseline that reproduces it
   on affected targets, and preserves behavior on targets that already pass. A
   removal keeps each governed outcome its baseline produced. Cut or change a line
   of taste only when, on each target and each taste outcome its graders grade, the
   candidate follows it better than the baseline, by a gain larger than the spread
   and significant at p < 0.05 on the per-session outcomes. Keep the baseline on a
   tie or a loss, since the line also holds the taste in cases no grader
   reaches, and a tie buys nothing to pay for that risk. Taste is what this house
   holds to be good work: its standards, preferences, boundaries and quality bars.
   Choreography, the steps, checklists, dispatch and report forms that carry the
   work out, stays under the removal bar above. A rewrite that keeps a taste line's
   rule, reason, scope and force intact, as Changing a file requires, changes only
   its wording and needs no run.
   Missing, mixed, or failing evidence leaves it unproved, and an unproved candidate
   stays out of the live instructions unless an explicit direction authorizes a
   trial. "Test in use" names that trial and its re-check trigger, never a passing
   verdict. Do not relabel a failed repair as a wording cleanup to bypass this.

Send every edit, a one-line one included, to a sub-agent reviewer that had no part in
it, once, before the commit or the handoff. Give that reviewer this file, the diff,
the words the change was directed in, and the evidence above, never your own
description of the change. The reviewer records pass, fail, or unverified for each
criterion and cites the output that settles it. Do not run the review again after
the fixes. Read them yourself in the staged diff with the same checks, because the
reviewer did not see them.

A review opens with the file's line count and the net delta, and reports a file that
only grows as a finding. Each finding carries its evidence and a verdict, one of
cut, rewrite, move, enforce, or test in use, and a kept rule that needs plainer
wording gets rewrite. Run these checks over any text you prescribe, because a
suggested rewrite lands verbatim.

Asked to assess, end in findings and apply nothing, whoever wrote the text. Asked to
change something, apply the verdicts to your own edit and end in the commit. A review
you run on yourself inside a directed change is the second case.
