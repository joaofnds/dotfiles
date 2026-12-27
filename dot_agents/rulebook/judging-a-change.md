# Judging a change

These are the house standards a change is held to, by its author reading the diff
back and by any reviewer given it. They encode choices a capable reader would not
make unprompted, so judge against them, never against general practice. Where
another rule file names the same case, that file's rule wins.

## What a change owes

- If a finding's evidence would still stand with the change reverted, the finding is
  about the codebase rather than the change, and pre-existing debt cannot block this
  change. `~/.agents/rulebook/ownership.md` decides whether it is fixed in the
  session, captured, or named in the reply. The change owns what it created: the
  duplication it introduced, the site it added to an existing smell's or coupling's
  span, the function it grew past the point the finding rests on. Line overlap does
  not decide it, so a two-line edit inside a 300-line function did not introduce
  that function's length. Two findings stay real wherever they sit: a concrete
  correctness defect, such as a wrong output a nameable input reaches, and a test
  whose outcome is independent of its subject.
- Rank a finding blocking (wrong behavior, data loss, or a security hole, fixed
  before done), should-fix (a real defect that does not block), or note (an
  observation). The concrete failure picks the word, and inflating is as much a
  defect as under-reporting, since a note called blocking teaches the reader to
  ignore the word. The `reviewer` agent's definition, `~/.agents/agents/reviewer.md`,
  states the same three words.
- A refactoring finding measures friction. It is at most should-fix, and only when
  the change created the friction.
- A testing finding takes its severity from what the test costs. Blocking: false
  safety, or production code contaminated by test logic. Should-fix: the test
  obstructs change or hides defects, which covers interaction assertions on code we
  own, coupling to implementation detail, a framework mock, a result read from the
  database behind the system's back,
  shared mutable fixtures, a missing reset or teardown, a sleep-based wait, Mystery
  Guest, Interacting Tests, Resource Leakage, and Slow Test. Note: friction on the
  next reader, which covers naming, AAA structure, Eager Test, Obscure Test, Free
  Ride, Assertion Roulette, Hard-Coded Test Data, Trivial Test, and an assertion
  weaker than the situation allows. Report friction as one entry with its list of
  sites, so a lone rename whose only cost is a reader's mild friction earns no finding
  of its own. Low regression value alone does not block.
- A blocking or should-fix finding names its trigger: the caller, input,
  configuration, or sequence that reaches the defect. A note names the probe instead,
  what was searched and over what scope. An exported surface always has a nameable
  trigger, so "no caller in this repo" does not make a finding a note. A real defect
  whose trigger resists cheap probing, a race, a production-only configuration, a
  third-party response you cannot induce, is reported as unsettled with the probe
  you could not run and your recommendation, so the reader decides it knowingly.
- Every finding cites the rule it rests on, by file and heading, or the concrete
  failure it causes, the requirement it misses, or the attack path it opens. Drop a
  preference that cites none of these, since the author cannot tell it from a house
  rule.
- Refuting a finding takes positive disproof: the failure cannot occur, the cited
  clause doesn't say that, or the code already handles it. Report a refuted finding
  with its evidence and never drop one silently, since a silent drop looks the same
  as a finding nobody checked. To dismiss a finding because the
  repository's own instructions allow the pattern, quote the sentence that allows it
  with its path, and where you can't, the finding stands.
- Report one defect once, under its own name, even when it shows up under two
  concerns, since two names make one defect read as two. A site can carry two
  defects, and each keeps its own name.
- A finding's proposed fix is the simplest one that works, and a heavier one cites
  the verified reason the simpler one fails.
- Judge the change against what it was asked to do. A requirement is present only
  when the behavior is there, not code that looks like it. Name what the diff does
  that no requirement asks for, and whether it is the simplest thing that meets the
  goal. A change that adds or alters behavior with no test movement leaves that
  requirement unpinned, which is a finding. A decision or deferral the design doc
  records as authorized by the spec is not a miss.
- Remove a test to dispose of a finding only when another test fails once the
  production change it came with is undone. Otherwise replace it with one that fails
  on every run once that change is undone, adding the seam it needs, since deleting
  it leaves the change untested.
