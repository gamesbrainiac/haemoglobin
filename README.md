# Haemoglobin

A Gherkin BDD framework for [Blood](https://github.com/anomalyco/blood), written in Blood. The
`haemo` command turns feature files and annotated step functions into ordinary Blood tests, runs them
with `blood test`, and shows the results by scenario and step.

```blood
/// @when I add a/an/another {string} costing {money}
pub fn add(mut w: World, name: str, price: u64) { w.cart.add(name, price) }
```

| Command          | What it does                                                          |
| ---------------- | --------------------------------------------------------------------- |
| `haemo init`     | Adds settings, a sample feature and its steps to a Blood package      |
| `haemo test`     | Writes the tests, runs them and reports the results. Exits 1 on failures |
| `haemo watch`    | Does the same, and again whenever a file changes. Stop it with Ctrl-C |
| `haemo docs`     | Writes the features and their latest results as a website             |
| `haemo generate` | Writes the tests                                                      |
| `haemo check`    | Exits 1 if the generated tests are out of date, and 2 on errors       |
| `haemo steps`    | Lists the steps and how often each is used. `--unused` lists the others |

`haemo test` can run a part of the scenarios, and write reports for CI:

```sh
haemo test features/cart.feature:12          # the scenario or example row on that line
haemo test --tags "@smoke and not @slow"     # by tag; --name selects by part of the name
haemo test --locked --report junit=out/junit.xml --report cucumber-json=out/cucumber.json
```

With `--locked`, it stops if the generated files are out of date instead of writing them. The results of
the last run are kept in `.haemo`, which Git ignores.

## Properties

In an outline tagged `@property`, the example cells say which values to try. Blood draws several, and if
a scenario fails, it looks for the smallest values that still fail:

```gherkin
@property
Scenario Outline: A discount never raises the total
  Given an item that costs <price> pence
  And a discount of <percent>%
  Then the total is at most <price> pence

  Examples:
    | price          | percent    |
    | int(0, 100000) | int(0, 90) |
```

A cell can be `int(low, high)`, `bool()`, `one_of(red, green)` or `text(max characters)`. `haemo test
--seeds 1000` tries more values, and only runs properties. Their steps cannot use the real file system,
the network or other programs.

## Living docs

`haemo docs --out site` writes an index that can be filtered, and a page for each feature. They work
without a server or a network. Scenarios that were changed since they last ran are shown as not run.

## Working on it

Until there is a release, build the command here with `blood build haemo.cli.main -o haemo`.
`examples/cart` is a complete project. Commit the generated files.

`features/` describes the command itself. `./scripts/haemo test` builds the command and runs them.

You need Blood 0.0.23 on your `PATH`, plus `openspec`, Node.js 22, npm and `xmllint` to run every check.
The docs are checked in Google Chrome. The first run fetches a report generator and the browser checks
with npm:

```sh
export PATH="$HOME/.blood/bin:$PATH"
./scripts/verify
```

| Path            | What it is                                                      |
| --------------- | --------------------------------------------------------------- |
| `apps/haemo`    | The `haemo` command                                             |
| `pkg/haemo`     | Matchers and data tables that step functions use                |
| `pkg/gherkin`   | Gherkin parser, and expansion into runnable cases               |
| `pkg/engine`    | Cucumber Expressions, step scanning, binding, generation and reports |
| `features`      | Our own features, with their steps in `steps`                   |
| `examples/cart` | A sample project                                                |
| `tools/trace`   | Checks that every spec scenario has a test                      |
| `testdata`      | Reference data from the Cucumber project, and projects to test  |

Plans live in `openspec/`, and `AGENTS.md` explains how work is done here.
