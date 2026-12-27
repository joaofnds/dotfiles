# Coding Style & Architecture Manifesto

When a principle's background matters, query the wiki through `using-the-wiki.md`.

**On conflict, the more specific rule governs.** Among the files here, the language file wins
over this one, which wins over `engineering.md`, which wins over `coupling.md`. On anything about
tests, `testing/00-index.md` and its modules win over all four, including `coupling.md`'s
test-shaped symptoms. The repository's own `AGENTS.md` or `CLAUDE.md` wins over every file here,
tests included, and so do its conventions where other people review the code. Suggest the better way
in the reply instead. Say which rule you set aside and why, and quote the rule that outranks it from a
file you opened this session, since a precedence claim from a file you did not read settles
nothing. When no file states the winner, say so and ask, and never infer an order.

Apply these patterns in proportion to demonstrated domain and integration complexity.
Preserve established project structure, dependencies, and idioms unless they conflict
with an explicit house rule below or the task changes them. Do not introduce classes,
ports, mappers, DI, or messaging solely to satisfy this document.

## 1. Core Philosophy & Mindset

- **Simplicity, by Beck's four criteria.** Passes the tests, reveals intent, no duplication, fewest elements: *in that order*. Minimality is the **fourth** criterion, not the first; a system that is minimal but unreadable is not simple. *(See: beck-s-four-rules-of-simple-design, simplicity-vs-ease, incremental-design)*
- **Boring control flow.** Plain `if`/`else`, loops, early returns over clever expression-level tricks. If a piece of code needs a comment to explain *what* it is, it's too clever: rewrite it simpler.
- **Centralize control flow when splitting a function.** Branching is the part a reader must
  hold in their head, so keep it in one place: the parent keeps the `if`/`switch` statements
  and the loop-and-dispatch shape; helpers take the non-branchy work, receive values, and
  return results. A helper that takes a flag telling it which path to run has inherited
  control flow the parent should have kept. This governs one decomposition; the same dispatch
  duplicated at several sites is the Repeated Switches smell, routed by
  `refactoring/00-index.md` §Smell → candidate refactorings.
- **Guards start at their strictest.** When creating a project or adding a compiler, type
  checker, linter, or formatter to one, enable its strictest setting (`"strict": true`, the
  strictest preset) before code lands under it; every line written under a loose guard becomes
  an argument against tightening it later.
- **Own every generated line.** Read and understand every line of generated or AI-produced
  code before it lands, because interwoven code becomes yours to maintain.
- **Blank lines are a method's paragraph breaks.** A body reads as blocks of one thought each,
  separated by exactly one blank line; none sits inside a block. One break is mandatory at any
  length, after a guard clause or early return. Past two statements, break also between
  deriving values and acting on them, between two independent effects, and before the
  statement that produces the result. A body of two statements or fewer takes none of those
  three. This applies to methods you wrote or restructured in this task; a one-line edit
  does not open a spacing pass (*Surgical execution*, below). Gather related lines
  before separating the groups
  (`slide-statements.md`): a block that comes out with a name you can say is
  an Extract Function you had not spotted. When you cannot say where one block ends, the method has
  no steps yet: that is a design finding, not a spacing one. Test bodies mark the same boundaries
  under their Arrange/Act/Assert names, with their own collapse rule
  (`03-test-aesthetics.md` §Three visible phases, and `03-test-aesthetics.md` §Collapse when trivial).
