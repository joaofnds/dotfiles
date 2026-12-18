# Boards

Track work in the project's own issue tracker when the project has one you can
organize in, so the project keeps a single record. Use a personal board in the
private repository `joaofnds/boards` for self-organized work no project tracker fits.

Open a card only for work worth one, because a card asks for someone's attention
later and makes a fresh session rebuild the context. Directed work gets one when it
spans sessions or waits on a decision or an approval. Work met along the way gets one
only when it is a line of work of its own, as `~/.agents/AGENTS.md` §Ownership
defines it. Directed work that one session finishes needs no card, since its commit
is the record. Work that an existing card describes stays on that card.

## Project trackers

Never mirror a project tracker's tickets onto a personal board, and never move personal
board cards to match another tracker's lanes, since the project's tracker owns the
project's record and a personal board keeps its own columns. Follow the project's instructions for its tracker.
Filing an issue outside `joaofnds/boards` still needs a typed direction, whatever
those instructions say, and so does any other write to the tracker they do not allow.

Work a project ticket from that ticket. Where it also needs a personal card, write
the ticket reference on the card in code formatting, such as `` `org/repo#123` ``, so
GitHub adds no cross-reference from the private repository. In a shared repository,
refer to the ticket and never to a personal card, which others cannot open.

Sort an incidental finding in such a project as `~/.agents/AGENTS.md` §Ownership
says. Ask in the reply before filing one there that is a line of work of its own, or
capture it in a personal Inbox when no one is at the keyboard to ask.

In a commit message or a pull request description, name a GitHub ticket plainly, such
as `Ref org/repo#123`, and never with a closing keyword such as `Closes` or `Fixes`
unless the project's instructions say the default branch is the release, because
GitHub closes the ticket when that text reaches the default branch, before the work
ships.

Leave a ticket assigned to someone else untouched, since the assignment is their
claim.

## Boards on GitHub

Each personal board is a GitHub project over issues in `joaofnds/boards`, and its
cards carry the label `board:<board>`. Find the board in `gh project list --owner
joaofnds --limit 100`, and ask before creating a board or picking one whose title does
not match the repository.

- A new card needs the label, `gh project item-add` into its board's project, and a
  Status. The Owner field is the assignee, set in its own `gh project item-edit`
  call, since one call sets one field. An open issue with no project and a `board:`
  label goes into the project its label names, and `gh search issues --repo
  joaofnds/boards --no-project --state open` lists them.
- A dependency is a blocked-by relation, set with `gh issue edit <n> --repo
  joaofnds/boards --add-blocked-by <m>`, and a child card is created with `--parent
  <n>` on `gh issue create --repo joaofnds/boards`.
- An issue body edit replaces the whole body, so check a task-list box by piping the
  current body, with only that box changed, into `gh issue edit <n> --repo
  joaofnds/boards --body-file -`.
- Write a number a card takes from the repository with the command that produced it
  and the date you ran it, so a later reader re-runs the command instead of guessing
  whether the number drifted.
- Put notes, evidence and the final summary in comments, with the output that shows a
  result pasted in, and never keep evidence in a separate file the card links, since
  a comment keeps it on the card beside its replies.
  Leave secrets, credentials and customer data out, since a comment leaves the
  machine.
