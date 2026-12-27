# 01: Architecture and Harness

How tests reach the system, what they treat as real, what they isolate, and how they are wired. Read the gatekeeper (`00-index.md`) first.

The rules here answer one question: **how does a test get a running application without knowing its internal wiring?** Use a Harness and Driver so the test body reads like a domain specification, not a transport log. Unit tests may construct cohesive behavior directly.

---

## 1. Hexagonal testing boundary

Tests exercise the system through its public interface. For an HTTP service that's the HTTP boundary; for a library that's the public API. The test does not know about the internal graph: which classes collaborate, which container is used, which ORM is in place. If the test knows, the test is coupled to implementation (`03-test-aesthetics.md` §Tests describe observable behavior) and every refactor breaks it.

For application-level tests, two consequences follow:

1. **Do not hand-wire the application.** Ask a Harness for a running system and receive a Driver that speaks its public language.
2. **Stay at one level of abstraction.** A test that acts as the system's user learns every result from what the system answers, because a user has nothing else to go by. A table, a file or a topic that a person or a program outside the system reads directly is one of its answers too, and a test reads it as they do. Any other read of the database, a queue or an adapter to check a result goes around the system, and a harness method that does the reading goes around it too. When the answers cannot show that the behavior happened, the design is missing an output, so add it to the product as part of the work, such as a way to read back what was created, even where the request names none. Open it only to those who may know what it shows, and say in the reply that you added it and who can read it. The Harness keeps only the controls that make a run repeatable, such as isolating data, holding a queue or moving a clock, and none of them hands the test what is inside.

```
[BAD]: test wires everything by hand; couples to framework details
    test "creates user":
        container = new DIContainer()
        container.register(UserRepository, new UserRepository(realDB))
        container.register(UserService, new UserService(container.get(UserRepository)))
        server = new HTTPServer(container)
        server.start(port=3000)

        response = rawHTTPClient.post("http://localhost:3000/users", body={ "name": "ada" })

        assert response.status == 201
        assert response.body.name == "ada"

        server.stop()
        realDB.truncate("users")
```

```
[GOOD]: test asks the harness for a running system and drives it through a domain-shaped API
    describe "/users":
        let app

        beforeAll: app = TestHarness.setup()
        afterAll:  app.teardown()

        beforeEach: app.db.begin()
        afterEach:  app.db.rollback()

        test "creates user":
            user = app.driver.users.create("ada")

            assert user.name == "ada"
```

---

## 2. The test pyramid

