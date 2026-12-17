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

End the reply with where the plan is and the first unit to start.
