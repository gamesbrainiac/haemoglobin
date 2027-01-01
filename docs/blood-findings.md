# What we verified about Blood

Checked on 26 December 2026 by running code on Blood 0.0.23 (macOS arm64), unless a line says
otherwise. On 1 January 2027 we moved to Blood 0.0.30: our whole test suite passes with it, and the lines that
name 0.0.30 were checked again or are new. The times were not measured again. Blood is pre-alpha: re-check this page whenever the pinned version changes.

## Tests

- **Tests cannot be registered at runtime.** Only `test "..."` blocks in source are run, and
  `@deriver` functions can only generate trait impls. Gherkin therefore needs generated source.
- **Titles are free text.** Quotes (escaped), brackets, `>` , `#` and `£` all work in a title.
- **`@tag("x")` and `@skip("why")`** work on tests, and `blood test --tag x` filters.
  A tag must match `[a-z0-9_-]+`. Anything else, capitals included, is a syntax error.
- **Several `@tag` lines on one test all count**, next to `@skip` and `@timeout`.
- **`@timeout(ms: N)` works.** `stop` is then `Timeout` and `detail` is `case timed out after N ms`.
- **A 20,000 character title works**, and so do line breaks in one. We found no limit.
- **`$$` is a dollar in every plain string**, titles and `@skip` reasons included. `\\ \" \n \r \t` and
  `\u{1}` work too, and a lone `{` needs no escape.
- **A test cannot have the same name as a function** of its namespace, or as another test in it.

```blood
@tag("one")
@tag("two") @tag("a-b_3")
test "cost $$5 \"q\" \\ back é £ {a}" { assert "a$$b\u{1}{x}".len() == 7 }
@timeout(ms: 200)
test "slow" { let n: u64 = 0
    while true { n = (n + 1) % 1000 } }
```

- **`blood --json test`** prints one JSON object. `choices[]` has `name` (namespace + title),
  `cached` and `observation.{engine, stop, detail, rerun, original, reduced}`. `stop` was `Complete`
  or `Failed`. Skipped tests are in `exclusions[]` as `{name, why}`. Code that does not compile is in
  `refusals[]` as `{name, why}`. The format has no version field. Real outputs are kept in
  `testdata/blood-output`.
- **`--slowest N` adds per-test times** to the JSON, as `slowest[]` with `{name, elapsed_ms}`. A big `N`
  gives all of them. The time includes starting the test's process, which is most of it for a quick
  test (150 to 300 ms when many start at once). Tests with a cached result have no time.
- **`stop` is `Timeout`** for a test that took too long.
- **A type error refuses only the tests that reach it.** They have `observation: null` and an entry in
  `refusals[]`; the others still run, and the exit code can be 1 or 2. When a file cannot be loaded, as
  with a name that does not exist, nothing runs and the one refusal is named `request`.
- **A target can be a test's full name or a file**, from any folder of the workspace. Quotes, backslashes
  and `$` in names work. A name that does not exist is refused with `unknown test target`.
- **Results are cached only for tests without host access.**
- **Exit codes:** 1 failed, 2 refused. The guide documents 0 for passed and 2 for nothing matched.
- **500 generated three-step scenarios** ran in about 6 seconds, and about 5 seconds when repeated.
- **`haemo test` on 500 three-step cases in 20 features** took 8.8 seconds the first time, 5.4 seconds
  after a change to a step file and 0.04 seconds when nothing had changed. `blood test` alone took 4.8
  and 0.02 seconds for the last two, so our own part is small. `haemo check` took 0.03 seconds.

- **`blood --json test --list`** has the same shape: names in `choices[]`, skipped tests in
  `exclusions[]`.
- **Tests run in the folder that `blood test` was started in.** From the workspace root, `testdata/...` paths
  work for any package.
- **A package with `caps: []` can read files in its tests** if it sets `test_caps: [.Fs]`. The test
  still writes `provide { std.sys.Host }`.

## Failures and cleanup

- **An error that leaves a test through `?` prints only its type**, such as
  `returned error haemo.Mismatch (tag 1)`, not its values, even if it implements `Show`.
- **`try f()` makes a `Result` only if `f` fails with one type.** With several, use
  `let x: Option<T> = try f()`, or `catch`.

- **A failed `assert` skips `defer`**, and the guide says a trap does too. A failure raised with `fail` or `?` runs it. So
  matchers must `fail`, and cleanup must be a `defer` in a function that is left by failure.
- **`std.test.assert_eq` does not print the two values** in a native run. Our matchers must.
- **`std.test.fail_msg(text)`** puts `text` on its own line in `observation.detail` in native runs,
  and after `assertion_failed: ` in VM runs.
