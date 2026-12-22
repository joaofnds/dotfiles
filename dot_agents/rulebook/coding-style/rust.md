# Rust Coding Style

Language-specific preferences for Rust projects. Read the generic `core.md` first for universal principles.

When this file and the project's code leave open a choice that is costly to reverse, read how
two or three of jj, rust-analyzer, ripgrep, cargo, tokio and rustls handle it, and take what
most of them do. Take no guidance from them on size, which this file sets.

## 1. Size and Layout

- **A function fits in 50 lines.** Set `too-many-lines-threshold = 50` in `clippy.toml` and
  keep clippy's `too_many_lines` on, so the build refuses the next long one. Split at the
  steps the body already has (`core.md` under Centralize control flow when splitting a
  function). In a codebase that already breaks the limit, set 50 anyway and mark each longer
  function with `#[expect(clippy::too_many_lines, reason = "...")]`, so the next long one
  still fails.
- **A file holds one concept.** Past about 300 lines, look for the second concept and move it
  to its own file, named after it. Never split by kind into `types.rs`, `helpers.rs` or
  `utils.rs`, because one change to the concept then edits all of them.
- **One command, handler or use case per file**, in a directory named for its noun, such as
  `commands/branch/rename.rs`. The entry point parses, calls and answers, and the logic it
  calls lives where a test reaches it without the framework.
- **Unit tests live in their own file**, `foo/tests.rs`, declared as `#[cfg(test)] mod tests;`
  at the end of `foo.rs`, so opening the code does not open its tests.
- **A module with children is `foo.rs` beside `foo/`**, never `foo/mod.rs`. Turn on clippy's
  `mod_module_files`, which `pedantic` and `nursery` leave off. A module shared by integration
  tests stays `tests/common/mod.rs`, because cargo runs `tests/common.rs` as a test of its own.
- **Read a file from the top down.** The public items come first and each helper comes below
  the function that calls it.

## 2. Errors

- **Never return `Result<_, String>`.** Return an error type, up to and including the
  framework's edge. A Tauri command returns any error that implements `Serialize`, so
  converting to a string there only loses the type.
- **An error's kind is an enum**, and callers match its variants. A `code: String` compared
  with literals lets a typo compile, and no compiler names the callers a new kind breaks.
- **Use a typed error where any caller branches on it.** Use `anyhow` only in a program that
  does nothing with an error but print it.
- **Convert with `From` and `?` where a source error has one meaning.** Where the meaning
  depends on the operation, name it at the call, as in
  `map_err(|source| Error::ReadBranch { name, source })`. Keep the cause behind `source()` and
  skip it when serializing, since flattening it to text loses it.
- **Panic only on a broken invariant**, and say in `expect` why it holds, as in
  `expect("the caller checked the index is not empty")`. `lock().unwrap()` stands as it is,
  because a poisoned lock is already someone else's panic.

## 3. Types

- **Each id and name has a type of its own**, `CommitId`, `BranchName`, `RemoteName`, so two
  swapped arguments do not compile (`core.md` under A call must not compile with its arguments
  transposed). Parse the string into it at the boundary and pass the type from there on.
- **A filesystem path is `&Path` or `PathBuf`**, never a string. A name that can hold bytes
  that are not UTF-8, as a git path can, stays bytes until it is displayed.
- **A `bool` or `Option` parameter that picks a behavior becomes two functions**, or an enum
  whose variants name the choices, since `true` at a call site says nothing. Several settings
  go into a struct the caller fills in by field.
- **A field is public when every value of its type is valid.** Otherwise it is private behind
  a constructor that checks it. Write no setters.
- **Prefer a concrete type, then a generic, then `dyn`**, which is for a choice made at run
  time.
- **The escape hatches** of `core.md` under Leverage the type system are `unsafe`, an `as`
  cast between numbers, `Any` downcasts, and an `unwrap` on anything the outside world
  decides. Use `From` where a conversion cannot fail and `try_from` where an integer may not
  fit. Keep `as`, under an `#[expect]`, for a float conversion that has neither, such as
  `usize` to `f64`.

## 4. Visibility and Lints

- **An item is `pub(crate)` unless another crate uses it**, so the compiler can report it once
  nothing does. Turn on rustc's `unreachable_pub`, and allow clippy's `redundant_pub_crate`,
  which asks for the opposite.
- **Deny clippy's `pedantic` and `nursery` groups for the whole workspace** when starting a
  project.
- **Silence a lint with `#[expect(lint, reason = "...")]` on the one item**, because under
  `-D warnings` it fails the build once it is no longer needed. Use `#[allow]` only where the
  lint fires in some builds and not others, as in a helper module several test crates share.
  Turn a lint off for the whole workspace only where it contradicts a rule here, since that
  hides every new site.
- **Write the `# Errors`, `# Panics` and `# Safety` sections clippy requires and no other doc
  comment** unless `core.md`'s test for a comment passes.

## 5. Concurrency

- **Every task, thread and child process has an owner that ends it.** Dropping a tokio
  `JoinHandle` or `Child` leaves the work running, so hold async tasks in a `JoinSet`, set
  `kill_on_drop` on a child, and give a thread or a blocking closure a stop signal it checks,
  since aborting cannot stop one that has started.
- **In async code, blocking work runs in `spawn_blocking`**, libgit2, SQLite and file reads
  included, because it otherwise stalls the other tasks on that worker thread. Give a loop
  that lasts as long as the program its own thread.
- **Guard plain data with the standard `Mutex`**, and never hold its guard across an `.await`.
  Never hold any lock across a subprocess or a network call unless serializing that call is
  what the lock is for.

## 6. Control Flow

- **Use an iterator chain to transform values and a `for` loop for effects or early exits.**
  When a chain needs a closure with branches in it, write the loop.
- **Never drop an error with `.ok()`, `let _ =` or `unwrap_or_default()`** where a failure
  would change the answer the user sees. An unreadable file then looks like an absent one.

## 7. Testing

`testing/00-index.md` governs test discipline.

- **One row, one named test.** Use `rstest` where the project already has it, and a small
  function called from one `#[test]` per row where it does not. A loop over rows inside one
  test hides every row after the first failure (`03-test-aesthetics.md` §Parameterized tests).
- **Group a subject's cases in a `mod` named for the condition**, so the test's path reads as
  a sentence, as in `when_the_branch_is_gone::refuses_to_rename`.