- The project's README is the priority doc, read with `gh project view <number>
  --owner joaofnds --format json --jq .readme`. Leave GitHub milestones unset, since
  every board in the repository shares them.
- Keep a supporting document on the wiki. Clone `git@github.com:joaofnds/boards.wiki.git`
  into a temporary directory, save the page as `<board>-<name>` in the `<board>`
  folder, list it on the `<board>-index` page, link a new index from `Home` and
  `_Sidebar`, commit and push, link the page from the issue, and remove the clone. Put a document in the
  repository's tracked documentation only on an explicit direction, where that
  repository already has a documentation convention. Where you judge it belongs
  there, record that recommendation on the issue and in the reply.
- An old card ID became the issue whose body has the line ``Migrated from <board>
  `<ID>` ``, found with `gh search issues --repo joaofnds/boards '"<ID>" in:body'`.
  Where two boards issued the same ID, take the one naming the board of the project
  that cites it. A card that never migrated stays read-only under
  `~/code/backlog/boards/<name>/`, found by its `id: <ID>` line, and the
  [historical CLI checks](references/backlog-cli-facts.md) explain its file names.
  New evidence for migrated work goes on its issue.
- Archive a card by closing it as not planned, with the reason in a comment.

## Columns

A card sits in Inbox, To Do, Doing, Blocked, Ship or Done. Inbox holds captures
awaiting admission. To Do holds accepted work nobody has claimed. Doing holds work a
session has claimed, whatever step it is on, and its notes say which. Blocked holds
accepted work whose next step waits on something the session cannot do, such as a
decision, an unfinished dependency or an outside event. Ship holds finished work that
still needs a step to reach its users, such as a release or a deploy. Done means
released to them and verified there, and the issue closes as completed when it gets
there. Where the project's release route needs nothing past the commit, finished work
goes straight to Done. A card created for directed independent work starts in the
column its work enters.

Move a card to Doing and set yourself as its Owner when you pick it up, and move it on
when you finish, in the same turn as the work. Move it to Blocked when its next step
waits on something you cannot do, with a comment naming what it waits on and the
check that shows the wait is over, and back to To Do once that check passes, so the
board shows every stalled card without opening one. Before ending a turn that changed a
card, put what changed on it, so the next session resumes from the card alone. Leave a
card in Doing under another session's name to that session.

## Project direction

Read the project's README before selecting, proposing or resuming work. It states the
current goal and the agreed sequence of milestones and cards. Keep progress, evidence
and history on cards and never in the README, since a narrative there grows every
session and hides the plan. When a card completes, mark it Done in the sequence and
point Next action at the next agreed card. Rewrite the lines that changed so each
reads as current, and preserve concurrent edits. Write each paragraph and list item
on one line, since the project's side panel renders every newline as a line break.
When a blocker changes what comes next,
name the blocked card and the decision it needs under Next action and leave the
sequence as it is. A milestone completes when its outcome is observed.

Change the goal, a milestone or the sequence only after a typed approval of that
specific change, and quote the approval on the card that proposed it. Put a proposal
on a card with its evidence, its benefit, and what it delays. During planning or
execution, initialize a missing README from
[the template](references/priority-template.md) and mark its gaps unresolved, since
missing direction never licenses an inferred pick. A read-only or record-only phase
reports a missing or stale README and leaves it for the next planning or execution
phase.

Resume your active card before starting another. A named-card direction changes
only that pick. Take new work from the sequence in
the current milestone once its dependencies are Done, and skip a blocked card only on
a typed approval of that skip, which a direction to work unattended does not give. A
due date records a deadline and never overrides milestone order.

## Capture and admission

Fix in the session what `~/.agents/rulebook/ownership.md` makes the task's own work,
since that work is inside the active card's authorization and never becomes a card.
Capture only what that file leaves to capture.

Search for the same outcome before capturing, and add new evidence to the card that
already holds it. Capture a new need in Inbox with what a later reader needs to judge
it without this session: what was seen and where, what it could cost, and what is
still uncertain. Name a preference or a finding with no concrete cost once in the
reply and never capture it, since a card for it costs a later reader more than the
finding is worth. Leave priority, criteria and plan unset until a screening gives
them evidence, and create the card unassigned. Keep its proposed scope on it until a
decision accepts it.

Pending admissions do not block already accepted work. Urgency calls for prompt
screening, never self-admission. A card enters To Do only
after a typed decision accepts its outcome and scope,
recorded on the card before the move. One decision may cover a named batch, or a
recorded policy that delegates admission. Adding a requirement to an accepted card, by
a merge, a split or a follow-up, needs the same decision, and evidence that changes no
requirement does not. Archive a rejected card with the reason and a duplicate with a
pointer to the survivor, never as Done. When a session fixes a captured card's work,
put the card's evidence and the fix's commit on the active card and archive the
captured one with a pointer.

Defer an Inbox capture with the `deferred` label and a comment holding the reason and
`Next check: YYYY-MM-DD`. For a wait on an event, also record the event and how to
tell it happened, and keep the date, so a missed event cannot park it forever. Reaching the date
reopens the question, never the work. Accepted work that has to wait goes to Blocked
instead.

An investigation card is accepted to answer a question within a budget and a
stopping condition, and its answer with the evidence is its completion. An
inconclusive one stays open with the missing evidence and the next action. Sort a
fix it finds beyond that like a defect met along the way, so only one that is a
line of work of its own goes to Inbox.

## Acceptance criteria

Write each criterion as behavior observed when the work is done, checkable under every
approach the card leaves open, because a criterion that names an approach fails the
card the day another is chosen. When a direction names an approach, write the behavior
it produces and quote the direction beside it.

End each criterion with its source in parentheses: the quoted direction, a
measurement, a failing test, or the project's check. A criterion nothing outside the
session asked for is the session's own claim. Test it where an experiment can settle
it, ask where none can, and never write it as a criterion, because later sessions
design inside a criterion instead of testing it.

## The guard

Refuse these before issuing the command, since GitHub allows them:

- A move to Done while a criterion or definition-of-done item is unchecked, unless the
  card carries `partial` or `abandoned`, which go on only when a direction stopped the
  work there.
- A move into Doing or Ship while a dependency is neither Done nor in Ship, or into
  Done while a dependency is not Done.
- A link to a missing file or wiki page.
- A move to Done without a comment naming where the change reached its users and how
  that was verified, unless the card releases nothing, as an investigation does, or
  carries `partial` or `abandoned`.

Report a refused operation with what unblocks it, since these are not blockers to
route around.

## The card is the record

A feature too big for one session becomes a parent card with a child per session, each
with its own criteria, created in To Do with their dependencies in order. A step that
needs no context of its own stays a checkbox on the card. The final summary says what
landed and what is next. A leftover blocking item becomes a card without asking, a decision becomes
one once it is accepted, and a note stays a comment.