- **A bare `assert` names its function too**, as `assert failed in pkg:name (file:line)` in 0.0.30, and with hashes
  after the name in 0.0.23. Then come the two values, such as `1 != 99`.
- **A trap's detail names the function and line it happened in**, such as
  `division_by_zero in spike:spike.steps.traps at steps.blood:18`.
- **`defer hook(mut w)?` propagates the hook's failure**, unless another failure is already unwinding.

This generated shape gives the step location, both values and guaranteed cleanup, natively and in
the VM:

```blood
priv fn scenario_7(cost: u64) needs { std.sys.Fs } fails { haemo.StepFailure } {
    let w = app.steps.World.new()
    defer app.steps.cleanup(mut w)
    try { app.steps.total_is(mut w, cost)? } catch {
        e => fail haemo.StepFailure { at: "features/cart.feature:8", detail: "$e" }
    }
}
test "Cart > Adding an item" {
    provide { std.sys.MemFs } {
        try { scenario_7(3)? } catch {
            haemo.StepFailure { at, detail } => std.test.fail_msg("@haemo $at $detail")
        }
    }
}
```

## Catching a step's errors

| The step's `fails` lists | What the generated code must do |
|---|---|
| nothing | Call it without `try`; a `catch` is refused (`unreachable_catch_arm`) |
| one type | `catch { e => ... "$e" }`. The type must implement `Show`, or it is refused |
| several types | A catch-all cannot be printed. Give each struct type an arm; one last type may use `e` |

Two hooks as `defer a(mut w)?` and `defer b(mut w)?` run `b` first, then `a` even if `b` fails. The
first failure is the one reported.

`fails` on a function that cannot fail compiles, but `blood lint` advises against it (`unused_fails`).

## Names in signatures

- **A dotted name is absolute, and a bare one belongs to its own namespace** (or the prelude). In
  `namespace nest`, `struct inner.X` is `inner.X`, not `nest.inner.X`.
- A method such as `fn World.new` is the exception: it is `<namespace>.World.new`.
- Identifiers are ASCII only. `_1a` and keywords are accepted as parts of a namespace.
- `blood new my-app` names the package `my_app`.
- `blood --json show --docs NAME...` has each signature on one line in `items[].sig`, or in `sig` if there is only one
  name. In 0.0.30 it has the whole name, as in `pub fn cart.steps.pence(…)`, and is otherwise as written.
- A block string starts with `"""` at the end of a line. `"""` with text after it is a syntax error.

## Property tests

- `test "x" (seed: u64, mut t: std.Tape)` runs seeds 0 to 7 in the VM and shrinks failures. A bound
  of 40 broken at 535 shrank to 41.
- In 0.0.23, `detail` had the original values the first time. In 0.0.30 it had the shrunk ones at once, in all that
  we tried. Running `rerun` always gives those.
- **`rerun` is `blood test --replay 'bt1_…' --engine vm`** for a failed property, quoted for a POSIX shell.
  `--json` can be added, and the output has the usual shape. A replay that passes has `stop: Complete`.
  Ordinary failed tests have a `rerun` too, without `--replay`, and so has a property that timed out.
- **A bad replay token** gives `{"ok":false,"error":"bad_operand",…}`, without `choices`.
- **`observation.ran` is the number of inputs tried**, 8 by default, also for cached results. It is 1 for a
  failure.
- **`--seeds N` leaves out ordinary tests**, with `not a seeded test` in `exclusions[]`. It exits 2 if there
  is nothing else.
- Failures through `fail_msg` shrink like any other.
- **In the VM a trap's `detail` is only its name**, such as `division_by_zero`. The functions are in
  `observation.frames[].symbol`. Frames show integers, but of text only the length.
- `Tape.utf8(max)` counts characters. `int_span` shrinks towards 0, and `uint_span` towards the low end.
- **A property with host access runs natively** in 0.0.30, with the same number of inputs, and its `tier` is
  `HostEffectful`. It is not shrunk: `reduced` is empty, and `rerun` is `blood test NAME --seeds 0:1 --engine native`,
  where 0 is the seed that failed. Blood 0.0.23 refused it ("host effects require native execution").
- `dbg` is refused in the VM (seen in 0.0.23). `MemFs` works.

## Finding step functions

- **Custom attributes on functions are a syntax error.** Annotations go in `///` doc comments.
- `blood --json map --docs` returns only the first line of a doc comment. `blood --json show --docs`
  returns all of it.
