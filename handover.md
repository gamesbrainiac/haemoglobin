# Handover

Phase 4 (`phase-4-extensions`) is finished. Next is phase 5, `phase-5-release`, the last one.

## Where things stand

- Phases 1 to 3 are committed on `main` and archived.
- **Phase 4 is not committed or archived yet.** All of it is in the working tree, and all its tasks are done
  on the board and ticked in `tasks.md`. `./scripts/verify` passes, with `trace` on this phase.
- There is no Git remote.
- `haemo init`, `generate`, `check`, `steps`, `test`, `watch` and `docs` work.
- Blood 0.0.23 is installed in `~/.blood`, but not added to any shell profile.

## Start here

1. Ask the user whether to commit phase 4 and archive it, if that has not been done. Earlier phases have two
   commits each: one with the work, and one with the archive. `openspec archive` writes a placeholder Purpose
   in each new spec, which `scripts/verify` refuses, so write real ones.
2. Then:

```sh
export PATH="$HOME/.blood/bin:$PATH"
export BOARDY_FILE="$PWD/haemoglobin.board.md" BOARDY_AGENT=<your id>
VERIFY_CHANGES="" ./scripts/verify
boardy next --claim --group phase-5-release
```

By default `scripts/verify` checks the main specs plus the first `phase-*` change that is not archived, so
until phase 4 is archived that is phase 4. Its last step (`trace`) lists the scenarios still without a test,
and fails until the phase is done. Every step before it must pass. A full run takes one and a half to two
minutes, mostly `scripts/e2e-test`.

**Phase 5 needs decisions from the user**: the name, creating a repository, pushing, tagging and publishing.
Do none of these without their approval.

## What phase 5 builds on

| Need | Use |
|---|---|
| The commands and their options | The `@cli.Command` types in `apps/haemo/main.blood` |
| Generated code, for the interface version | `pkg/engine/generate.blood`, and `pkg/haemo` for the runtime |
| A build of the command | `blood build haemo.cli.main -o FILE`, as in `scripts/haemo` |
| A project outside this workspace | The start of `scripts/e2e-test`, which makes a temporary workspace |
| What a project's `package.blood` must have | `features/*.feature` and `steps/project.blood`, and `testdata/projects` |
| Limits, for the guide | "Known limits" below, and `docs/blood-findings.md` |

- **CI needs** Blood, Node.js 22, npm, `openspec`, `xmllint` and Google Chrome. If there is no Chrome,
  `scripts/docs-check.mjs` tries the Chromium that belongs to its `playwright-core`.
- **Linux needs a check of `haemo watch`**: the events of Blood's `watch` package were only looked at on macOS.
- **An interface version changes every generated file**, so also the expected files: run
  `UPDATE_EXPECTED=1 ./scripts/e2e-test` and read the difference.

## Known limits

- **When a property traps**, such as when it divides by zero, the report cannot show the inputs, because the
  test ends before it can report them. It says so, and still gives the replay command.
- **Steps of a property cannot use the real file system, the network or other programs**, because Blood runs
  them in its VM. The error says to use a layer in memory.
- **A generator must fill a whole parameter**: `int` fits `{int}`, and `text` fits `{string}` or `{}`. Custom
  parameter types and placeholders in tables or doc strings are refused.
- **`haemo watch` starts no run for files other than** `.feature`, `.blood` and `.toml`.
- **If a step that traps is used twice in a scenario**, the reports and docs cannot tell which one it was, and
  show no result for the steps.

## Choices made in phase 4

- **Every example cell of a `@property` outline must be a generator.** A fixed value is `one_of(value)`.
- **Failed properties are replayed once** with the command that Blood gives, to get the smallest inputs. If the
  replay passes, the original inputs are shown, marked as not reduced.
- **`--seeds` only runs properties**, as in Blood, and says so if there are none.
- **`SAVED_VERSION` is 2.** Older saved results are replaced with a warning.
- **`haemo watch` watches the nearest folder with a `workspace.blood`**, because steps may use its other
  packages. A changed feature runs alone; anything else runs everything. It waits until nothing has changed
  for 100 ms. `Scheduler` in `pkg/engine/watch.blood` decides, without any host access.
- **On Ctrl-C it sends SIGTERM to Blood**, waits up to 3 seconds and exits with 0. SIGINT was not enough: when
  it is ignored, as in scripts, Blood's tests kept running. See `apps/haemo/interruptible.blood`.
- **`haemo docs` does not need the steps**, only features that can be read. With the default `--out`, it writes
  to `site`, relative to the current folder.
- **`.haemo-docs` in the output folder lists the pages we wrote.** Only those are ever deleted, and a folder
  that has files but no such list is refused.
- **An outline's status is that of its worst row**: failed, no result, not run, passed, then skipped.
- **The root package has `caps: [.Clock, .Env, .Fs]`**, because Blood gives no fetched package more than the
  root has, and `watch` needs them. Tasks did not list this file, `workspace.blood` or `package.lock`.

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

## Tests

- `scripts/e2e-test` builds `haemo` and uses it on projects in a temporary workspace. Like
  `scripts/verify-test`, it prints its scenario titles for `trace`. It needs Node.js to read JSON.
- It also runs `haemo watch` on real files, and `scripts/docs-check.mjs`, which opens the docs in Chrome and
  checks them with axe-core, in light and dark and at two widths. `SCREENSHOTS=folder` saves pictures.
- `apps/haemo/command_tests.blood`, `test_command_tests.blood` and `docs_command_tests.blood` run whole commands
  on an in-memory file system. `FakeBlood` is a `std.sys.Process` that gives a prepared answer.
- `apps/haemo/scanner_tests.blood` compares the scanner with `blood show` on `examples/cart`. It has the number
  of step functions there, so adding one means changing it. `scripts/e2e-test` counts the scenarios.
- `features/` holds our own features, with their steps in `steps/`. The repository root is a Blood package,
  `acceptance`, for this. Run them with `./scripts/haemo test`, which builds `.haemo/bin/haemo` first. The
  steps use that build, so a plain `blood test` tests an old one, or fails if there is none.
- Expected reports are in `testdata/reports`, and expected pages in `testdata/docs`. A test that fails writes
  the new text next to them, as `.new`.
- `scripts/e2e-test` checks JUnit against a schema with `xmllint`, and reads the Cucumber JSON with
  `multiple-cucumber-html-reporter`. npm fetches that, `playwright-core` and `axe-core`, so the first run needs
  a network connection.
- **Do not name a file `*_test.blood`** unless it is a test. `blood build` leaves it out.
- `scripts/verify` prints a warning for `examples/cart`. It is meant to: one scenario there is `@wip`.

## Not checked

- Linux and Windows. Everything ran on macOS arm64.
- The docs in other browsers than Chrome, and with a screen reader.
- The open questions at the end of `docs/blood-findings.md`.
