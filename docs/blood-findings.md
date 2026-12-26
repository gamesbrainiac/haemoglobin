# What we verified about Blood

Checked on 26 December 2026 by running code on Blood 0.0.23 (macOS arm64), unless a line says
otherwise. Blood is pre-alpha: re-check this page whenever the pinned version changes.

## Tests

- **Tests cannot be registered at runtime.** Only `test "..."` blocks in source are run, and
  `@deriver` functions can only generate trait impls. Gherkin therefore needs generated source.
- **Titles are free text.** Quotes (escaped), brackets, `>` , `#` and `£` all work in a title.
- **`@tag("x")` and `@skip("why")`** work on tests, and `blood test --tag x` filters.
  `@timeout(ms: N)` is documented but we have not run it.
- **`blood --json test`** prints one JSON object. `choices[]` has `name` (namespace + title),
  `cached` and `observation.{engine, stop, detail, rerun, original, reduced}`. `stop` was `Complete`
  or `Failed`. Skipped tests are in `exclusions[]` as `{name, why}`. Code that does not compile is in
  `refusals[]` as `{name, why}`. We saw no per-test duration. The format has no version field.
- **Exit codes:** 1 failed, 2 refused. The guide documents 0 for passed and 2 for nothing matched.
- **500 generated three-step scenarios** ran in about 6 seconds, and about 5 seconds when repeated.

- **`blood --json test --list`** has the same shape: names in `choices[]`, skipped tests in
  `exclusions[]`.
- **Tests run in the workspace root**, so `testdata/...` paths work from any package.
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

## Property tests

- `test "x" (seed: u64, mut t: std.Tape)` runs seeds 0 to 7 in the VM and shrinks failures. A bound
  of 40 broken at 535 shrank to 41.
- `detail` keeps the original values. The shrunk values appear only when `rerun` is executed.
- **`dbg` and host access are refused** ("host effects require native execution"). `MemFs` works.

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
- **`diff` needs `allow_ffi: true` and ten `allow_callbacks` entries** in every project that uses it,
  although it needs no host access. `pkg/haemo` has its own small line comparison instead.
- **`yaml` works with `caps: []`.** We use it only in tests.
- `blood pkg lock` writes `package.lock` at the workspace root. Commit it.

## Language details that caught us out

- An unannotated `[...]` is a fixed-size array without `push`. Write `let xs: Vec<T> = [...]`.
- A slice or view of a temporary is refused (`view_escapes`). Bind the owner with `let` first.
- A closure that captures cannot be stored in a `let`. Use a function.

- `is`, `region` and `recur` are keywords and cannot name a function.
- `package.blood` and `workspace.blood` need a comma or a newline between fields.
- From the docs, not run: a fetched package cannot use `dbg`, and can only declare names in its own namespace.
- `std.sys.Process.run(std.sys.command(program))` captures `stdout` and `stderr`.

## Not checked yet

- Several `@tag` attributes on one test.
- Whether any flag adds per-test durations to the JSON.
- Linux and Windows.