- **Comments default to zero.** Write code and config without comments, and without doc blocks on declarations. This holds in files that are already commented, since the comments there are not a convention to match unless other people review the code. A comment is the exception, and the test for it is *not* "is this a *why* or a *what*": a *why* comment is usually still noise. The test is: **will this code be misread or silently broken without it?** Before writing any comment, exhaust three moves: (1) a clearer name, (2) a smaller/extracted function, (3) move the rationale to the design record (README / ADR / PRD). A comment survives only when all three fail *and* the code reads as removable-but-isn't: then it states the consequence of removal, nothing else. A reason the code would be silently broken without has to stay in the project, by one of those moves or by that comment, since the next reader opens neither the commit message nor the reply. When unsure, omit; assume the reader wants no comment. **Never comment to explain your edit.** A note about what the code replaced or why you chose it is about the change, not the code. It goes in the commit message, which is where the reader looks for it. This applies to every file you touch, not just source: config, data, and YAML frontmatter get no explanatory comment either, and before typing one, confirm the format even has comments: JSON does not. *(See: code-comments)*
- **Move understanding from your head into the code.** Renaming and extracting are how the persistence happens: your head is volatile storage. *(See: refactoring-fowler-2018)*
- **Never the `Impl` suffix.** `FooImpl` is forbidden: a non-name that says nothing. Name a class for what it *is*: the technology, strategy, or source (`SlackNotifier`, `OtelProbe`, `PostgresUserRepository`). If the only thing distinguishing the class from its interface is "the implementation," you haven't yet understood what makes it distinct.
- **Test first.** Write the failing test before the implementation, then follow the loop in `testing/00-index.md` under Foundational vocabulary.
- **Surgical execution.** Keep the task's commit to what the task needs. Fix a defect you meet in adjacent code under `~/.agents/rulebook/ownership.md`, in its own commit. Name a better approach or a tempting cleanup outside the task's own work, as `ownership.md` defines it, in one sentence in the reply and carry on, since editing files the task didn't call for, without saying so, is how one fix becomes an unreviewed refactor. Capture one only when it is a line of work of its own, as `~/.agents/AGENTS.md` §Ownership defines it. Never refactor for looks, and remove the imports your change orphaned.
- **Leverage the type system.** Use it to its fullest. Avoid escape hatches that bypass compile-time checks: which token is an escape hatch is per-language, so take the list from the language file rather than assuming it transfers. Don't sniff fields on opaque values to guess the type: that is a runtime cast in disguise. Use real classes with `instanceof` (or the language's equivalent), or parse with a schema validator at the boundary. If the compiler is unhappy, the upstream type is wrong: fix it there.
- **A type tells the truth about the values that reach it.** Make it as narrow as what can arrive, since a catch-all or a bare string leaves the reader to find out what you already knew. Never let it claim more than holds, since a caller will rely on the claim. Give a shape that two parts of the code share a name of its own, so both read the same type.
- **Don't defend against your own code.** When you control both the producer and the consumer of a contract, enforce it at the type/schema level: don't add fallback branches that "handle the case where X is missing" when *you* decide whether X is provided. Iterative design leaves these branches behind ("schema is optional for now"); they become the silent path where bugs hide as the code evolves around them. Make the contract mandatory and delete the fallback.

## 2. Architectural Principles & Layering

For applications with meaningful domain or integration complexity, use **Domain-Driven
Design** and **Hexagonal Architecture** to keep boundaries explicit and dependencies
pointing inward. DDD here means the ubiquitous language first, learned from the domain's
experts, with the tactical patterns only where the domain's complexity earns them. Dependencies
point inward: domain depends on nothing; use cases depend on domain; adapters depend
on use cases. Simpler programs may use simpler structures when contracts and testability
remain clear. *(See: hexagonal-architecture, clean-architecture, layered-architecture-ddd, domain-driven-design)*
A DI lookup key is not the *type* arrow these describe. Where a language file has the consumer name its
adapter as a DI token (`typescript-javascript.md` §Framework-Agnostic Constructors), the token is a lookup key: the consumer touches
no member of the adapter, and the compiler checks only the port. Report a backward arrow when the type
points the wrong way, not when the container's lookup key does: the load-time module edge this creates
is an accepted cost, recorded there. That edge is a deliberate accepted coupling, not a defect: report it
under no lens: not dependency direction, and not `coupling.md`'s Operational or Developmental types. A
dependency *cycle* it produces is still reportable.

### a. Domain Models / Entities

