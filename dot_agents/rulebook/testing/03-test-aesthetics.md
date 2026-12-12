# 03: Test Aesthetics

How a test reads, how it's named, how it's structured, and how it stays useful as the code changes. Read the gatekeeper (`00-index.md`) first.

Tests are documentation. When a test fails, its output must read like a sentence that tells the reader what the system was supposed to do. "user service > DeleteAll > removes all users" is one sentence. If the reader has to open the file to understand what was being tested, the test name is wrong.

This module covers everything about the *look* of a test: philosophy, naming, structure, fixtures, and the handful of smells that make a test body unreadable.

---

## 1. Tests describe observable behavior (Khorikov)

Assert on what a client of the subject can see through its public API. Do not assert on implementation details: private methods, internal fields, the exact sequence of internal calls.

A test coupled to implementation is *brittle*: it breaks under refactoring even when behavior is unchanged. The reader learns to either stop refactoring or stop trusting the tests. Both outcomes are worse than no test at all.

```
[BAD]: coupled to an internal call sequence
    test "finds the user":
        service = new UserService(repo)

        service.findByEmail("ada@x.com")

        assert repo.queryBuilder.wasCalled()
        assert repo.queryBuilder.where.wasCalledWith("email", "ada@x.com")
        assert repo.queryBuilder.limit.wasCalledWith(1)
```

The moment the repository stops using a query builder, this test fails, and nothing about behavior has changed.

```
[GOOD]: asserts the observable outcome
    test "finds the user by email":
        users = new InMemoryUserRepository()
        users.seed(new User("ada@x.com"))
        service = new UserService(users)

        found = service.findByEmail("ada@x.com")

        assert found.email == "ada@x.com"
```

**The rule of thumb:** a test for a behavior must survive any refactoring that preserves that behavior's contract. If the test breaks, one of two things is true: you broke the behavior, or the test was coupled to implementation.

---

## 2. Listen to the tests (GOOS)

Tests are a design feedback channel, not just a verification tool. Specific pains map to specific design problems. When a test is hard to write, the test is telling you something about the production code.

| Test pain | What it's saying | Fix |
|---|---|---|
| "This test needs thirty lines of setup." | The subject has too many collaborators. | Split the subject, or introduce a coarser-grained role that owns the collaborators. |
| "I need to fake five things to test one method." | The subject knows too much. | Invert a dependency, or replace the mock swarm with one Fake of a higher-level role. |
| "I can't test this without peeking at private state." | The behavior isn't observable through the public API. | The API is missing a return value, event, or accessor. Add one; don't reach into internals. |
| "I need a real database for this unit test." | The unit is too big, or repository concerns have leaked into the service. | Split. |

**Do not silence test pain with more mocks.** The pain is the signal. Every time you reach for "I'll just mock that too", ask what the design is trying to tell you.

---

## 3. Naming

### 3.1 The describe subject

The top-level describe names the subject of the test:

- **Unit test of a class or function** → the symbol itself, not a string. When the language allows, pass the class reference; otherwise use its bare name in lowercase. This keeps the describe in sync when the symbol is renamed.
- **HTTP endpoint test** → the route path as a string: `"/users"`, `"/health"`, `"/auth"`.
- **Adapter test** → the component name: `"key-value store"`, `"ID generator"`.

### 3.2 Nested describes: grouping

Nest `describe` / `when` / `context` to group:

- **By method or action under test:** `describe "create"`, `describe "find"`, `describe "deleteAll"`.
- **By HTTP verb:** `context "GET"`, `context "POST"`.
- **By branching condition or state:** `when "not found"`, `when "db is empty"`, `context "healthy"`, `context "unhealthy"`.

`when` reads best for conditional branches ("when X is true"); `context` reads best for modes. `describe` reads best for the subject's own operations.

### 3.3 Test names: declarative, present, third-person

Every test name describes the observable outcome.

- ✅ `emits user.created event`
- ✅ `returns the user`
- ✅ `throws user not found`
- ✅ `lists created users`
- ✅ `rejects an invalid id`
- ✅ `grants the role`
- ✅ `recovers from panic`

Banned forms:

- ❌ `should return the user`: drop the `should`. It's hedging, and it adds noise to every test name in the suite.
- ❌ `test_findByEmail_returnsUser`: method-name echoes, not a sentence.
- ❌ `Test 1` / `works` / `basic case`: names that tell the reader nothing.
- ❌ Trailing periods, capitalized first letter, mixed tenses. The name is a clause, not a sentence.