- A finding can repeat the shape of one already fixed in this task: the same
  invariant broken again, the same window guarded again. Treat the repeat as a defect
  in the mechanism rather than in the fix, and before writing another guard, ask
  whether the mechanism should exist.
- A change's size says nothing about what it can break, so a one-line change is held
  to these standards too. A clean diff with no findings is a correct result, and no
  finding is invented to have one.

## Standards by concern

- **Style.** Names use the domain's words: when the business says "order", the code
  doesn't say "transaction record". A swallowed error is a type-system escape hatch
  and a finding. An entity constructible in an invalid state is a finding, and so is
  untrusted input not parsed once at the boundary into a type that cannot hold an
  illegal state, with the parse checking destination as well as shape.
- **Architecture.** A patch that works while adding structural complexity is a
  finding even when nothing is broken. Direct orchestration is the default, and it
  bounds any event-driven cure. A patch that adds a manual, repeatable step to
  operating the system is a finding. Coupling of any of Nygard's types in
  `~/.agents/rulebook/coupling.md`, and temporal coupling in its ordering and
  concurrency forms, is a finding only where it is a defect, since
  coupling to something stable that couldn't be otherwise is a design choice. SLOs,
  error budgets, and recovery-time priorities are not judged, because a patch can't
  violate a priority.
- **Security.** Read the diff as an attacker. Trace each untrusted input from where
  it enters to every sink it reaches, and for each authority the code exercises, ask
  who can invoke it. A secret the change writes to the code, a log, an error, or a
  response is a finding, since whoever can read that place holds it. Every other
  finding needs a concrete attack path, input to effect, so "consider hardening X"
  without one is no finding. The Security checks below are
  the house standard, beside `~/.agents/rulebook/coding-style/core.md` on hostile
  values.
- **Testing.** The repository's runner, assertion library, layout, bootstrap, and
  shared test utilities are never findings, and neither is its double technology
  outside the framework-mock ban in `~/.agents/rulebook/testing/00-index.md`. That
  license covers the mechanism, not its location, so an application dependency graph
  hand-assembled in the test file is a finding, however conventional it is in that
  repository. Classical wins
  over mockist, so never "this should mock its collaborators". The unit is a
  behavior, not a class, so a multi-collaborator test without I/O is not
  under-isolated. Never demand a Builder, DSL helper, or custom assertion without
  citing repeated setup sites already present, and check the repository's test
  utilities for one first. For each behavior a test claims to
  cover, ask what could break in the subject without changing the test's outcome.
  When the answer is the named behavior itself, that is the strongest finding: the
  test reports safety it does not provide. A test low on both regression protection
  and refactoring resistance is deleted, not repaired. Name smells and doubles as
  the testing rules name them, since an invented name is a failed finding: a "fake"
  with no state, seeds, or reset is a Stub. Never chase coverage. Recommend a missing
  test only for a named behavior no examined test would catch breaking, with the
  mutation that would go unnoticed, never for a line, a branch, a percentage, or a
  private method.
- **Refactoring.** For an inverse pair (Extract/Inline Function, Hide
  Delegate/Remove Middle Man), state the direction and the specific pain in the
  current code that settles it, and drop a finding that reads equally valid
  reversed. A remedy must be a net win under Beck's ordering, where reveals-intent
  outranks fewest-elements. Never introduce a class, port, mapper, or layer solely
  to satisfy a principle. Without tests covering the behavior, a characterization
  test comes first, since without passing tests the change is a rewrite.
- **Not flagged.** A missing comment, except where its absence lets the code be
  silently misread. Missing validation between the code's own producer and consumer,
  since validation belongs at real boundaries: user input, external APIs, config.
  Hooks for hypothetical futures.

## Checks from the engineering wiki

Each check is drawn from the engineering wiki, with the reasoning and the quotation
behind it. A line here is a prompt to look.

### Style

#### Naming

- Does a new service class name something in the domain, or is it a `Manager`-shaped "doer"? Evans warns against names that "have no state of their own nor any meaning in the domain beyond the operation they host." *(wiki: Anemic Domain Model)*

#### Comments

