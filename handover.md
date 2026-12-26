# Handover

Phase 3 (`phase-3-reporting`) is finished, but **not committed and not archived**. Next is phase 4,
`phase-4-extensions`.

## Where things stand

- Phases 1 and 2 are committed on `main`, and archived in `openspec/changes/archive/`. Phase 3 is in the
  working tree. There is no Git remote.
- `./scripts/verify` passes, with trace set to phase 3.
- `haemo init`, `generate`, `check`, `steps` and `test` work.
- Blood 0.0.23 is installed in `~/.blood`, but not added to any shell profile.

## Start here

1. Commit phase 3, when the user agrees.
2. Archive it: `openspec archive phase-3-reporting`. It writes a placeholder Purpose in each new spec
   (`test-running`, `console-report`, `ci-reports`), which `scripts/verify` refuses. Write real ones.
3. Then:

```sh
export PATH="$HOME/.blood/bin:$PATH"
export BOARDY_FILE="$PWD/haemoglobin.board.md" BOARDY_AGENT=<your id>
VERIFY_CHANGES="" ./scripts/verify
boardy next --claim --group phase-4-extensions
```

By default `scripts/verify` checks the main specs plus the first `phase-*` change that is not archived.
Its last step (`trace`) lists the scenarios still without a test, and fails until the phase is done.
Every step before it must pass. A full run takes about 45 seconds.

## What phase 4 builds on

| Need | Use |
|---|---|
| Find, read and plan a project | `find_changes(load_project(suite)?)` in `apps/haemo`. Its `plans` has a `SuitePlan` for each suite |
| Choose cases | `haemo.engine.select_cases(plans, Selection { tags, name, paths })` |
| Run Blood on them | `run_blood(p, plans, picked)` in `apps/haemo/run_blood.blood` |
| Results | `haemo.engine.join_results(...)`, which returns a `Run`: features, cases and steps |
| Saved results, for the docs | `read_saved(text)` in `pkg/engine/saved.blood`, from `.haemo/last-run.json` |
| The whole of `haemo test` | `test_features(options)` in `apps/haemo/test.blood` |
| A run with every kind of result | `sample_run()` in `pkg/engine/result_tests.blood` |
| Real output of Blood | `testdata/blood-output`, recorded by `scripts/record-blood-output` |

- **`test_output.blood` is the only file that knows Blood's JSON.** The `rerun` command, which property
  scenarios need, is in `observation.rerun` and is not read yet.
- **The `haemo:v1:` line** is decoded by `FailureLine` in `pkg/engine/join.blood`. An `inputs` field can be
  added there as an `Option`. It is written by `StepFailure.report` in `pkg/haemo`.
- **Saved results hold what the docs need:** step texts, tables and doc strings, to see whether a scenario
  was edited, and `ran_at` for each case, because a partial run replaces only its own cases. A change to
  `CaseResult` or anything in it changes the file, so raise `SAVED_VERSION`.
- **Watch mode must ignore** the generated folders, `.haemo` and the report paths.

## Choices made in phase 3

- **Times are Blood's own**, from `--slowest`. They include starting the test's process. Cached tests have
  none, and then JUnit has no `time`.
- **A step that traps is found by the function that Blood names.** If the case uses that function in
  several steps, the case fails and its steps are `unknown`.
- **Any refusal by Blood means exit code 2**, even if other tests ran. If the error is in a generated file,
  it is shown at the line of the feature.
- **Whole files are run** when all of their cases are chosen, or when the names would be longer than 16,000
  characters. Results that were not asked for are dropped.
- **A path that matches nothing is an error**, even if another path matches. A line counts as part of a
  scenario from its first tag to its last example row.
- **`--color always` wins over `NO_COLOR`**, as https://no-color.org advises for options.
- **In Cucumber JSON,** a case without a result, or a failure that belongs to no step, is a failed `after`
  hook, because tools work out a scenario's status from its steps and hooks. Unknown steps are `pending`.
- **`.haemo` gets its own `.gitignore`**, so projects do not have to list it.
- **`PWD` tells where the current folder is.** A program that starts `haemo` in another folder without
  setting it may get relative paths read wrongly. Paths relative to the project always work.
- **`Case` in `pkg/gherkin` got `keyword`, `first_line` and `last_line`**, and `PlannedFile` got `about`.
  The tasks did not list those files.

## Earlier choices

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
- `features/` holds our own features, with their steps in `steps/`. The repository root is a Blood package,
  `acceptance`, for this. Run them with `./scripts/haemo test`, which builds `.haemo/bin/haemo` first. The
  steps use that build, so a plain `blood test` tests an old one, or fails if there is none.
- Expected reports are in `testdata/reports`. A test that fails writes the new text next to them, as `.new`.
- `scripts/e2e-test` also checks JUnit against a schema with `xmllint`, and reads the Cucumber JSON with
  `multiple-cucumber-html-reporter`. npm fetches that, so the first run needs a network connection.
- `apps/haemo/test_command_tests.blood` has `FakeBlood`, a `std.sys.Process` that gives a prepared answer.
- **Do not name a file `*_test.blood`** unless it is a test. `blood build` leaves it out.
- `scripts/verify` prints a warning for `examples/cart`. It is meant to: one scenario there is `@wip`.

## Not checked

- Linux and Windows. Everything ran on macOS arm64.
- The open questions at the end of `docs/blood-findings.md`.