When the branch is already in a nested `when`, the test name states only the outcome. Inside `when "not found"`, write `test "throws user not found"`, not `test "when not found, throws user not found"`. The hierarchy does the composition.

```
describe UserService
  describe "findByEmail"
    test "returns the user"
    when "the email is unknown"
      test "throws user not found"
    when "the email is malformed"
      test "rejects the request"
```

Reads as: *UserService > findByEmail > when the email is unknown > throws user not found.* That's the sentence a failure will print.

---

## 4. Arrange / Act / Assert

### 4.1 Three visible phases, separated by blank lines

Inside every test body, mark the AAA boundaries with blank lines. Three phases, no comments, no labels. The blank lines are the signal.

```
test "finds the user that was created":
    created = driver.users.create("ada")

    found = driver.users.find(created.id)

    assert found == created
```

### 4.2 Collapse when trivial

When there's no separate arrange step or the arrange is one literal, inline the whole test into one or two lines. Don't invent a blank line that doesn't mark a real phase.

```
test "starts empty":
    assert service.all().length == 0
```

```
test "lists created users":
    created = mustCreate("ada")
    assert service.all().contains(created)
```

**Rule of thumb:** blank lines cost real estate. Use them when the reader benefits from seeing the phase boundary; skip them when the test fits on two lines.

### 4.3 One behavior per test

A test asserts one thing: one behavior, one outcome. Multiple `assert` calls on the *same* outcome (a response: its status, its body shape, its headers) are fine; that's one behavior. Asserting on two unrelated behaviors is an **Eager Test** smell.

```
[BAD]: two unrelated behaviors in one test
    test "creates and deletes user":
        created = driver.users.create("ada")
        assert created.name == "ada"

        driver.users.delete(created.id)

        assert driver.users.list().empty()
```

If deletion breaks, the creation assertion is noise; if creation breaks, the deletion assertion never runs.

```
[GOOD]: two tests, each telling one story
    test "creates the user":
        created = driver.users.create("ada")

        assert created.name == "ada"

    test "forgets a deleted user":
        created = driver.users.create("ada")

        driver.users.delete(created.id)

        assert driver.users.list().empty()
```

### 4.4 Happy path first, edges in nested blocks

Within a describe, order cases from most-general to most-specific:

1. Happy-path tests at the top.
2. Conditional branches as nested `when "..."` or `context "..."` at the bottom.
3. Error cases in their own nested block, never mingled with success cases.

This mirrors how the reader thinks about the method: "what does it do, and then under what edge conditions does it behave differently?"

### 4.5 Keep values local unless setup is shared

Prefer values local to the test: the reader sees setup beside the behavior, and parallel
tests cannot share accidental mutable state. Use describe-scoped variables and hooks only
for genuinely shared setup; reset mutable shared state before every test. The hook shape is
`01-architecture-and-harness.md` §Hexagonal testing boundary, and `01-architecture-and-harness.md` §The Test Harness.

Immutable fixtures shared by several tests may live as `const` declarations at the top
of the describe.

### 4.6 No conditional logic in the test body (Meszaros)

No `if`, no `switch`, no `try`/`catch` in the body of a test, and no `for` over listed rows. Branches become separate tests, listed rows become parameterized cases, generated inputs become a property (under Parameterized tests), and expected exceptions use a rejection matcher.

```
[BAD]: branching logic inside the test
    test "normalizes names":
        for each (input, expected) in cases:
            if input == "":
                assert throws(() => service.normalize(input))
            else:
                assert service.normalize(input) == expected
```

```
[GOOD]: parameterized test cases, one assertion path per case
    cases = [
        { input: "ADA",  expected: "ada" },
        { input: "  j ",  expected: "j" },
    ]
    for each (input, expected) in cases:
        test "normalizes " + input:
            assert service.normalize(input) == expected

    test "rejects the empty string":
        assert throws(() => service.normalize(""))
```

### 4.7 Parameterized tests

When the same behavior runs against many inputs, use the framework's parameterized primitive: one generated test per row. Never loop over listed rows inside a single test body, because a failure on row three won't tell you it was row three, and the first failing row hides the rest.

```
[GOOD]: each row is its own named, independently-reporting test
    each case in [
        { name: "lowercases uppercase", input: "ADA", expected: "ada" },
        { name: "trims whitespace",     input: "  j ", expected: "j" },
    ]:
        test case.name:
            assert service.normalize(case.input) == case.expected
```

