# Handover

All five phases are implemented, committed and archived. The repository is public, and so is the website.
**Version 0.1.0 is not released**: it waits for the project owner.

## Where things stand

- The repository is https://github.com/gamesbrainiac/haemoglobin, and its `main` is up to date.
- The website is https://nafiulis.me/haemoglobin/. The workflow **Pages** publishes it at every push to `main`.
- `./scripts/verify` passes on macOS arm64. CI runs it on macOS and on Linux x86-64, and builds the archives.
- Blood 0.0.30 is installed in `~/.blood`, but not added to any shell profile.

## What is left

Each of these needs the owner's approval:

1. **Run `./scripts/prepare-release`** once CI has passed on the commit to release. It collects the archives, checks
   that everything fits together, and prints the commands that tag and publish. It never publishes anything itself.
2. **Publish** with those commands, and then run `./scripts/install-test --published`. The website then drops its
   notice that this version is not out yet.

After that, the weekly workflow **Newest Blood** says when a new version of Blood breaks something, and
`docs/upgrading-blood.md` is what to do then.

## The website

- `site/build.mjs` makes it from `docs/guide`. The examples on the landing page come from the README and the guide,
  so they are run too. `npm ci && npm run build` in `site` writes `site/dist`.
- **A new page in the guide needs a place in `GROUPS`** in `site/pages.mjs`. The build fails without one.
- It is modelled on Boardy's website, and its styles started as a copy of Boardy's.
- Haemo, the mascot, is drawn in `site/mascot.mjs`, with a mood for each result. `docs/images/haemo.svg` is a copy
  for the README, and `site/assets/images/living-docs.png` is a picture of `haemo docs` for `examples/cart`.
- `docs/guide/agents.md` has the instructions for coding agents. `llms.txt` lists the whole guide as Markdown.
- The spec is `openspec/specs/website`, written directly, without a change. `scripts/site-test` tests it in Chrome.

## Start here

```sh
export PATH="$HOME/.blood/bin:$PATH"
./scripts/verify
```

By default `scripts/verify` checks the main specs plus the first `phase-*` change that is not archived. A full
run takes three to four minutes. `CONTRIBUTING.md` lists its parts, which can be run on their own. A new checkout
needs `blood pkg fetch` first.

## What phase 5 added

| What | Where |
|---|---|
| The interface version, and the versions of `haemo` and Blood | `pkg/engine/runtime.blood`, `pkg/haemo/interface.blood`, `apps/haemo/versions.blood` |
| The archive for this machine | `scripts/build-release`, which writes to `dist` |
| The installation steps of the guide, in an empty home folder | `scripts/install-test` |
| CI, and the job for the newest Blood | `.github`, `scripts/blood-upgrade-check`, `scripts/set-blood-version` |
| The guide, and the check of its examples | `docs/guide`, `scripts/guide-check.mjs`, `scripts/guide-test` |
| Preparing a release | `scripts/prepare-release` |

## Known limits

`docs/guide/limits.md` has the ones that matter to users. In more detail:

- **When a property traps**, such as when it divides by zero, the report cannot show the inputs, because the
  test ends before it can report them. It says so, and still gives the replay command.
- **When the steps of a property use the real machine**, Blood runs them natively and does not reduce the inputs.
  The report shows the first ones that failed, and says so. Blood 0.0.23 refused these properties.
- **A generator must fill a whole parameter**: `int` fits `{int}`, and `text` fits `{string}` or `{}`. Custom
  parameter types and placeholders in tables or doc strings are refused.
- **`haemo watch` starts no run for files other than** `.feature`, `.blood` and `.toml`.
- **If a step that traps is used twice in a scenario**, the reports and docs cannot tell which one it was, and
  show no result for the steps.

## Choices made in phase 5

- **Every generated file has a function `check_runtime`** that calls `haemo.interface_1`. Nothing calls it, but
  Blood refuses the file if that name does not exist. `haemo test` then asks `blood pkg info` which package the
  project has, and reads the number from its `interface.blood`. Raising the number changes every generated file.
- **The version of Blood is the one the project pins**, or else the one on the `PATH`. `haemo test` and
  `haemo watch` warn once if it is not ours. The other commands do not run Blood.
- **On Linux, `haemo watch` stops the tests itself**, because Blood ends without doing so. It finds them in
  `/proc`. It also sends itself SIGTERM, because the part that runs Blood is the only one to get the Ctrl-C.
  See `apps/haemo/interruptible.blood`. The first full run on Linux found both.
- **Each platform is built on itself**, for any processor of its kind. The Linux builds need glibc 2.34.
- **CI installs Blood with Blood's own installer**, pinned to a commit, because their GitHub action does not support
  Linux arm64. Our guide does recommend their action to users.
- **Weekly job:** it works on a copy with the new version set everywhere, so tests must not name a version of Blood
  themselves. Use `BLOOD_VERSION`. We tried it with 0.0.22, which fails at `blood test`.
- **The guide's examples run in order, in one project for each page.** Comments above a code block say what it is.
  A block of Blood, Gherkin, shell, TOML or YAML that nothing checks is an error, unless it says why.
- **`scripts/install-test` replaces two addresses** in the guide's steps with a local archive and a local Git
  tag, because Blood ignores Git's own redirects.
- **`tools/release` has only tests.** They read the workflows, for "Failure on one platform" too. That GitHub then
  shows the failure cannot be tested here.
- **Files that the tasks did not list**: `openspec/config.yaml`, `.gitignore`, `workspace.blood`, `scripts/verify`,
  `apps/haemo/interruptible.blood` and the generated files.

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
  edit `package.blood`: it prints the `blood pkg add` command for the `haemo` dependency.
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

- The release itself, and `blood pkg add` from GitHub.
- The weekly workflow on GitHub.
- Older versions of macOS than 27, and Windows.
- The docs in other browsers than Chrome, and with a screen reader.
- The open questions at the end of `docs/blood-findings.md`.
