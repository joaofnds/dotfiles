---
name: remediation-plan
description: Turns an audit or set of cross-component findings into a complete execution plan with acceptance evidence, dependency order and a durable progress record. Use when a future orchestrator must remediate the whole set across sessions or compactions.
---

# Remediation plan

Later sessions carry the plan out one unit at a time with no memory of this one,
so the plan alone has to tell them what to build, how to know it is done, and
where the work stands.

- Give every finding a stable ID and map it to a unit of work, or to the evidence
  that it needs none. Where findings share a cause, fix the cause once at its
  owner and make the units for its symptoms depend on that one.
- Give every unit an acceptance check a later session can run, with its input,
  the expected result, and how it is verified. A unit with no such check, a
  survey or a cleanup included, has no way to be called done.
- State the real dependencies between units and which units can start now.
- Keep an index in the plan with each unit's status and exact next action, and
  update it in the commit that changes a status, so a fresh session resumes from
  the record alone.

The plan keeps every finding's outcome while it chooses the work that removes the
cause:

- Record the implementation authority actually given apart from the proposed scope
  and order, since a plan is a proposal and only a direction authorizes work. A new
  plan does not reactivate deferred work, and it keeps active ownership, observations
  already installed, and privilege boundaries as they are. Name any decision still
  needed to start work separately from the plan.
- Preserve prior acceptance on reused work, and tell an added outcome apart from a
  defect in a task already completed, since each takes a different decision.
- Settle an unresolved design before planning around it, since units built on an
  open design may have to be rebuilt when it closes.
- Tie every numerical budget to its source and workload, and mark a new target as a
  proposal until it is adopted. Freeze the measurement contract, build identity,
  input fidelity, sample conditions and uncertainty, before optimizing. Passing by
  raising a budget, dropping a metric, or narrowing history changes the outcome and
  needs its own decision.
- A new abstraction, process, or format needs a requirement the existing boundary
  is shown unable to meet. Preserve compatibility and the meaning of raw data through
  cutover, and name the obsolete production paths to remove. A test-only
  replacement does not complete a migration.
- Where acceptance criteria interact, build the boundary counterexample that pits
  them against each other and put it in acceptance.
- The coverage inventory is an acceptance set, and every feasible missing family of
  cases has a unit that delivers it. A unit list that covers fewer cases than the goal cannot
  close it.
- A prerequisite needs an acceptance case that cannot pass without it. A long
  observation stays pending even when every code test passes.
- Keep failed and unverified results marked as such. Finishing the plan is not
  finishing the work it plans.
- A progress record written before a compaction, or before another session worked,
  never authorizes discarding concurrent changes or repeating work whose result is
  already verified, so reconcile it with the repository and agent state before
  resuming.
- Record a discovery unrelated to the plan outside the sequence, or fix it under
  `~/.agents/rulebook/ownership.md` where it fits, since turning it into a detour
  stalls the units that depend on the current one.
- An unavailable capability stays an open outcome until its limitation is accepted,
  and an accepted limitation is recorded as a limitation, never as delivered
  functionality.

End the reply with where the plan is and the first unit to start.
