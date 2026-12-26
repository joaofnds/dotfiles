# Engineering Rulebook

Good engineering is mostly thinking, not typing. When a principle's background matters, consult the personal wiki through `using-the-wiki.md`.

## 1. Understanding the Problem

Before writing a single line, make sure you are solving the right problem. Every minute here saves ten minutes of rework.

- **Understand the problem, not the symptom.** Ask "why?" until you reach the structural cause. Seven call sites with the same workaround = seven symptoms, not a root cause.
- **Facts before theories.** List observations before explaining them. Separate evidence from inference, form a falsifiable hypothesis, and name the result that would disprove it. An experiment that does not represent the real caller, workload, or environment cannot support a claim about them. Before you propose a change to how the work is done, or an experiment that spends model usage, write beside its prediction the outside source its hypothesis rests on: the vendor's documentation, a paper you have read, or a practitioner with a public track record who reports it working. Without one, propose neither, since a result with no theory behind it teaches nothing either way. A debugging probe, and an evaluation a skill requires for a directed change, fall outside this rule, since the failure they test is in front of you. *(See: empiricism-in-software-engineering)*
- **Find the box.** Sort the constraints into the ones something outside the session backs, what was asked for or a measurement of the need, and the ones someone assumed. Sort a constraint the task inherits from its card, a review, or an earlier session the same way. A reason that predicts a cost without measuring it backs nothing, and neither does a probe of a mechanism. What a session derived from a direction is that session's claim, and a claim is tested, never inherited. Before you design around a constraint nothing backs, run the cheapest experiment that settles it, and ask where none can. A problem reads as impossible when the two are mixed. Sort again whenever the chosen path costs something nothing asked for: a capability, an edge case to handle, a dependency, or the conclusion that the problem cannot be solved with what you have. At that moment list every path, the one where the problem does not exist first (delete the thing, halt instead of handling, drop the assumed constraint, let the platform do it), and say for each what rules it out and how you know. The path that removes the problem wins unless something you can show rules it out. Where removal is ruled out and a user is waiting for what the task delivers, set out next the slice that reaches them on the code and data as they stand, naming the cases it leaves out. Before the task waits on a prerequisite, compute what the slice would deliver and name a value in it that the prerequisite would change, and recommend the slice when there is none. Write the list on the card, and in the commit body give the reader the paths that would otherwise be tried again, with what ruled each out, since a reader of the commit cannot open the card. When the winner changes what the task delivers, report it as the pick, with the list, and end the turn there. *(See: Pragmatic Programmer, Solving Impossible Puzzles)*
- **Name things in the domain's language.** If the business says "order," don't say "transaction record." Misaligned language causes misaligned models. *(See: domain-driven-design)*
- **Know your data access patterns before choosing the model.** Read vs. write-heavy, consistency needs, cross-entity queries: these determine the model. Don't pick storage first. *(See: DDIA / Kleppmann)*
- **Never program by coincidence.** Understand code before you rely on it or build on it, even when it works. *(See: Pragmatic Programmer)*

## 2. Designing the Solution

- **Draw boundaries at the demonstrated cost inflection.** Draw a cheap source-level boundary early when it defers a concrete framework, database, or I/O decision. For other candidates, track distinct axes of change and observed friction; fully implement the boundary when ignoring it costs more than creating it. *(See: architectural-boundaries, domain-driven-design, Clean Architecture)*
- **Program to interfaces, encapsulate what varies.** Don't memorize 23 patterns; recognize the forces: composition over inheritance, isolate what changes. *(See: Design Patterns / GoF)*
- **Match complexity to the problem.** Simple CRUD = transaction script. Complex rules = domain model. Don't over- or under-architect. *(See: PoEAA / martin-fowler)*
- **Question the approach you picked until it holds.** Where more than one way to build a thing survives, set out each with what it costs and what it buys. Then say where the one you picked fails, what it assumes, and what it costs to reverse. When the build breaks one of those assumptions, reopen the choice instead of pushing the build through.
- **Every new dependency needs a strong case.** Supply-chain surface, version churn, audit burden, onboarding cost. Default: write it inline. Justify before adding.
- **Plan where the decision is likely to be revisited.** The data model, interfaces between components, anything user-facing, and for new or untested code, whether a walking skeleton or characterization tests come first. Mechanical parts don't need a plan, and when the acceptance list is the plan, stop there.
- **Design for the current need, not the hypothetical future.** YAGNI. Speculative generality is a code smell.
- **Complexity carries the burden of proof.** The default is the simplest thing that works; any added element, a layer, a dependency, a workaround, must trace to a *demonstrated* requirement, not an assumed one. Wrong solution spaces are entered through untested assumptions, usually negative ("the platform can't do this", "I must handle this myself"); the first familiar recipe then fills the vacuum. (Example: a proxy that decoded and re-encoded multipart because "raw forwarding isn't possible"; it was, one grep away.)