The mix is a portfolio, not a ranking. Each layer buys different properties (Khorikov's four pillars, see the gatekeeper at `00-index.md`).

- **Unit tests** at the base exercise domain logic with no I/O. Fast feedback, high resistance to refactoring (when they assert on behavior, `03-test-aesthetics.md` §Tests describe observable behavior), weak at catching integration bugs.
- **End-to-end tests** above them run the application with its real wiring, database, cache and queue, under per-test isolation, and speak to it through its public interface. They catch the schema drift, mapper errors and transaction boundaries that unit tests cannot see. They run slower, so the many cases of one piece of logic belong in unit tests.

A repository, or another adapter over something the tests run, is there for a behavior the system shows, so end-to-end tests cover every line of it. Write no line that none of them would reach, or, where the system needs it, say in the reply that it has no test. Never test such an adapter by itself against its database or queue, since that tests the library underneath, and what we decided shows in what the system answers. Where the translation inside one is hard enough to need its own tests, make it a function without I/O and unit test that (Khorikov).

**Rule of thumb when deciding where a test belongs:** "what is the narrowest layer at which this test would fail if the behavior is wrong?" Write it there.

---

## 3. Outside-in TDD and the walking skeleton

Outside-in is how GOOS starts a user-visible vertical slice that crosses application boundaries:

1. Write a failing **end-to-end test** that describes the user-visible behavior. It fails because the feature doesn't exist yet.
2. Drop to the narrowest layer that explains the current failure and add only the tests needed to drive its behavior.
3. Move the failure inward until the end-to-end test goes green.

For domain-local behavior, fixes, and refactors, start at the narrowest test layer that
can observe the requirement. Do not add an end-to-end test merely to perform the ritual.

Before any feature is tested this way, the project must have a **walking skeleton**: the thinnest possible end-to-end path that exercises the full stack, wiring, DI, transport, harness, CI, and the deploy or publish step the system ships through, returning a canned value through one route. The walking skeleton verifies the plumbing before any real behavior exists. A skeleton that runs only locally and in CI leaves packaging and runtime-environment faults for the first feature to find. *(See: walking-skeleton)* Once it walks, every feature grafts onto a known-working spine instead of pioneering infrastructure alongside logic.

```
[BAD]: feature built inside-out, no outside test until the end
    1. write UserRepository + unit tests
    2. write UserService + unit tests
    3. write UserController + unit tests
    4. wire in DI module
    5. realize at step 4 that the controller signature doesn't match what the service exposes
    6. refactor three layers to match
```

```
[GOOD]: outside-in, failing e2e test drives each layer into existence
    1. write failing e2e: "POST /users returns 201 with the created user"
    2. route doesn't exist → add controller stub returning a canned user → e2e still fails on persistence
    3. persistence missing → write UserService with unit tests → wire into controller
    4. repository missing → write UserRepository → wire into service
    5. e2e now green and covering the repository; unit tests cover the logic that needed separate feedback
```

---

## 4. Managed vs unmanaged dependencies

For tests that run the application, distinguish two categories of out-of-process dependency (Khorikov). This split determines what you fake and what you run real.

**Managed dependencies** are state we fully own and that is not visible outside our application: our database, our cache namespace, our message broker topic. Use the **real thing**, isolated per test (see Managed-dependency isolation, below). Faking your own database in those tests is how migration bugs ship to production: a mock that "works" on a schema the real database doesn't have is worse than no test at all.

**Unmanaged dependencies** are external services we don't own: third-party APIs, payment gateways, email, OAuth providers, upstream webhooks. Use a **Fake** (see `02-mocking-roles.md`). They are not our contract, we can't run a real one deterministically in CI, and the network is a shared resource that violates F.I.R.S.T.'s Repeatability.

Where the provider's behavior is uncertain, write a learning test that calls the real provider and asserts what the fake assumes, because a fake can only agree with what its author believed the provider does. Keep it out of the suite the pipeline gates on. Investigate a failing learning test. Correct the fake when the failure demonstrates a mismatch with the provider's behavior. *(See: clean-boundaries)*

```
[BAD]: fake the database, real-call the third party
    beforeEach:
        userRepo = new InMemoryUserRepository()          // faking our own DB
        paymentGateway = RealStripeClient(apiKey=test)    // real third party: flaky, non-repeatable
```

```
[GOOD]: real database (isolated), faked third party
    beforeEach:
        app.db.begin()                                    // real DB, transaction-isolated
        paymentGateway.reset()                            // owned Fake of PaymentGateway interface
    afterEach:
        app.db.rollback()
```

---

## 5. The Test Harness

A Harness for application-level tests is responsible for:

1. Boot the full DI graph using the *real* module: the same wiring production uses.
2. Expose a Driver (see Drivers, below) for talking to the system.
3. Expose the managed-dependency isolation controls the suite uses.
4. Expose a static `setup(options)` constructor and an instance `teardown()`: the names this section's rules and the Managed-dependency isolation section call.

Rough shape:

```
class TestHarness:
    field app
    field driver
    field db

    static setup(options = {}) -> TestHarness:
        builder = realApp.moduleBuilder()
        for customizer in options.customizers:
            customizer.apply(builder)
        app = builder.build()
        app.start()
        return new TestHarness(app)

    teardown():
        app.stop()
```

Harness rules:

- **One instance per describe block, owned in `beforeAll` and released in `afterAll`.** Never module-global; a leaked harness leaks a connection pool, a port, and a thread.
- **Never hand-register dependencies in a test.** If a test needs a different implementation, pass an override at `setup()` time through the options channel.
- **Overrides are functional options, not flags.** Do not grow `setup(useFakeHTTP=true, useRealAuth=true, …)`. Take a list of customizers that each mutate the DI builder, with named helpers like `useFakeHTTP(fakeInstance)` or `withFxOptions(…)`.
- **Allocate ports dynamically for end-to-end runs.** Hardcoded ports break parallel test execution. The harness binds to port zero, reads back the chosen port, and the Driver reads that port from the harness.

---

## 6. Managed-dependency isolation

Use the cheapest isolation mechanism that preserves production semantics. Prefer rollback
when the application under test runs its operations on the test's transaction and commit
behavior is not under test.
Otherwise use isolated schemas or databases, unique namespaces, disposable containers,
or verified cleanup. A test that crosses processes or exercises commit behavior cannot
be isolated by a transaction visible only to the test runner.

```
[BAD]: relies on manual cleanup; flakes the first time a test crashes mid-run
    test "creates user":
        user = driver.users.create("ada")
        assert user.name == "ada"
        driver.users.delete(user.id)                     // misses this on failure → next test breaks
```

Apply an equivalent isolation primitive to every managed stateful resource: unique cache namespaces, disposable topics, or explicit reset where production semantics allow it.

Resource leakage, connection pools, ports, goroutines left dangling across tests, is a test smell (Meszaros). The harness's `teardown()` is mandatory and must close everything it opened.

---

## 7. Drivers

A Driver is the test's view of the application's public interface. HTTP endpoints, queue consumers, and public API calls are exposed through per-domain Driver classes; the test calls `driver.users.create("ada")`, not a raw transport call.

### 7.1 Shape

- A base `Driver` holds the transport client (HTTP agent, in-process router, whatever the harness wired up).
- Per-domain drivers, `UserDriver`, `AuthDriver`, `HealthDriver`, extend the base.
- An `ApplicationDriver` aggregates per-domain drivers as properties.

```
class ApplicationDriver extends Driver:
    users   = new UserDriver(this.transport)
    auth    = new AuthDriver(this.transport)
    health  = new HealthDriver(this.transport)

    static for(app) -> ApplicationDriver:
        return new ApplicationDriver(app.transport)
```

### 7.2 Operation shape

Each operation exposes a raw or error-returning method, plus a success convenience only
where the condition under Must-variants for error-free flows holds.

```
class UserDriver:
    create(name) -> User:
        response = this.createRaw(name)
        assert response.status == 201
        return parseUser(response.body)

    createRaw(name) -> Response:
        return transport.post("/users", body={ name })

    find(id) -> User:
        response = this.findRaw(id)
        assert response.status == 200
        return parseUser(response.body)

    findRaw(id) -> Response:
        return transport.get("/users/" + id)
```

Error-path test:

```
test "rejects an invalid id":
    response = driver.users.findRaw("not-a-uuid")

    assert response.status == 400
```

### 7.3 Drivers parse to public types

A Driver method takes what the contract accepts, typed as narrowly as the contract is,
since its signature is where a reader learns what to send. A high-level method returns
a typed public contract or client model, not an unvalidated response body. Return the
internal domain entity only when it genuinely is the public contract.

### 7.4 Drivers assert transport contracts, not domain content

A Driver may assert on transport-level contracts, "create returns 201 and a user shape", because that's its own contract with the test. A Driver never asserts on domain content: "the user's name was 'ada'". That's the test's job.

### 7.5 Must-variants for error-free flows

Where an error-returning operation forces repeated happy-path scaffolding, provide a
`mustX(...)` convenience. Choose either `mustX` or another success convenience; do not
grow three forms of every operation.

```
driver.users.create(name)       -> returns the user, or an error the test can inspect
driver.users.mustCreate(name)   -> asserts no error, returns the user, fails the test on error
```

---

## 8. Smells that show up at this layer

- **Mystery Guest**: test depends on data it didn't create (seeded fixtures, rows from another test). Fix: build all required state inside the test via the Driver.
- **Interacting Tests**: Test A must run before Test B. Fix: per-test isolation (transaction rollback, fake reset). Each test creates its own state.
- **Resource Leakage**: ports, pools, goroutines leaked across suites. Fix: `afterAll` teardown is mandatory.
- **Slow Test**: minutes of feedback. Fix: push the assertion down the pyramid. What part of this test actually needs a full end-to-end round-trip?
- **Erratic / Flaky Test**: passes sometimes. Fix: hunt down the non-determinism, wall-clock, random, hash ordering, network, shared global state, and inject a deterministic Fake at the seam.
- **Test Logic in Production**: `if env == "test"` branches in domain code. Fix: inject the seam properly so production and test paths are the same code.