The primitive varies by framework, `it.each` in Jest/Vitest, `DescribeTable` + `Entry` in Ginkgo, `t.Run` subtests in Go's stdlib `testing`, so take it from the project's framework rather than from the language (`go.md` *The framework is a project fact, not a language default*). The contract is always the same: one row, one test, one name, one assertion path. The failure line tells you exactly which input broke.

Where the number of input combinations is larger than any list an author would write,
a parser, a serializer, money arithmetic, a state machine, state the rule as a property
and generate the inputs, and keep the rows that name the behavior beside it, because
generated cases reach the edge nobody listed and the rows say what the code is for. A
property test is the one exception to one row, one test, and its single test reports
the generated input that failed. Use the project's property library where it has one.
Where it has none, write the generator and the loop by hand with a fixed seed and put
the failing input in the assertion message, since a library for this is a dependency
to justify like any other. *(See: property-based-testing)*

---

## 5. Assertions

How to write the assertion itself, once you have decided what to verify (under Tests describe observable behavior) and which style to verify in (`02-mocking-roles.md` §Three styles of verification).

### 5.1 Prefer structural equality; escape to containment for volatile fields

Deep-equal the full expected object when you can. A full structural match catches more regressions than a hand-picked list of field checks, new fields, silently-defaulted values, accidental omissions, and it reads as one line instead of ten.

```
[BAD]: field-by-field; a new field on the domain object passes silently
    assert found.id    == user.id
    assert found.email == user.email
    assert found.name  == user.name
```

```
[GOOD]: full structural equality
    assert found == user
```

When parts of the object are volatile or irrelevant, generated ids, timestamps, server-added fields, escape to a **containment matcher** that asserts only on the fields you name. Do not assert on volatile fields, and do not silence them by equality-checking against arbitrary literals you had to copy from a previous run.

```
[GOOD]: containment for a volatile timestamp
    assert response.body containing { status: "ok", version: "1.0" }
```

### 5.2 Compare stable error contracts, never incidental strings

Assert a typed error's class and stable fields, or compare an exported sentinel using the
language's identity-aware mechanism. Independently constructed error instances are not
usually equal.

```
[BAD]: coupled to message text; a grammar edit breaks the test
    assert thrown.message contains "user not found"
```

```
[GOOD]: compared against the stable error contract
    assert thrown is UserNotFoundError
    assert thrown.userId == userId
    assert isSameError(err, UserProvider.ErrNotFound)      // exported-sentinel style
```

Message-matching is legitimate only when the message itself *is* the contract: a panic message that a public assertion API specifies, or a structured error whose rendered form is documented. In those cases the message is data, not prose.

### 5.3 Order of assertions at a protocol boundary

When a test exercises the subject through a transport, HTTP, a queue, a message bus, assert in this order:

1. **Protocol shape.** Status code, response shape, headers. The boundary's own contract.
2. **Observable state.** The world has changed as expected: read back through the Driver or an owned public query port appropriate to the test layer.
3. **Captured side-effects.** Outbound calls the Fake recorded (`http.requests[]`, `emails.sent[]`, `queue.enqueued[]`).

Protocol shape first, because if the status is wrong the rest of the response is unreliable to read. State second, because the persisted record of truth is more authoritative than any captured interaction. Side-effects last, because they are the weakest form of verification (`02-mocking-roles.md` §Three styles of verification).

```
test "creates the user":
    response = driver.users.createRaw("ada")

    assert response.status == 201
    assert response.body containing { name: "ada" }

    assert users.findById(response.body.id).name == "ada"

    assert emails.sent[0].subject == "Welcome"
```

Skip any level that doesn't apply, a pure query endpoint has no state change; a pure command may have no meaningful response body. Keep the levels in the order above.

---

## 6. Hide irrelevant test data

When fixture setup obscures the behavior, or when extracting or reusing shared fixture
setup, read `references/test-data-builders.md`. Keep simple fixtures inline; add a Builder
or Object Mother only after repeated setup demonstrates the need.

---

## 7. Domain-Specific Testing Language (Clean Code, GOOS)

Tests should read at the domain level, not the framework level. Every driver method, harness helper, Fake seed method, Builder verb, and custom assertion is a word in your domain DSL. The test body says *what* happens; *how* is in the vocabulary.

