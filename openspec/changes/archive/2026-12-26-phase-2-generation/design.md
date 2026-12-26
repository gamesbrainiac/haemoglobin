# Design

## Context

Two facts from `docs/blood-findings.md` shape this phase. Function attributes cannot be invented, so annotations go in doc comments. One file that does not compile makes the compiler refuse the whole workspace, so a stale generated file would block any discovery that uses the compiler.

A step definition looks like this:

```blood
/// Adds an item to the cart.
///
/// @when I add {string} costing {int}
pub fn add(mut w: World, name: str, cost: u64) needs { std.sys.Fs } fails { std.sys.IoError } {
```

## Goals / Non-Goals

**Goals**
- `haemo generate` works whatever state the generated files are in.
- The same inputs always give the same bytes.
- Generated code that a reviewer can read.
- Problems are reported at the feature or step source line, not in generated code.

**Non-Goals**
- Parsing all of Blood. The scanner reads only doc comments, `namespace` lines and function signatures.
- Replacing the type checker. The compiler has the final say on generated code.

## Decisions

- **Scan source ourselves.** The scanner skips strings and comments, tracks `namespace`, and reads the signature after an annotated doc comment. *Alternative:* `blood map` and `blood show` fail when any file is broken, and copying the project elsewhere to run them is slow and breaks relative paths. A test compares the scanner with `blood --json show --docs` on a project that compiles, so drift is caught.
- **Annotations:** `@given`, `@when`, `@then` and `@step` take an expression. `@before` and `@after` take an optional tag expression. `@param name: pattern | pattern` marks a parameter parser. `@world` marks the state type.
- **Keywords do not affect matching**, as in Cucumber. `@given a cart` also matches `When a cart`. This avoids duplicate definitions, and two that differ only by keyword are ambiguous.
- **One World per suite**, built by `World.new()` for each test and passed as `mut` to every step and hook. *Alternative:* a World per step file cannot share state between files, which is the usual need.
- **Services come from `layers`** in the settings, copied into `provide { ... }`. Each generated function's `needs` is the union of what its steps, hooks and World need. The compiler reports a missing layer, and we add which step needs it.
- **Generated shape** is the one verified in the findings: a private function per case that fails with `haemo.StepFailure`, and a `test` that turns that into `std.test.fail_msg`. The message is `haemo:v1:` followed by one line of JSON with the case line, step index, phase (`world`, `before`, `step`, `after`) and detail.
- **Catching errors** depends on the step's `fails` list. No types: a plain call. One type: `e` printed with `Show`. `haemo.Mismatch` plus one other: an arm for `Mismatch`, then `e`. Two or more others: an arm for `Mismatch`, then a catch-all that lists the possible types without a value, and `haemo steps` suggests using a single error enum.
- **`@after` hooks** run through `defer`, last declared first. Each gets a small wrapper that converts its error to `StepFailure`.
- **Arguments become literals.** `{int}` becomes the parameter's integer type and is range-checked during generation. Text is escaped, including `$`. Custom types become a call to their parser inside the step's `try`.
- **One generated file per feature**, `<generated>/<feature path>_tests.blood`, in the namespace `<package>.haemo_gen.<feature path>`. It starts with a "generated, do not edit" line and the feature path. Only files with that first line are ever overwritten or deleted.
- **Test titles** are `<Feature> > <Rule> > <Scenario>`, plus ` #<n>` for outline rows. If titles clash within a feature, ` (line <n>)` is added to each.
- **Reserved tags:** `@skip` and `@wip` become `@skip("...")`. `@timeout:<ms>` becomes `@timeout(ms: ...)`. Every other tag becomes `@tag`.
- **Plan, then write.** The engine turns texts into a list of files. The command writes them, so `generate` and `check` share everything but the last step. Nothing is written if there is any error.

## Test layers

| Capability | Layer |
|---|---|
| `project-config` | Unit for parsing; end-to-end for `init` in a temporary folder |
| `step-definitions` | Unit; one test compares the scanner with the compiler |
| `step-binding` | Unit; golden files for messages |
| `test-generation` | Golden files for output; end-to-end runs `blood test` on `examples/cart` |

## Risks / Trade-offs

- [The scanner misreads unusual source] → It reports what it cannot read with a location instead of skipping it, and the compiler comparison test guards the rest.
- [Generated files are noisy in reviews] → One file per feature, stable order, no timestamps or tool version in the body.
- [A trap or bare `assert` in a step skips `@after` hooks] → Documented, and `haemo steps` warns when a step needs `std.test.Asserts`.
- [Several `@tag` attributes on one test are unverified] → Task 1.1 checks this first. The fallback is to filter by title in phase 3.
