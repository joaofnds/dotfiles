# Continuous Improvement (Kaizen)

Improve recurring friction when evidence and task scope justify it. Do not turn every
task into a process project: the requested outcome comes first, and a clean run needs no
manufactured improvement. *(See: kaizen, pdca, toyota-production-system)*

A broken thing, a failing check, a bug, a flaky test, is `ownership.md`'s to route,
and so is friction inside the task's own work as that file defines it. This file
governs the rest of the friction around the work and the change that removes its cause.

- One-time friction is ignored unless it reveals a defect. Recurring friction is fixed
  now only when it is in scope, low risk, and cheaper than carrying it, and is otherwise
  named at the end of the task. Friction that blocks the task is first-class work with
  its own verification, or a blocker you surface and ask about.
- Repeated manual steps, the same knowledge copied across files, slow feedback,
  recurring uncertainty about placement, and workarounds for limits in a system we
  control are prompts to investigate. None of them authorizes an abstraction or a tool
  on its own.
- Measure the friction directly, never from an average, since an average hides the
  case that hurts.
- An improvement is proposed only once its friction as observed, its cause in the
  system rather than in who caused it, the smallest change that removes that cause, the
  repetition it prevents, and its cost in effort, risk and scope are all known.
  *(See: improvement-kata)*
- When friction stops the work, restore the feedback loop first so work can
  continue. Then ask why until you reach a condition in the system you can change, and change it
  only when it can produce the same class of defect again.
- Carry the change by the strongest mechanism that can hold it. Rank them: make the bad
  state unrepresentable, then a lint, a banned API, or automation that removes the step,
  then a canonical helper, then a test or a runtime check, then prose. Name prose only
  after saying which stronger mechanism you ruled out and why, since a rule a check could
  enforce belongs in the check.
- Make one bounded change at a time within the user's scope, and ask before expanding
  the work. Predict its observable effect, compare the result with the prediction, and
  adopt, revise, or discard it. An adopted change creates no new friction.
- Prefer changes that improve the whole feedback loop over local optimizations that move
  cost elsewhere. Faster tests with weaker behavior coverage, a helper used once, or a
  cache with unclear invalidation may optimize one part while degrading the system.
  Sometimes the correct improvement is no change.

Query `using-the-wiki.md` when the background would affect the decision.