- **Pure structural types** encapsulating business logic and core data. Standard attributes + behavior. No raw database schemas, framework specifics, or wire formats leak in. Lightweight framework annotations are acceptable if they don't introduce heavy coupling. *(See: entity-ddd, domain-model)*
- **Behavior lives with data.** An entity that holds attributes but no behavior is the **anemic domain model**: getters and setters with the real logic in services. Per-aggregate behavior belongs on the aggregate; the repository persists, the service orchestrates. Enforce a business rule in code, where ordinary unit tests reach it, never first in a database trigger or stored procedure. Move one into a trigger or procedure only when measured performance needs it, such as a load test or a slowdown seen after deploy. *(See: anemic-domain-model)*
- **Explicit construction.** Entities map properties explicitly: never bulk merges or reflection-based assignment. Prevents unexpected payload parameters or persistence-layer fields from leaking into the domain.
- **Construction from canonical props only.** An entity's constructor takes the canonical domain shape: never a DB row, HTTP body, or wire payload directly. Each source translates into canonical properties at its boundary. Extract a source-specific mapper only under the criteria in Data Transformation, below. (Active Record's failure mode is precisely this coupling collapse: refactoring either the object or the schema means the other has to follow.) *(See: active-record, anemic-domain-model)*

### b. Application / Business Logic (Services / Use Cases)

- **Orchestrators of business rules.** Consume parsed and validated inputs (see Safe parsing at boundaries, under Infrastructure & Adapters below), execute the core logic, delegate I/O or side-effects to abstracted dependencies (Repositories, External API clients). The Application layer coordinates; it does *not* contain domain logic. *(See: application-services, domain-layer)*
- **Authorization is a boundary concern.** Whether this caller may perform this operation is resolved before the use case runs, in one place per route group: not re-derived inside domain logic and never left to the view. A use case that checks permissions has taken a second responsibility, and it will drift from the edge that checks them too.

### c. Infrastructure & Adapters (Repositories / External APIs)

- **The client defines the contract.** A port is a Separated Interface: it lives with the client that declares what it needs, not with the implementation that satisfies it, which is what makes the adapter depend on the port and never the reverse. Client count and locality decide where: one client, or several inside one package, puts the interface there; several *unrelated* clients, or a contract neither side owns, puts it in a third interface-only package. That test is re-run when a second consumer appears, not answered once. Don't extract a port at all until you need to break a dependency or substitute an implementation: a test that needs a Fake is that need; an interface per class is overhead, not design. *(See: separated-interface, dependency-inversion-principle)*
- **Framework-agnostic constructors.** Don't tie constructors to the DI framework. Constructors accept pure dependencies (parsed primitives or specific interfaces). Use factory methods or DI module declarations to adapt the framework's container into the clean constructor. You should be able to construct objects in tests without the full DI container. *(See: dependency-inversion-principle)*
- **Defensive networking.** Bound external calls with deadlines or cancellation. Translate native failures into stable application or port errors; use domain errors only for domain outcomes. *(See: release-it-nygard-2018)*
- **Safe parsing at boundaries.** Treat the edges as strictly untrusted. Use schema validation for environment configuration, incoming request payloads, and outgoing external responses. Never let raw, unvalidated external data cross into the domain. Parse external data once, at the edge, into a type that cannot hold an illegal state, so nothing inside re-checks it. A value can satisfy its schema and still be hostile: a well-formed URL that resolves to link-local or internal address space, a valid relative path that escapes its root. Shape is not destination; validate both. *(See: clean-boundaries)*

### d. Data Transformation (Mappers / DTOs)

- **Stateless, non-mutating translators between boundaries.** Same inputs yield same outputs; input objects are never modified in place.
- **Anti-Corruption Layer at integration boundaries.** Don't let external models contaminate yours. Extract a mapper when translation is non-trivial, reused, independently tested, or protects the domain from an external model; a small local pure conversion is fine otherwise. *(See: anti-corruption-layer, data-object-anti-symmetry)*

### e. Error Translation at Boundaries

- **A thin translation layer between infrastructure and application errors.** Repositories and adapters translate ORM, HTTP, and driver failures into stable port errors. Business logic never handles infrastructure-specific types directly. Domain errors remain reserved for domain outcomes. *(See: clean-boundaries)*

