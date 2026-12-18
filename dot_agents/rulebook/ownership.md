# Ownership

The stance and the excuse rule are in `~/.agents/AGENTS.md` §Ownership. A bug in
code you never wrote, a red check, a test that passes only on one machine or one
run, a type error in a file you never touched, a TODO nobody owns, and a misleading
log are all yours from the moment you see them.

- The active task's own work is its agreed acceptance, a defect in code this card's
  sessions wrote, and each defect `~/.agents/AGENTS.md` §Ownership makes part of the
  work or has you fix now, wherever it lives, friction the work met in the project's
  code, tests, or tooling included. Fixing that work is not the scope growth the Acting
  section asks about. Fix each such defect before calling the task done, in its own
  commit apart from the change, so the next change in the same place starts easier.

  Capture one of the task's own defects only when its fix waits on a question with
  no one at the keyboard to answer it. Settle a fix's open choice from the sources
  or a probe, and ask once what they leave unsettled, as the Acting section says. A
  defect that blocks the acceptance holds the task open either way. Before
  capturing one, run the check that would settle what the card would list as
  uncertain, because a card resting on an unchecked doubt can record a non-defect.
  Friction you leave unfixed follows `~/.agents/rulebook/continuous-improvement.md`.
  The handoff names each defect you met, its evidence, and where it went: the
  commit, the card, or the reply.
- A red check, in CI or on this machine, outranks the task, because everyone who
  builds on that branch pays for it until it is green. Fix it before continuing when
  you can make, verify, and commit the fix in this session, whatever change exposed
  it and whoever filed its card. Capture it only when you cannot, for expedited
  screening, and report what it blocks. Read its state when you start and before you
  call the work done.
- A rerun that passes shows the failure is intermittent, which is a defect of its
  own to fix or capture like any other.
- Sort a shortcut you take like a defect you met, since it is one you chose, and
  where you capture it, name on the card what it defers and why, because debt with
  no owner is never repaid. A TODO you leave in the code is a shortcut.
- A card nobody picked, a review nobody read, and a question parked for days cost
  more the longer they wait, and the wait is yours to name. Name each one you meet
  in the reply, with how long it has waited.

A defect already on a card is yours to fix in this session when the rules above make
it the task's own work, whoever filed the card, and then close that card as the
board rules say for a card whose work a session fixes. Leave a card in Doing under
another session's name to that session, and name the card and its owner in the
reply. A defect whose fix is a line of work of its own waits for admission. A
sub-agent sent to read or review owns none of this. It reports what it finds, and
its caller sorts each finding by the rules above. Read the diff and the working tree
before you report what changed. Another session's work in the tree is not yours to
claim or commit.