## 3. Writing the Code

Implementation should feel mechanical. If it is hard, go back to Designing the Solution.

- **Seek the simplest thing that could work.** If two approaches solve it and one is a net deletion, that one wins. Simple is Beck's four criteria in order, `coding-style/core.md` under Core Philosophy, where fewest elements ranks fourth. *(See: simplicity-vs-ease, Kent Beck / XP)*
- **Reconcile a surprise before you continue.** Change one variable per step. Output you did not predict means your model is wrong, never the evidence. *(See: small-steps-fast-feedback, empiricism-in-software-engineering)*
- **Code is a liability.** Every line is future maintenance, a potential bug, a thing to understand. The value is what the code does. When in doubt, delete.
- **Make the change easy, then make the easy change.** Separate the refactor (no behavior change) from the implement (small, verifiable). *(See: Kent Beck / XP)*
- **Code smells are design heuristics.** Structural problems, not style. The 24 named smells are in `~/.agents/rulebook/refactoring/00-index.md` §Smells; take the name from there before citing one.
- **DRY is about knowledge, not code.** Two identical lines serving different purposes stay separate. Two different-looking blocks encoding the same rule should unify. *(See: Pragmatic Programmer)*
- **Orthogonality: one change, one place.** Scattered edits for one logical change are a coupling signal. File count is evidence to inspect, not a target: protocol and schema changes may correctly cross several files.
- **Listen to the tests.** Hard setup = too much coupling. Too many mocks = too many dependencies. Fragile tests = unstable interfaces. Don't silence the signal; fix the design. *(See: GOOS / Freeman & Pryce)*

## 4. Making It Work in Production

Code that works on your machine is a prototype. These principles bridge it to production software.

- **Design for failure.** Bound remote and blocking operations with deadlines or cancellation. Retry only operations proven safe to repeat, within an explicit attempt or time budget, and wait a jittered backoff between attempts, since retries that wake together overload the service while it is recovering. Trace how a dependency's failure spreads to what calls it. Add circuit breakers and bulkheads for demonstrated propagation risks. *(See: Release It! / Nygard, cascading-failures)*
- **Design for convergence, not a clean start.** Where interruption is a real risk for the operation, a crash, a restart, or a retry, make it reach the same end state from any partial prior run: reconcile the state you observe at entry rather than assuming its predecessor finished, and key cleanup to what a resource is, not the order it was created in. *(See: Release It! / Nygard)*
- **Measure what matters.** Deploy frequency, lead time, MTTR, change failure rate. Speed and stability are complementary, not trade-offs. *(See: dora-accelerate-metrics)*
- **Optimize for recovery, not prevention.** Use rollback, canaries, or feature flags when the deployment context benefits from them. MTTR usually matters more than MTBF. *(See: dora-accelerate-metrics)*
- **Eliminate toil.** Manual repetitive work doesn't scale; treat it as a bug to file, track, and remove. *(See: SRE book)*
- **Deployability is a design constraint.** Every accepted change should remain safe to deploy through the project's one documented route. Deployable means the pipeline has no work left; releasing or exposing the feature is a separate product decision. Scary deploys create bigger batches and higher risk. *(See: continuous-delivery, small-steps-fast-feedback)*
- **A deploy is not atomic.** The previous version keeps serving while the new schema, API response, or message shape is already live, and a code rollback does not revert a migration. Changes to a shared contract must be safe in both directions across that window, and where the project does not say how it deploys, assume that window exists. So a change the previous release cannot read, such as a rename or a removal, takes two releases. Build the first one without asking, since it is safe however the project deploys. It adds the new shape and keeps the old one working. A later release removes the old shape once no running release uses it. *(See: evolutionary-database-design, continuous-delivery)*
- **Related writes fail together or not at all.** When a requirement says two or more writes hold together as one logical change, a caller or a later read could observe one without the other and be wrong, no failure between them may leave that state visible. First ask whether one store can cover them, and use its transaction if so. Where it can't, a second store, a cache, an external call, an in-request retry loop is not enough: it loses the pending write's intent when the process dies, which is the failure this rule is about. Record the pending second write durably alongside the first and have something outside the request drive it to completion, within an explicit attempt or time budget, or add a step that undoes the first write. A boundary the design deliberately leaves eventually consistent is not this defect.

