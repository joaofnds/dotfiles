# Boards

Track work in the project's own issue tracker whenever the project has one you can
organize in, because keeping work in one place leaves the project's tracker as the
single record. Use a personal board in the private repository `joaofnds/boards` for
self-organized work where no project tracker fits.

## Project trackers

Never mirror a project tracker's tickets onto a personal board one for one, and never
move personal board cards to match another tracker's lanes, since the project tracker
owns the project's record and a personal board keeps its own columns. Follow the
project's own instructions for its tracker, lanes, and non-hard-line updates such as
assigning a ticket, moving a lane, or closing it. Filing issues outside
`joaofnds/boards` still requires a typed direction, whatever a project's instructions
say. Ask for a typed direction before any other write to a project's tracker that the
project's instructions do not explicitly allow.

When work comes from a project ticket, work it from that ticket. This section, not
Columns, decides whether that work gets a personal board card. Give it one only when
the work spans sessions, needs a breakdown, or needs a private note, and write the
ticket reference on that card in code formatting (such as `` `org/repo#123` ``) so
GitHub adds no cross-reference from the private repository. Otherwise let the ticket
carry the claim and its pull request carry the record. When a project has its own
tracker and you meet an incidental finding or ticketless work that cannot be filed
without a typed direction, report it in the reply and ask before filing it, or capture
it in a personal board's Inbox only when tracking it personally across sessions.

In a shared repository, refer to a ticket by the project's own reference and never by
a personal board card, which others cannot open.

In a commit message or a pull request description, name a GitHub ticket plainly (such
as `Ref org/repo#123`) and never with a closing keyword such as `Closes` or `Fixes`
unless the project's instructions say the default branch is the release, because
GitHub closes the ticket when that text reaches the default branch, before the work
ships.

Leave any ticket assigned to someone else untouched, since that assignment is their
claim.

## Boards on GitHub

Personal boards live as issues in the private repository `joaofnds/boards`, one GitHub
project per board. Work them with `gh`. Project direction through The card is the
record below govern personal boards. Find an existing board's name (`<board>`) and
project number (`<number>`) from the project titles and numbers listed by `gh project
list --owner joaofnds --limit 100`. When no board title matches the repository or when
a project needs a new personal board and its name has not been supplied, ask rather
than guess before creating or picking one.

- A card is an issue, and its ID is the issue number. Read it with `gh issue view <n>
  --repo joaofnds/boards`, then read its comments with the same command and
  `--comments`, which prints only the comments when its output is piped.
- Find the issue an old card ID became with `gh search issues --repo joaofnds/boards
  '"<ID>" in:body' --limit 100`, and take the result whose body has the line
  ``Migrated from <board> `<ID>` ``. Several boards issued `TASK-` IDs, so where two
  results have that line, take the one naming the board of the project that cites the
  ID. Where no result has it, look in the read-only archive.