- **If any file in the workspace does not compile, `map`, `show` and `test` refuse everything.** A
  stale generated file does this when a step is renamed. Step discovery therefore cannot use the
  compiler, or `haemo generate` could never repair the file.

## Blood's own packages

- **`regex` works with `caps: []`.** `Matcher.compile` has no lookbehind, positive lookahead or
  backreferences. `^...$` does not match before a final newline, and `capture_names().len()` is the
  number of groups.
- **`\d` in `regex` matches digits of every script**, such as `٣`. Write `[0-9]` for numbers.
- **`diff` needed `allow_ffi: true` and ten `allow_callbacks` entries** in every project that used it, in 0.0.23,
  although it needs no host access. `pkg/haemo` has its own small line comparison instead.
- **`watch` needs its rights in three places:** `caps: [.Clock, .Env, .Fs], allow_ffi: true` on the `Dep`, a
  `Grant` for `["watch", "walk"]` in `workspace.blood` (since 0.0.27 with `source: .Blood`), and `ffi: .Some { value: Ffi {} }` in the package that
  uses it. If the workspace root is a package too, its own `caps` must include all three.
- **`watch` on macOS** reports absolute paths without symbolic links (`/private/tmp`, not `/tmp`). An edit of
  an existing file can be a `Create`. When a folder is renamed, there are events for the folder only, and
  none for the files in it.
- **`yaml` works with `caps: []`.** We use it only in tests.
- `blood pkg lock` writes `package.lock` at the workspace root. Commit it.

## Projects

- **A folder can have both `workspace.blood` and `package.blood`**, with `"."` as a member. Folders with
  a `package.blood` of their own are not part of that package, even if they are not members.
- **`blood build` leaves out files named `*_test.blood`**, as well as `*_tests.blood`, but `blood check`
  does not say so.
- **`std.test.tmp_root()` can be the same folder for tests that run together.** Use
  `std.test.TempDir.with_prefix`, and `keep` to get the path as text.
- **`blood test` runs each test program in a process group of its own.** On SIGINT, SIGTERM or SIGHUP it stops
  them. If it is killed, or its whole group is, they keep running.
- **On Linux, it does not stop them.** On any of the three signals it ends itself, and the tests keep running.
  They do stop when they get SIGTERM themselves.
- **On Linux, only one open `std.sys.Signals` gets a signal**, even if several listen for it. On macOS, all of
  them do.
- **SIGINT does nothing if it was ignored** when Blood started, as it is for programs that a shell script
  starts with `&`. SIGTERM works then too.
- **A layer for a `shareable` service cannot need `std.sys.Signals`**, which is not shareable. Provide
  `std.sys.Signals.Live` inside its functions.
- **Tests see the environment variables** that `blood test` was started with.

## Installing and versions

- **`blood --version` does not look at the project's `toolchain`**, but `blood test` does.
- **`blood --json pkg info NAME`** has the package's `version`, `source.kind` (`git` or `workspace`), and the folder
  it is in: `cache_path`, or `source.path` from the workspace for a member. It fails if there is no such package.
- **`blood pkg add` replaces a dependency** of the same name, so it also updates one.
- **`blood pkg add` ignores Git's settings**, such as `url.<base>.insteadOf`, and always runs `/usr/bin/git`. A test
  that wants a local repository has to name it: `blood pkg add file:///path --tag v1 --path folder`.
- **A new checkout needs `blood pkg fetch`** before `blood check`.
- **`blood build --target linux-arm64` does not link on macOS** without a Linux linker and system root, so we
  build each platform on itself.
- **A program built on Ubuntu 24.04 needs glibc 2.34**, although Blood itself needs only 2.27. `BLOOD_CPU=generic`
  makes it run on older processors.
- **A name that does not exist stops everything**, even in a function that nothing calls. Generated files use
  that to check the `haemo` package.

## Language details that caught us out

- An unannotated `[...]` is a fixed-size array without `push`. Write `let xs: Vec<T> = [...]`.
- A slice or view of a temporary is refused (`view_escapes`). Bind the owner with `let` first.
- A closure that captures cannot be stored in a `let`. Use a function.

- `is`, `region` and `recur` are keywords and cannot name a function.
- `package.blood` and `workspace.blood` need a comma or a newline between fields.
- From the docs, not run: a fetched package cannot use `dbg`, and can only declare names in its own namespace.
- `std.sys.Process.run(std.sys.command(program))` captures `stdout` and `stderr`.

- A test can run `blood test` in another project through `std.sys.Process.run_status`. It takes about
  5 seconds each time.

## Not checked yet

- Windows, and Linux on x86-64 without emulation.
