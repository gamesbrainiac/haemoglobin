# Contributing

## What you need

- Blood 0.0.30 on your `PATH`, which needs Clang 18 or Apple Clang 17 (on Linux x86-64, Clang 16 is enough)
- Node.js 22.20 or newer with npm, and OpenSpec: `npm install --global @fission-ai/openspec@2.2.0`
- `xmllint`, and Google Chrome or the Chromium of Playwright

Then, once after cloning, fetch the packages of Blood that we use:

```sh
blood pkg fetch
```

## Checking your work

```sh
export PATH="$HOME/.blood/bin:$PATH"
./scripts/verify
```

This runs every check, in three to four minutes, and names the first one that fails. The first run needs a
network connection. CI runs the same script on macOS and Linux. Single parts of it:

| Command | What it checks |
|---|---|
| `blood test --skip-tag acceptance` | The unit tests |
| `./scripts/haemo test` | Our own features, in `features`, with a new build of the command |
| `./scripts/e2e-test` | The command on whole projects, with the real Blood and a browser |
| `node scripts/guide-check.mjs [page...]` | The examples in the guide and in `README.md` |
| `./scripts/guide-test`, `./scripts/release-test` | The tools for the guide and for releases |
| `./scripts/install-test` | The installation steps of the guide, in an empty home folder |

`./scripts/haemo` builds the command and runs it in the current folder.

Every requirement has scenarios in `openspec/specs`, and every scenario has a test with the title
`[<capability>] <scenario name>`. `tools/trace` compares the two. Plans are in `openspec/changes`, and
[`AGENTS.md`](AGENTS.md) explains how work is done here.

## Where things are

| Path | What it is |
|---|---|
| `apps/haemo` | The `haemo` command. Only this package touches files, programs and clocks |
| `pkg/haemo` | The package that projects add: matchers, tables and what generated tests need |
| `pkg/gherkin` | Gherkin parser, and expansion into runnable cases |
| `pkg/engine` | Expressions, step scanning, binding, generation and reports |
| `features`, `steps` | Our own features |
| `examples/cart` | A sample project |
| `docs/guide` | The user guide |
| `site` | Builds the website from the guide: `npm ci && npm run build` in that folder. Haemo, the mascot, is in `mascot.mjs` |
| `docs/blood-findings.md` | What we found out about Blood. Read it before you change generated code |
| `tools/trace` | Checks that every scenario has a test |
| `tools/release` | Tests of our GitHub workflows |
| `testdata` | Reference data from the Cucumber project, and projects to test |

## The guide

Every Blood, Gherkin, shell and TOML example in `docs/guide` and `README.md` is run. Comments above a code block
say how. The top of `scripts/guide-check.mjs` lists them.

## Upgrading Blood

See [`docs/upgrading-blood.md`](docs/upgrading-blood.md).

## Releasing

Only the project owner publishes.

1. Change `VERSION` in `pkg/engine/runtime.blood`, the version in `apps/haemo/main.blood`, and the version in the
   guide. Add a section for it to `CHANGELOG.md`.
2. If generated code needs something new from `pkg/haemo`, or something it needed has changed, raise the interface
   version. `pkg/haemo/interface.blood` explains how.
3. Merge, and wait until CI has passed on that commit. It also builds the archive for each platform.
4. Collect the archives and check that everything fits together. This publishes nothing:

   ```sh
   ./scripts/prepare-release
   ```

5. It ends with the commands that publish the release. Run them, and then try the result:

   ```sh
   ./scripts/install-test --published
   ```