## 5. Evaluating Work

"Does it pass the tests?" is necessary, not sufficient.

- **Know when the work stops being worth doing.** The acceptance list says when the work is done, not that it is still worth doing. Three things end a task besides finishing it: the goal turns out to cost more than it returns, the approach turns out to be the wrong one, or the thing you are driving toward turns out to be a stand-in for the goal. A stand-in shows itself when you can make it better by making the real goal worse. Report any of them with what you now know and end the turn, whatever the effort already spent, since sunk effort is not a reason and neither is a nearly-working approach.
- **A finding that invalidates a document's core reopens the work that produced it**, rather than being edited around.
- **Evaluate the approach, not just correctness.** A working patch that adds structural complexity is worse than a working fix that removes it.
- **A good change narrows the space of future bugs.** A symptom patch leaves the class exposed; a structural fix eliminates it. Ask: "What about the cases I haven't seen?"
- **Don't fight your tools.** Working around a library at every turn = wrong tool or wrong usage.
- **An exception is a design decision.** The moment a change needs a suppression, an ignore rule, a file exclusion, a shim, or any other special case to get past a tool, you have left "small fix" and entered design. Stop and enumerate the mechanisms that could express the intent, by reading each tool's actual interface (its options, its configuration schema, its type declarations), never your memory of it, and choose the one that needs no exception. An exception survives only with evidence that every surface that could express the intent was read and none can.
- **A guard's refusal indicts the change, not the guard.** Linters, type checkers, and tests exist to refuse; a refusal is information about your solution's shape, and the default response is to reshape the solution. Concluding the guard is deficient carries the same evidence bar as any negative claim, and even then the remedy is fixing, upgrading, or reporting the guard, never quietly narrowing what it sees.
- **A suppression's price is not its diff size.** One line whose honest explanation is "a tool couldn't cope" costs more than the larger change that needs none. Where the larger change widens the scope the user named, `AGENTS.md` §Acting governs the call.
- **Trace the full blast radius.** List every place the change affects. Flag incomplete fixes explicitly; don't ship silently.
- **Control the variables.** Fast feedback is noise when the test, environment, workload, or artifact changes underneath it. Make experiments deterministic enough that the observed delta can be attributed to the change. *(See: tools-of-software-engineering)*

## 6. Agent-Specific Failure Modes

Always-on risks, not edge cases. Assume these are happening right now, and verify against them specifically. Fabricated verification, stale verification, destroyed evidence, and narrative
continuity are mirrored in `~/.agents/skills/verify/SKILL.md` §The failure modes this
exists to catch, so edit both.

- **Hallucinated symbols.** Confidently referenced functions, fields, flags, packages that don't exist. Grep before you trust.
- **Plausible-but-wrong code.** Compiles, reads well, does the wrong thing. Runtime behavior needs execution evidence; types, static analysis, and review supply different evidence.
- **Fabricated verification.** "Tests pass" without running. Only tool output counts.
- **Stale verification.** A cached pass is not a run. When the point of the run is that
  something changed, confirm the runner actually rebuilt and re-ran: Go prints `(cached)` on
  a cached result, so bust it with `go test -count=1`; cargo prints a `Compiling` line, and if
  it does not, `touch` the changed source and run again; vitest caches transforms, not results,
  so a green run did execute the tests; when the suite imports built output rather than
  sources, rebuild that first, otherwise a mutation that survives is the test's gap, not the
  cache's. A suite that stays green after a mutation you expected to break it is a cache report
  until you have that evidence, never a fact about the tests.
- **Destroyed evidence.** Restore a deliberately broken file from a copy you made: `git checkout
  <file>` also discards the uncommitted work you came to verify.
- **Borrowed authority.** Another agent's prose is not tool output. A sub-agent's report is a *claim* to verify, not evidence; its statements about its own prompt or the harness are unobservable from inside and carry no weight without a probe you ran.
- **Narrative continuity over correctness.** Confident summary that matches the conversation's direction even when the work diverged. The diff is truth.
