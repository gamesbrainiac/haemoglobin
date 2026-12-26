# Handover

Phase 2 (`phase-2-generation`) is finished. Next is phase 3, `phase-3-reporting`.

## Where things stand

- Phases 1 and 2 are committed on `main`, and archived in `openspec/changes/archive/`. Their scenarios
  are now in `openspec/specs/`. There is no Git remote.
- `VERIFY_CHANGES="" ./scripts/verify`, which checks the main specs only, passes.
- `haemo init`, `generate`, `check` and `steps` work. There is no `haemo test` yet.
- Blood 0.0.23 is installed in `~/.blood`, but not added to any shell profile.

## Start here

```sh
export PATH="$HOME/.blood/bin:$PATH"
export BOARDY_FILE="$PWD/haemoglobin.board.md" BOARDY_AGENT=<your id>
VERIFY_CHANGES="" ./scripts/verify
boardy next --claim --group phase-3-reporting
```

By default `scripts/verify` checks the main specs plus the first `phase-*` change that is not archived.
Its last step (`trace`) lists the scenarios still without a test, and fails until the phase is done.
Every step before it must pass. A full run takes about 35 seconds.

`openspec archive` writes a placeholder Purpose in each new spec, and `scripts/verify` refuses it. Write
a real one after archiving a phase.

## What phase 3 builds on

| Need | Use |
|---|---|
| Find and read a project | `load_project(suite)` in `apps/haemo/project.blood` |
| Every case with its steps, tags and hooks | `plan(project, suite)`, which returns `haemo.engine.Plan` |
| Write or compare files | `find_changes(project)` in `apps/haemo/outputs.blood`. `--locked` is what `check` does |
| Stop with exit code 2 | `fail stop(path, message)`, or `Stop { issues }` |
| Select by tag expression | `haemo.engine.parse_tags(text)`, then `e.matches(case.tags)` |
| Real failures to record | `testdata/projects/outcomes`, which fails in every way except a trap and a bare `assert` |

- **Joining results:** Blood names a test `<PlannedFile.namespace_name>.<PlannedCase.title>`.
- **The failure line** is `haemo:v1:` and then JSON, on its own line in `observation.detail`:
  `{"case":"f.feature:6","at":"f.feature:8","phase":"step","step":2,"name":"","detail":"..."}`.
  `phase` is `world`, `before`, `step` or `after`. `step` counts from 0, background steps included, and
  is `null` for hooks. `name` is the hook's or World's function, and is empty for steps. `case` has the
  line of the example row, or of the scenario. It is written by `StepFailure.report` in `pkg/haemo`.
- A timed out test has `stop: "Timeout"` and no failure line.
- `haemo.cli` has only `.Env`, `.Fs` and `.Stdio`. Running `blood test` needs `.Process` in `caps`.

## Choices to know about

- **Blood tags allow only `a-z 0-9 _ -`.** `@Team:Payments` becomes `team-payments`. Select by the
  plan's `case.tags`, which are as written, rather than with `blood test --tag`.
- **The World** is named by `world` in the settings. Without it, the type marked `/// @world` is used.
- **Several suites** are `[suites.<name>]` tables. Their folders default to `features/<name>`,
  `steps/<name>` and `haemo_gen/<name>`, and their namespace is `<package>.haemo_gen.<name>`.
- **A case that is `@wip` with missing steps, or has no steps,** gets a skipped test without its steps.
  Other skipped cases keep theirs, so the compiler still checks them.
- **A step whose parameter has a parser** can also fail with the parser's errors. One error type besides
  `haemo.Mismatch` is shown in full. With two or more, only their names are shown.
- **The scanner takes a dotted name as absolute and a bare one as local**, as Blood does. It knows the
  common prelude names (`is_built_in` in `scan.blood`). A prelude type missing from that list would get
  the wrong namespace.
- **`haemo init` keeps sample files that exist**, but refuses if there is a `haemo.toml`. It does not
  edit `package.blood`: the user adds the `haemo` dependency, which has no published source yet.
- **The expected file in `testdata/projects/outcomes` was generated and then reviewed**, not written by
  hand as task 3.2 says. `UPDATE_EXPECTED=1 ./scripts/e2e-test` replaces it.
- **`StepFailure` has more fields than the design shows**: `phase`, `step` and `name`.

- **"Property tag before support exists" has a requirement of its own** in the main `test-generation`
  spec, "Unsupported property scenarios". Phase 4 removes it, along with its test in
  `pkg/engine/case_tags_tests.blood`. OpenSpec does not let a modified requirement drop a scenario.

## Tests

- `scripts/e2e-test` builds `haemo` and uses it on projects in a temporary workspace. Like
  `scripts/verify-test`, it prints its scenario titles for `trace`. It needs Node.js to read JSON.
- `apps/haemo/command_tests.blood` runs whole commands on an in-memory file system.
- `apps/haemo/scanner_tests.blood` compares the scanner with `blood show` on `examples/cart`.
- `scripts/verify` prints a warning for `examples/cart`. It is meant to: one scenario there is `@wip`.

## Not checked

- Linux and Windows. Everything ran on macOS arm64.
- The open questions at the end of `docs/blood-findings.md`.