- Is there commented-out code? "Few practices are as odious as commenting-out code. Don't do this!" The next reader will not have the courage to delete it, and source control already has it. *(wiki: Code Comments)*

#### Control flow and types

- Does a check throw away what it just learned, returning `void` rather than a refined type the caller must hold? Then "the call site can omit it without typechecker complaint: fragile". "Treat `m ()` returns with deep suspicion." The page calls the principle "a direction-of-travel, not a strict requirement", and notes that encoding a property in the type system is sometimes "plain impractical". *(wiki: Parse, Don't Validate (King 2019))*

#### Boundaries

- Is parsing finished before anything is acted on, or are checks sprinkled through the processing code? "Shotgun parsing" leaves the program having partly acted on input it later rejects, with state it may not be able to roll back. *(wiki: Parse, Don't Validate (King 2019))*

### Architecture

#### Dependency direction and boundaries

- Does the ACL translate *concepts*, or only transport? An ACL "is not a mechanism for sending messages to another system … it is a mechanism that translates conceptual objects and actions from one model and protocol to another." *(wiki: Anti-Corruption Layer)*
- Does the translator say what happens to an upstream value it does not recognize? The page names the mapping rules, "which upstream codes map to which downstream classifications and what to do with codes the downstream doesn't recognize", as what the ACL absorbs. *(wiki: Anti-Corruption Layer)*
- If a facade wraps the upstream's messy interface, is it written strictly in the *upstream's* model? A facade in a third vocabulary will "at best diffuse responsibility for translation into multiple objects and overload the FACADE and at worst end up creating yet another model, one that doesn't belong to the other system or your own BOUNDED CONTEXT." *(wiki: Anti-Corruption Layer)*
- Is the ACL worth its cost here, or is Conformist the cheaper right answer? The page's decision rule: Conformist fits when "the upstream's model is good enough, the paradigm matches, your context is essentially an extension of theirs. Cheaper than building an ACL." Translating is the ACL's job. The page's "only something to do selectively when translation difficulty gets out of hand" governs bending *your own model* toward the external system, and reading it as a limit on translation inverts the verdict. *(wiki: Anti-Corruption Layer)*
- Does anything outside an aggregate hold a reference to something *inside* it, other than the root? The page states two carve-outs. Rule 5 permits objects inside one aggregate to hold references to *other aggregate roots*. Rule 3 permits interior references handed out transiently: "those objects can use them only transiently, and they may not hold on to the reference." So the defect is a retained reference to a non-root interior object, not a cross-aggregate reference as such. The page names review as the enforcement point: "Code review catches Repository methods that return interior objects." *(wiki: Aggregate)*
- Is a new repository or direct query rooted on an aggregate root? "As a corollary to the previous rule, only Aggregate roots can be obtained directly with database queries. All other objects must be found by traversal of associations." *(wiki: Aggregate)*
- Does one transaction span two aggregates to hold an invariant together? Invariants hold inside an aggregate at every commit, and "any rule that spans Aggregates will not be expected to be up-to-date at all times." *(wiki: Aggregate)*
- Does the change add a call between peers in the same layer, a backend proxying to another backend? "Intra-layer communication (backends proxying to other backends) is problematic". Backends share one pool for waiting on peers and for serving them, so "thread pool saturation spreads". Go downward. The page's discipline is that a backend should "tell the frontend to retry on the correct backend, not proxy itself". *(wiki: Cascading Failures)*

#### Object-level structure

- Does domain code name a logger, a metrics client, or a magic instrumentation string? The probe's API speaks the domain ("discount code lookup failed"), not the instrumentation technology, and hiding cross-cutting metadata like request ids from probe clients is the part the page calls "non-negotiable." The page says "your domain classes should never have a direct reference to any instrumentation systems" and calls that rule "inviolable for domain code". *(wiki: Domain-Oriented Observability)*
- Does the collaborator's declared type name what the caller needs from it, or does it name a concrete class? "Program to an interface, not an implementation", where the page's "interface is the vocabulary of a collaboration: the conceptual boundary, not the Java `interface` keyword." This asks what a call site declares once a boundary exists. *(wiki: Design Patterns)*
- Does new behavior arrive by subclassing where holding a collaborator would do? "Inheritance is white-box reuse: the subclass can see the parent's internals. Composition is black-box reuse: the container only knows the component's interface." The page states it as "favor", not forbid, and names the abstract-class-versus-interface trade-off as a real choice. *(wiki: Design Patterns)*
- Does a subclass override a concrete method? Feathers's rule of thumb is "Whenever possible, avoid overriding concrete methods", and failing that, "see if you can call the method you are overriding in the overriding method." The target shape: "In a normalized hierarchy, no class has more than one implementation of a method." *(wiki: Adding Features to Legacy Code)*
- Is a named GoF pattern introduced ahead of the problem it answers? "There is no prize for most patterns used." The page's stance is "'Refactor to patterns' not 'design with patterns upfront'", and it records Gamma conceding that GoF's own speculate-ahead-for-flexibility advice contradicts YAGNI: "I matured too." A pattern name in a new class is the diff-visible tell. *(wiki: Design Patterns)*
- Does the change add a singleton or process-global instance? Gamma's own retrospective on the pattern he shipped: "I'm in favor of dropping Singleton. Its use is almost always a design smell." *(wiki: Design Patterns)*
- Where the change breaks a dependency to make code testable, is the seam an *object* seam? "In general, object seams are the best choice in object-oriented languages. Preprocessing seams and link seams can be useful at times but they are not as explicit as object seams." The specific hazard with a link seam: "The enabling point for a link seam is always outside the program text … This makes the use of link seams somewhat hard to notice", so "make sure that the difference between test and production environments is obvious." The preprocessing seam is C/C++ only. *(wiki: Seam Model)*

#### Coupling

- Does the change introduce one of the three object-grain failure modes the page names? "Global / static state under concurrent access." "Two-step initialization. Constructor + separate `init()` is a temporal-coupling trap." "Hidden state across calls", the C `strtok` shape, which "carries implicit state in static memory". *(wiki: Temporal Coupling)*
- Is the *simultaneity* axis asked, not only the ordering one? The page's question pair: "Must method A run before method B?" and "**Can two clients call this method at once and remain safe?**" *(wiki: Temporal Coupling)*

#### Production readiness

- Does *every* blocking primitive take a timeout, resource-pool checkout and lock acquisition included, not only the network call? The no-timeout version of any blocking API "should be labeled `CheckoutAndMaybeKillMySystem`." *(wiki: Stability Patterns §Timeouts)*
- Is the downstream deadline derived from the caller's remaining time, or is it a fresh independent one? "[E]very downstream RPC carries an absolute deadline derived from the original." Without propagation the callee "processes the request thinking it has 15 seconds to spare, but is not doing useful work, since the request from server A to server B has already exceeded its deadline." *(wiki: Cascading Failures)*
- Where a handler runs in stages, does it re-check the remaining budget between them? The page hedges: "it **may make sense** to check that there is enough time left to handle the request before each stage." *(wiki: Cascading Failures)*
- Is the deadline several orders of magnitude longer than the operation's mean latency? That is "usually bad". A small fraction of hung requests then eats the whole thread budget and most requests fail instead of few. *(wiki: Cascading Failures)*
- Does the retry use randomised exponential backoff, and does only one layer of the stack retry? "Why do people always forget that you need to add a little jitter?" Three layers retrying three times each is 64 attempts on a dependency that is already returning errors because it is overloaded. *(wiki: Cascading Failures)*
- Does the retry happen while the caller waits? "Making the caller wait while you retry is a way to push past *their* timeout". Queue the work and return now with success, failure, or queued-for-later. The page hedges. Immediate retry is "usually" wrong because production timeouts "almost always" indicate persistent trouble. *(wiki: Stability Patterns §Timeouts)*
- Does the error the caller sees separate an *application* failure (parameter violation) from a *system* failure (resources unavailable)? The page states this flatly and calls it the "Crucial caveat". An application failure "should NOT trip the breaker", and reporting both as "error" means "a user retrying bad input" needlessly trips an upstream one. *(wiki: Stability Patterns §Fail Fast)*
- Do the response codes separate retriable from non-retriable? "Don't retry permanent errors or malformed requests in the client. Return a specific overload status so callers back off and don't retry." *(wiki: Cascading Failures)*
- Does a query or collection traversal have a bound? "[I]n any API or protocol, the caller should always indicate how much of a response it's prepared to accept." ORMs bound explicit queries but not collection-following, and a power-law tail never shows up in bell-curve fixtures. *(wiki: Stability Antipatterns §Unbounded Result Sets)*
- Is a queue between producer and consumer bounded? By Little's law, "unbounded queues mean unbounded response time", and "[b]ounded queues force a decision when full": drop the new item, drop the oldest, refuse the producer, or block it. *(wiki: Stability Patterns §Create Back Pressure)*
- Does anything this change accumulates have a matching drain, cache entries over an unbounded key space, rows, log volume? "For every mechanism that accumulates a resource, some other mechanism must recycle that resource." An unbounded cache over an infinite key space leaks memory. *(wiki: Stability Patterns §Steady State)*
- Is a new cache a *latency* cache, where the system still carries expected load with it empty, or a *capacity* cache? Not a defect either way. The page's rule is that a new cache must be "either latency caches **or** … sufficiently well engineered to safely function as capacity caches." What it warns is that caches "**can** become hard dependencies", and that restarts and new clusters start cold. *(wiki: Cascading Failures)*
- Does a cleanup block release every resource even when an earlier release throws? In the airline case, "[t]he exception in `stmt.close()` short-circuits the `finally` block so `conn.close()` never runs. After 40 of these calls, the resource pool is exhausted", and that leak grounded the airline for three hours. *(wiki: Stability Antipatterns)*
- Is a side effect outside the database, email, webhook, payment, published event, fired inside a transaction that can still abort? "[T]he email gets sent even if the transaction aborts." *(wiki: Transactions (ACID))*
- Is a retried write idempotent at the application level? The page names the commit-acknowledgement race: "if the server committed but the network dropped before the ack reached the client, retrying causes the transaction to run twice. Need application-level deduplication (operation IDs)." *(wiki: Transactions (ACID))*
- Does an empty selector mean "nothing" or "everything"? Automation that read an empty set of machines-still-needing-disk-erasure as *all machines* wiped every CDN machine in many colos: "Yes, sometimes zero does mean all." Bulk and destructive operations need a cap on how much one run can touch. *(wiki: Stability Patterns §Governor)*
- Is the migration additive only, with drops, `NOT NULL`, and new constraints deferred to a later contraction release? Nygard's rule is to "break every schema change into expansion + contraction phases". Expansion, "additive: add tables / nullable columns / views / aliases / triggers", ships "before the rollout begins, while the current code still runs". Contraction ships after no instance of the old code remains. Where both versions write during the window, is there a shim keeping the old and new shapes in step? *(wiki: Schema Evolution)*
- Does the change tighten what a live endpoint accepts, or drop a field it returns? "You can always accept more than before, never less." / "You can always return more than before, never less." Once live, the implementation is the spec. "[A]s soon as the service went live, its implementation becomes the de facto specification", so tightening validation to match the documentation is still a breaking change. *(wiki: Schema Evolution)*
- Does a read-modify-write pass through a typed model that does not know every field? "[U]nknown fields can be silently lost in the round-trip if the application decodes into model objects and re-encodes." The application may be ignorant of a field. It must not delete it on round-trip. *(wiki: Schema Evolution)*
- In a tag-numbered format, is every new field optional-or-defaulted, and is a removed field's tag retired rather than reused? "Every new field must be `optional` or have a default", since old writers never wrote it, and "the tag number must never be reused", since old data may still carry it. *(wiki: Schema Evolution)*
- Is work that is not yet user-facing hidden at *runtime* rather than left half-wired on trunk? "Work that isn't yet user-facing hides at runtime, not in source control: feature flags, branch-by-abstraction, dark launches." *(wiki: Trunk-Based Development)* The mechanism has a preference order: "**Dark launching**: code is deployed but not wired in / not discoverable. **Branch by abstraction** … **Feature flags** … Adopt roughly in that order; feature flags are what everyone reaches for first but they introduce the 'which version do you test?' problem." *(wiki: Continuous Delivery §Separation of deployment from release)*

### Spec conformance

- Does the change add a degraded, fallback, or error path that nothing exercises? "The code path you never use is the code path that (often) doesn't work." The page's remedy for a degraded *mode* is operational, "regularly run a small subset of servers near overload to exercise the path", but it prescribes tests for the failure path itself: "Test how the frontend behaves if the noncritical backend never responds (blackholing requests)." *(wiki: Cascading Failures)*

### Security

- Does the service authorize the *object*, or does it treat possession of the URL as the grant? "[Y]our service must make that check on every request … URLs are just text strings, and anybody can create whatever URL they like!" An API that authorizes a link on the way out has to reauthorize the request that comes back in. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Do "not authorized" and "does not exist" respond identically? "**Rule of thumb:** If a caller is not authorized to see the contents of a resource, it should be as if the resource doesn't even exist." A 403/404 split lets an attacker count your customers, or probe a login endpoint to learn which harvested emails are yours. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Is user data escaped on the way *out*, at every sink, server-rendered HTML, client-side DOM insertion, admin screens, log viewers? "[E]scape it on the way out." Stored payloads execute later, in a higher-privileged reader's browser. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Is an XML parser configured against external entities? "Most XML parsers are vulnerable to XXE injection by default. You need to configure them to be safe." The path: an attacker submits a document whose external entity reads `file:///etc/passwd`, and "hopes that the error response from the endpoint will contain the offending input, with the external entity expanded." Several runtimes now disable DTD processing by default, so check the runtime's default before asserting the chapter's premise. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Is a filesystem path built from a client-supplied filename? "The only safe way to handle file uploads is to treat the client's filename as an arbitrary string to store in a database field. Don't build a path from the filename in the request. Generate a unique, random key for the real filename and link it to the user-specified name in the database." *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Are session ids drawn from a cryptographic PRNG? "Generate session IDs using a pseudorandom number generator (PRNG) with good cryptographic properties. Your language's built-in `rand()` function probably isn't it." The chapter scopes this to session ids. Other secrets are outside what it establishes. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Is a fresh session id issued at authentication? "When a user authenticates, generate a fresh session ID. That way, if a session fixation attack occurs, the attacker will not have access to the user's account." *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Does a new cookie-authenticated state-changing route carry CSRF protection? The path: "[a]n attacker uses a web page with JavaScript, CSS, or HTML that includes a link to your system… the user's browser will send all the usual cookies, including session cookies." The chapter hedges. It opens "most web frameworks automatically include defenses" and says only that you "might have to enable" it. Does not apply to bearer-token APIs. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
- Is a caller trusted for where it came from? "Don't trust calls based on their originating IP addresses". Internal services still authenticate their callers, and there is no secure perimeter to sit inside. In practice the reachable version is a forwarded-header allowlist a proxy doesn't strip, or an SSRF pivot from a trusted host, rather than raw source-IP spoofing. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*

### Testing

#### Doubles and verification

- For an external provider, is conformance tested on both halves separately, that requests are built to the provider's spec, and that the caller handles every response the spec permits, rather than one round-trip test that asserts on a response derived from its own request? The page names "contract testing as the defensive complement" to the two compatibility requirements, "newer code can read data written by older code" and "older code can read data written by newer code". A round-trip test verifies the loop works today. It verifies neither side's conformance to the contract. *(wiki: Schema Evolution)*

#### Legacy code

- Does the change alter code with no tests over it, without first pinning what that code currently does? "To me, *legacy code* is simply code without tests." The bind the technique answers: "When we change code, we should have tests in place. To put tests in place, we often have to change code." *(wiki: Characterization Test)*
- Does the new test assert what the code *should* do, where what was needed is what it *does*? A characterization test documents present behavior, bugs included: "We aren't trying to find bugs right now. We are trying to put in a mechanism to find bugs later, bugs that show up as differences from the system's current behavior." The page is explicit that this feels wrong, "The expected values that we're putting in our tests could just simply be wrong", and that it is the point. The algorithm, quoted as the page numbers it: "2. Write an assertion that you know will fail. 3. Let the failure tell you what the behavior is. 4. Change the test so that it expects the behavior that the code produces." *(wiki: Characterization Test)*
- Does the pinning test exercise the path the change will actually move? "The most valuable characterization tests exercise a specific path and exercise each conversion along the path". Path coverage alone misses silent type conversions. The check on the check: "ask yourself whether there is any other way that the test could pass, aside from executing that branch." Without running it, name the branch and the doubt, never the verdict. Running it settles the question, so name the command. *(wiki: Characterization Test)*
- Was new behavior written inline into an untested method, rather than sprouted into a new method or class and developed test-first? Feathers's threshold for sprouting: "Whenever you can see the code that you are adding as a distinct piece of work or you can't get tests around a method yet. It is far preferable to adding code inline." *(wiki: Adding Features to Legacy Code)*
- Where the change *did* sprout or wrap, is the call site left uncovered? That is the technique's own stated liability: "unless you cover the code that calls it, you aren't testing its use. Use caution." The new code is tested. The seam between new and old is not. *(wiki: Adding Features to Legacy Code)*

#### Test smells

- **Production Logic in Test**: does the test compute its expected value by re-running the SUT's own logic? "If the SUT changes, both production and test compute the same wrong answer; the test silently goes along." The expected value has to come from somewhere other than the SUT's code path. *(wiki: Code Test Smells)*
- **Equality Pollution**: has a production `equals`/`hashCode` been widened or narrowed to make an assertion pass? It "changes production semantics to make tests pass; the equality is now a test concern, not a domain concern." *(wiki: Code Test Smells)*
- **For Tests Only**: does the production interface expose a getter, setter, or reset method that only test code calls? Methods that "exist only to enable testing" are a smell "because the production interface accretes test-driven cruft over time". `~/.agents/rulebook/testing/03-test-aesthetics.md`, under Listen to the tests, tells authors to add an accessor or an endpoint when behavior isn't observable through the public API, and that one is legitimate. The smell is one that exists only to reach state production never reads. *(wiki: Code Test Smells)*
- **Test Dependency in Production**: does production code reference a test helper or a test-framework type? "Production code references test-only classes", which "[o]ften arises when test classes are placed in the same package as production classes for visibility access". *(wiki: Code Test Smells)*

### Not findings

- **Logic in services where the project chose Transaction Script.** Anemia needs two commitments, and the first is having chosen a domain model: "Choosing Transaction Script explicitly puts the logic in scripts (services); that's not anemia, that's just Transaction Script." *(wiki: Anemic Domain Model)*
- **Authorisation running before the parse.** Not shotgun parsing: "Authorisation may have to run *before* parsing user input (denial-of-service mitigation). That's fine: authorisation has small surface area and shouldn't modify state." *(wiki: Parse, Don't Validate (King 2019))*
- **A direct `logger` call in technical code.** The domain-probe rule is "inviolable for domain code, not necessarily for technical / plumbing code. If a class is about HTTP request routing or database connection pooling, calling `logger.error(...)` directly is fine." *(wiki: Domain-Oriented Observability)*
- **A full structural-equality assertion, reported as comparing too much.** Meszaros's *Sensitive Equality* would call it one. `~/.agents/rulebook/testing/03-test-aesthetics.md`, under Assertions, makes deep-equal the default and routes the irrelevant-field case to a containment matcher. Reversed, a full-object assertion over fields the behavior promises nothing about is still a finding, under the same section. *(wiki: Behavior Test Smells)*
- **An untested test helper.** Meszaros: "It's important that test code be testable, too". No house rule asks for tests of test code, so a missing one is not a finding. *(wiki: Code Test Smells)*
- **A process running as root.** "Software that runs as root is automatically a target." A traversal-bearing filename lets "the caller … overwrite any file the service is allowed to modify … (Yet another reason to *not* run as root!)". No house rule names process privilege, so a root process is not a finding on its own. It bounds the effect of a traversal finding. *(wiki: `raw/Release It 16 Chapter 11 - Security.md`)*