Declare each helper function, Fake, Stub class, and Builder in its own file among the
project's test utilities, even when one test file uses it, so the test file holds only its
tests and the reader stays on the behavior while the helpers grow. A value stays in the
test file that reads it.

```
[BAD]: reads like a transport log
    response1 = agent.post("/auth/register", body={ email: "ada@x.com", password: "p4ss" })
    assert response1.status == 201
    response2 = agent.post("/auth/login", body={ email: "ada@x.com", password: "p4ss" })
    assert response2.status == 200
    token = response2.body.access_token
    response3 = agent.get("/auth/me", headers={ authorization: "Bearer " + token })
    assert response3.status == 200
    assert response3.body.email == "ada@x.com"
```

```
[GOOD]: reads like a spec
    api.auth.mustRegister("ada@x.com", "p4ss")
    token = api.auth.mustLogin("ada@x.com", "p4ss")

    profile = api.auth.mustGetMe(token)

    assert profile.email == "ada@x.com"
```

The [GOOD] version reads as three clauses describing the behavior. A failure in any clause prints a domain-level error, not a transport status code.

**Custom assertions** sit at the top end of the same gradient. Extract the same assertion bundle into a named helper once a change to the subject would force every test carrying it to change together. Three tests is where that is usually true, and two is enough when it already is:

```
expectValidUser(user)        // asserts shape, id format, non-empty name, default role
expectHealthOK(response)     // asserts status == 200 and body.status == "ok"
```

---

## 8. Characterization tests

When changing untested legacy behavior, read
`references/characterization-tests.md`. Do not use characterization tests for greenfield
code or let known-wrong behavior become the permanent contract.

---

## 9. Smells that show up at this layer

- **Obscure Test**: the reader can't see what's being tested through the setup noise. Fix: push setup into the harness, Builders, or a DSL helper.
- **Eager Test**: one test verifies multiple unrelated behaviors. Fix: split (under One behavior per test).
- **Fragile Test**: breaks under unrelated refactoring. Fix: move assertions to observable behavior (under Tests describe observable behavior).
- **Assertion Roulette**: many unlabeled assertions in one test; failure message can't tell you which fired. Fix: split, or extract a named custom assertion.
- **Hard-Coded Test Data**: magic IDs, timestamps, names scattered through the body. Fix: named constants, or a Builder.
- **Free Ride**: piggy-backing a new assertion onto an existing test "because the state is already there." Fix: a new behavior is a new test, even if setup repeats. Duplication of intent beats conflation of cases.
- **Conditional Test Logic**: `if`/`switch`/`try`/`catch`, or a `for` over listed rows, in the test body. Fix: split or parameterize (under No conditional logic in the test body).
- **Trivial Test**: asserts a language-level assignment with negligible regression value. Delete it unless the accessor performs behavior or protects a known regression.
- **Test Code Duplication**: the same setup or assertion knowledge repeated across tests, so one change to the subject means editing many of them. Fix: extract a Builder, a fixture, or a named custom assertion. This is the name to cite when duplication in test files fits no other smell.
- **`should` in every test name.** Fix: remove the `should`. The name is a clause describing what the system does, not a wish.

---

## 10. Anti-patterns to avoid at this layer

- **Testing private methods directly.** If you feel the urge, the method is a collaborator wanting to be extracted. Either it's an implementation detail covered by the public tests (no new test needed), or it's a hidden object (extract to a class, test through *its* public API).
- **Chasing coverage percentages.** 100% line coverage with weak assertions is worse than 70% with sharp ones. Coverage says what ran; it doesn't say whether behavior is correct.
- **Asserting on rendered log text in domain tests.** Prefer typed events. A focused logging-adapter contract test may assert structured records when their schema is the subject; do not grep stderr prose.
- **Sleep-based waits.** `sleep(500); assert ...` is a flaky test shipping itself. Wait on a condition (the event arrived, the state changed), not on wall-clock time.
- **Branching on environment inside a test.** `if env == "CI" then assert ...` trains everyone to ignore the "other" case. Make the test deterministic or split it.
- **Shared mutable test fixtures.** A module-level `user` mutated by one test and read by another is a pyramid scheme of test order. Each test builds its own state.
- **Rebuilding the DI container in every `beforeEach`.** The container belongs to the Harness, built once per describe block. Rebuilding it per test pays the whole graph's cost on every case.