## 3. Code Construction & Decoupling Patterns

- **Tell, Don't Ask.** Tell objects what you want done in terms of the *role* the neighbor plays; don't ask for their internals and decide for them. The corollary to the Law of Demeter and the antidote to feature envy. Querying values, collections, and factories is fine: the rule applies to objects with identity and behavior, not to values. *(See: coupling, growing-object-oriented-software-guided-by-tests)*
- **One shape per class.** A data structure exposes data and carries no behavior. An object hides data behind behavior. A class that does both is the worst of both, and its callers split into camps that break its invariants. Field chains through plain data structures are normal access, not a coupling violation.
- **Don't return null, don't pass null.** When absence is normal flow, return an empty collection or a special-case object. When absence is exceptional, throw or return a domain error. A null argument is a bug at the call site.
- **Event-driven integration across domains when the requirement calls for it.** Use events or messaging for asynchronous delivery, independent ownership, or decoupled evolution. Prefer direct orchestration when immediate consistency and one owner make it simpler. *(See: event-sourcing, responsibility-layers)*
- **Control non-deterministic side effects.** Pass clocks, timers, network clients, and
  random or ID generators in as arguments as soon as behavior depends on them, because a
  test of that behavior otherwise has to wait in real time or accept whatever value it
  gets, and a direct call left in place has to be found and changed once a test needs
  control. A timer is anything that schedules work for later. That dependence is the
  need the port rule under Infrastructure & Adapters waits for, whether or not a test
  has asked for a Fake yet. Whichever task first injects each of them into a project also
  replaces every other direct call to the replaced global outside the real implementation
  that wraps it, because a direct call left in place escapes the tests' control without
  failing any test. The program's wiring hands in the real collaborator, and tests hand in
  a deterministic Fake. The class that uses it never builds its own in a default argument
  or a factory method, because a class that can fall back to the real one uses it wherever
  a caller leaves the argument out, and no test fails. Put a rule about elapsed time, such
  as a cooldown or an expiry, in a class of its own that takes the clock, and pass that
  object to the code the rule gates, because the arithmetic of start, duration and elapsed
  is then written and tested once and the gated code only asks whether the rule is in
  force.
- **Probe / instrumentation pattern when needed.** Introduce a `Probe` port only when
  business-level observability must remain independent of an adapter. Keep generic
  infrastructure telemetry at the adapter boundary.
- **Put domain behavior with the model it governs.** Use a class, value object, module, or pure function according to the language and required state; avoid service objects that manipulate anemic records. *(See: anemic-domain-model)*
- **Generic utilities carve-out.** Truly generic utilities (`clamp`, `slugify`, pure math) may be shared. Domain-specific computations stay with their domain even when implemented as pure functions.
- **Inject side-effecting or replaceable dependencies.** Constructor injection exposes I/O and runtime collaborators. Pure stateless helpers may be called directly; wrapping them adds a seam without adding control. *(See: dependency-inversion-principle)*
- **Pass meaning-selecting options explicitly.** Where an option or flag controls how the
  callee *interprets* an argument, a parse or evaluation mode, a format, a protocol, state it
  at the call site even when the default is the value you want: an omitted mode is
  indistinguishable from an overlooked one, and a changed default silently rewrites what the
  call does. Tuning knobs (sizes, retries, buffers) stay at their defaults until a requirement
  sets them; deadlines on external calls are already mandatory (*Defensive networking*, under Infrastructure & Adapters).
- **A call must not compile with its arguments transposed.** Where adjacent parameters carry
  domain values of one type (two IDs, two amounts, `transfer(from, to string)`), give the call
  site a label: a parameter object, or a distinct type per role. Dependencies with unique types
  (a DB handle, a logger) stay positional, and so do generic helpers whose order is the
  convention (`clamp(v, lo, hi)`, `divCeil(n, d)`).

## 4. Generated files

Treat generated files (Swagger clients, DB schema types, GraphQL codegen, mock files) as read-only. Never edit one by hand. Re-run its generator.
