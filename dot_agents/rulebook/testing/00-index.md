# Testing Style: Gatekeeper

**The rule.** We practice **GOOS-style Test-Driven Development** (Freeman & Pryce, *Growing Object-Oriented Software, Guided by Tests*). GOOS blends the **outside-in design discipline** of the London school, let tests drive the shape of the code, with the **classical verification bias** of the Detroit school: prefer real collaborators, use Fakes at I/O boundaries, verify by state and output over interaction. When the two schools conflict, we side with classical.

**The single most important property.** Tests describe observable behavior, not implementation. Every rule in the sub-files exists to preserve this property.

**Non-negotiables.**
- TDD is the default workflow, not a preference.
- Framework mocks are banned, on our own code and on a library's, even where the suite already uses them. We write Fakes.
- A test that needs the application reaches it through a Harness and Driver and learns every result from what the application answers. An adapter is tested through the application that uses it. Unit tests may construct behavior with real collaborators and boundary Fakes.
- A test without readable Arrange / Act / Assert structure, or without a declarative behavior name, is not done.
- Testing work that breaks a rule in these modules is not done, and neither is work where you cannot tell whether it breaks one that applies, so name the evidence that would settle it.

---

## Routing: which module to read, and when

Before you touch a test, identify which of these situations you are in and read the required module.

| Situation | Required read |
|---|---|
| Scaffolding a feature's test infrastructure: wiring a harness, building a driver, choosing which dependencies are real and which are faked, deciding on integration boundaries, setting up transaction isolation | `01-architecture-and-harness.md` |
| Introducing or modifying any test double, a Fake, Stub, Spy, or Mock, or deciding whether to use one at all | `02-mocking-roles.md` |
| Writing the body of any test: names, structure, fixtures, assertions, readability | `03-test-aesthetics.md` |
| Reviewing an existing test, judging quality, or refactoring a suite | All three |
| Fixture setup obscuring the behavior, or repeating across tests | `references/test-data-builders.md` |
| Changing untested legacy behavior | `references/characterization-tests.md` |

If you're doing more than one of these, read more than one module. These are not mutually exclusive: scaffolding a new feature typically means reading all three before you start.

---

## Foundational vocabulary

Four concepts every sub-file assumes. Internalize them here; the sub-files will not reintroduce them.

**The TDD loop: Red → Green → Refactor** (Beck, *Test-Driven Development: By Example*).
State a short scenario list in the active task note or progress update, then turn exactly
one item into a runnable test. Before running it, predict how and why it will fail. An
unexpected failure means the model, test, or setup is wrong; reconcile it before
production code. Run the test and see it fail before you create a production file or
change what one does, including the port, adapter or interface the test needs. A
failure because what the test imports does not exist yet is the red for creating that
file, and the behavior still needs a failing assertion of its own before you write
it. A refactoring step earns no red, since it stays green. When a failure's cause is
in production code, the first test reproduces that failure on every run through the
production path and turns green by changing that code, since a change confined to
the tests leaves production failing as before. Make the *simplest* change
to green, then refactor with the test as
safety net. Only then choose the next scenario. When the work did not go in that order,
say so, since an admitted skip is worth more than a false claim. Pick the green tactic by
confidence:
- **Fake it**: return a literal. The next test forces generalization.
- **Triangulate**: a second test with different inputs forces the real abstraction.
- **Obvious implementation**: when the answer is clear, write it straight after the failing test, with no fake and no second test to force it.

**F.I.R.S.T.** (Martin, *Clean Code*).
- **Fast**: milliseconds for unit, sub-second for integration. Slow tests stop getting run.
- **Independent**: any order, in parallel, no shared mutable state.
- **Repeatable**: same input → same result, everywhere. Inject every non-deterministic seam (clock and timers, random, network, IDs).
- **Self-validating**: pass/fail, no log inspection, no "run twice and diff".
- **Timely**: written just before the production code it describes, not after.

**The four pillars of a test** (Khorikov, *Unit Testing Principles, Practices, and Patterns*).
Every test trades off four properties:
1. Protection against regressions.
2. Resistance to refactoring: survives internal restructuring when behavior is unchanged.
3. Fast feedback.
4. Maintainability.

You can max three at once; one always gives. A test with low protection *and* low resistance is noise: delete it.

**The unit is a behavior, not a class** (Khorikov).
"Unit test" does not mean "one class, all collaborators mocked." It means "one behavior, isolated from other *tests*." A unit test may legitimately exercise a service, a value object, and a pure helper together if they form one cohesive behavior. What makes it a unit is that it's fast, hits no I/O, and doesn't depend on other tests' state. Start a user-visible slice that crosses application boundaries outside-in. Start local behavior at the narrowest layer that can observe it, as `01-architecture-and-harness.md` §Outside-in TDD and the walking skeleton says.

---

## Mutation claims

When the work claims a guard or a branch is verified by mutation, enumerate the mutants from the diff, never from memory: every predicate, every boundary constant, and every ordering between statements that touch shared state. The claim names each mutant and the test that kills it, since a mutant picked from memory re-checks only the guards you already had in mind. Where the project has a mutation tool, run it instead of enumerating by hand.