- List a column's cards with `gh project item-list <number> --owner joaofnds --query
  'status:"<column>" is:open' --limit 1000`.
- Create a card with `gh issue create --repo joaofnds/boards --label board:<board>`,
  add it to the board's project with `gh project item-add <number> --owner joaofnds
  --url <issue url>`, and set its column. `gh search issues --repo joaofnds/boards
  --no-project --state open --limit 1000` lists open issues without a project. Add those with a
  `board:` label to the project it names. Triage lists the rest as Untriaged.
- Set the column with `gh project item-edit <number> --owner joaofnds --url <issue
  url> --field Status --value <column>`. The assignee is the project's Owner field,
  set in a second call with `--field Owner --text <owner>`, since one call sets one
  field.
- Ship holds finished work until it
  reaches its users, and Done means released to them and verified there. Close the
  issue as completed when it moves to Done. An issue the guard exempts from the
  release comment moves from Review to Done, since it releases nothing.
- A dependency is a blocked-by relation, set with `gh issue edit <n> --repo
  joaofnds/boards --add-blocked-by <m>` and listed with `gh issue view <n> --repo
  joaofnds/boards --json blockedBy`. Create a child with `--parent <n>` on `gh issue
  create`.
- Acceptance criteria and definition-of-done items are task lists in the issue body.
  Check one by piping the body as it stands, with only that box changed, into `gh
  issue edit <n> --repo joaofnds/boards --body-file -`, since the edit replaces the
  whole body.
- Notes, the final summary, evidence, and anything else these rules put on a card go
  in comments, with `gh issue comment`. Paste the output that shows a result into the
  comment, and attach a screenshot or a video with `--attach`. Never keep evidence in a
  separate file the card links, since a comment keeps it on the card with its replies.
  Leave secrets, credentials, and customer data out of a comment, since it leaves the
  machine.
- The priority doc is the project's README, and it names the milestone's cards by
  issue number. Read it with `gh project view <number> --owner joaofnds --format json
  --jq .readme` and change it with `gh project edit <number> --owner joaofnds --readme
  <text>`. Leave GitHub milestones unset, since every board in the repository shares
  them.
- Clone `git@github.com:joaofnds/boards.wiki.git` into a temporary directory. In
  the `<board>` folder, save each document as a Markdown page named
  `<board>-<name>` and list it on the reserved `<board>-index` page. Link new
  board indexes from the wiki's `Home` and `_Sidebar` pages. Commit and push,
  then link the page from the issue using `<board>-<name>` in the wiki URL.
  Remove the clone.
- Archive a card by closing the issue as not planned, with the reason in a comment.

## Project direction

Read the project's README alongside the card before selecting, proposing, resuming,
or working on a card.
It states the current goal and the agreed milestone and card sequence as they stand
now. Progress notes, evidence, review findings, and history go on the card and never
into the priority doc, because a narrative copied there lengthens the doc every
session and hides the current plan.

When a card completes, mark it Done with its date in the card sequence and point Next
action at the next already-agreed card. When a blocker changes what comes next, leave
the sequence as it is and name under Next action the blocked card, the decision it
needs, and the card that holds its evidence. In either case rewrite the lines that
changed so each reads as current, and preserve concurrent edits. These updates do not
authorize adding, skipping, or reordering work. Milestone completion requires
observing its outcome.

Changes to the North Star, current focus, milestone commitments, or card sequence
require the user's explicit approval of the specific change before editing the plan.
Keep proposals outside the priority doc, on the card or a separate planning document,
with evidence, expected benefit, and what they delay or displace. After approval, add
one entry under Planning authority with the approval's date, its quoted words or link,
what it changed, and the work it displaced. A progress update adds no entry there. A
named-card direction changes only that pick. If the sequence is exhausted, propose the
next step.

During authorized planning or execution, initialize a missing README from
[the template](references/priority-template.md). Recover accepted decisions and mark
gaps or conflicts unresolved. Missing direction prevents an inferred pick. An explicitly
directed accepted card can still proceed. A read-only or record-only phase reports a
missing or stale README and leaves it for the next planning or execution phase.

## Selecting work

Resume the active planned card before starting another. Report other cards in Build
or Review and their owners without taking over their work. Select new work from the
agreed sequence in the priority doc, within its current milestone, and check
admission, dependencies, resources, ownership, and `deferred` before starting. Skip a
blocked next card only with the user's explicit approval of that bypass, which a
general delegation to plan or work unattended does not supply. Due dates record real
deadlines and never substitute for milestone order. Check that the direction recorded
on the card authorizes each move and any change to accepted scope.

## Columns

A card sits in Inbox, To Do, Shape, Build, Review, Ship, or Done. Inbox holds observations
awaiting admission. To Do holds accepted actionable work. The other columns name
the work the card is waiting for. A task takes only the steps that benefit it, and
every change takes review. Review holds only a review in flight.

Directed work that an existing card describes stays on that card. Create a card for
directed independent work in the column it enters. Keep implementation steps on the
card as checkboxes. A skill's creation rule applies only within already authorized
work. Incidental findings, including those from debug, review, and kaizen, follow
Capture and admission.

## Capture and admission

Fix in the session what `~/.agents/rulebook/ownership.md` makes the active task's
own work, since that work stays within the active card's authorization and never
becomes a card. Capture only what that file leaves to capture. When an iteration's
stage left such work behind, move the card back to that stage's column, a backward
move the guard exempts, and step it again. An Inbox card whose work a session then
fixes is absorbed. Append its evidence and the fix's commit to the active card and
archive it with a pointer, never marking it Done.

Search for the same outcome before creating a card. Append new evidence to its
existing card. Capture a separate incidental need in Inbox with the symptom or
outcome, source card or direction, observed evidence, possible consequence, and
what remains uncertain. A preference for cleaner code without a concrete cost
stays a note. Leave priority, milestone, acceptance criteria, and implementation
plan unset until screening gives them evidence. Create captures unassigned and
without default definition-of-done items.

An Inbox card enters To Do only after a typed user decision accepts its proposed
outcome and scope. Record that direction on the card before moving it. Admission
may cover a named batch or a recorded policy explicitly delegating those decisions.
Pending admissions do not block already accepted work. Urgency calls for prompt
screening, not self-admission.

Adding requirements to an accepted card through a merge, split, or follow-up needs the
same admission decision, and attaching evidence that changes no requirement does not.
Preserve the proposed scope on the Inbox card until accepted. Archive an absorbed
duplicate only after its evidence and accepted requirements reach the survivor, with a
pointer to it. Archive a rejected card with a reason, never marking it Done as if
delivered.

Defer a card with the `deferred` label and a `Reconsideration` section in its notes
holding the reason and `Next check: YYYY-MM-DD`. For an event-based wait, also record
the event and a check that detects it, and keep the date so a missed event cannot park
the card forever. Record a delivery deadline in the issue's Card fields. Deferred work is excluded
from execution in every column. Triage checks these waits on each intake pass.
Reaching the next check starts reconsideration, not execution. Keep a deferred capture
in Inbox. Reactivating previously accepted work follows its recorded authorization and
still requires a fresh readiness check.

An accepted investigation enters Shape with a question, a budget, a stopping
condition, and one of the labels `investigate:debug` or `investigate:verify`, which
names its investigation skill. The card authorizes answering the question.
When answered, move it through Review to Done with the evidence. An inconclusive result
stays open with the missing evidence and next action, or is deferred. Proposed fixes
beyond the accepted scope enter Inbox. Acceptance criteria on an investigation do not
authorize a move to Build.

## The status is a claim

Set a card's status to the column you enter when you pick it up and to the next step,
or Done, when you finish, in the same turn as the work. Assign the session that owns
the work in the project's Owner field. Before ending a turn that changed card state,
put what changed on the card.

Write each acceptance criterion as behavior observed when the work is done, checkable
under every approach the card leaves open, including every option on a list still
awaiting a decision. A criterion that names an approach fails the card the day another
is chosen.

When a direction names an approach the criteria do not describe, rewrite them as the
behavior that approach produces, and quote the direction in the notes beside them so
whoever gave it can correct the rewrite.

End each criterion with its source in parentheses, something outside the session that
asked for it: the direction quoted in a note, a measurement, a failing test, or the
project's own check. A criterion nothing outside the session asked for is the
session's own claim. Test it where an experiment can settle it, ask where none can,
and never write it as a criterion, because a later session designs inside a criterion
instead of testing it.

## The guard

Refuse these before issuing the command, since GitHub allows them:

- A move to Done while any acceptance criterion or definition-of-done item is
  unchecked, unless the card carries a `partial` or `abandoned` label. That label
  goes on only when the session was directed to stop there, with the reason in the
  final summary.
- A move into Build, Review, or Done while any dependency is not Done. Admission
  to To Do or Shape and backward moves are exempt. Acceptance of blocked work does
  not make it ready to execute. A dependency in Ship counts as finished for a move
  into Build or Review.
- A link to a missing file or wiki page.
- A move to Done without a comment naming where the change reached its users and how
  that was verified, unless the issue carries
  `investigate:debug`, `investigate:verify`, `partial` or `abandoned`.

These refusals are not blockers to route around. Report the blocked operation and
what unblocks it: check the criterion or the definition-of-done item with evidence,
close the dependency, create the file or push the page first, or release the change
and comment where it reached its users.

## The card is the record

Keep supporting documents on the wiki and link them from the issue. Put one in the
repository's tracked documentation on an explicit direction, where that repository
already has a documentation convention. If you judge it belongs there, record that
recommendation on the issue and in the reply.

A feature too big for one build session becomes a parent card with one child per
session, each child carrying its own document and acceptance criteria. Create the
children in To Do, put their dependencies in order, and make the parent depend on each
child. Use The guard to decide when each card can enter Build. A unit of work stays a
checkbox in the plan unless it warrants its own context, acceptance criteria, or documents.

The final summary carries what landed and what is next. A leftover blocking item
becomes a card without asking, a decision becomes a card once it is accepted, and
a note stays a comment on the issue.

## Backlog.md archive

Find former boards under `~/code/backlog/boards/<name>/`. The project-level `backlog`
links also point there. Read the cards that stayed behind by their `id: <ID>` frontmatter
line, and find their linked documents and existing evidence there. Card files in the archive are
read-only. Post new evidence for migrated work on its issue. Consult the
[historical CLI checks](references/backlog-cli-facts.md) to interpret archive file names.
