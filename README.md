# Haemoglobin

A Gherkin BDD framework for [Blood](https://github.com/anomalyco/blood), written in Blood. The
`haemo` command turns feature files and annotated step functions into ordinary Blood tests, which
`blood test` runs. Showing results by scenario comes next.

```blood
/// @when I add a/an/another {string} costing {money}
pub fn add(mut w: World, name: str, price: u64) { w.cart.add(name, price) }
```

| Command          | What it does                                                          |
| ---------------- | --------------------------------------------------------------------- |
| `haemo init`     | Adds settings, a sample feature and its steps to a Blood package      |
| `haemo generate` | Writes the tests                                                      |
| `haemo check`    | Exits 1 if the generated tests are out of date, and 2 on errors       |
| `haemo steps`    | Lists the steps and how often each is used. `--unused` lists the others |

Until there is a release, build the command here with `blood build haemo.cli.main -o haemo`.
`examples/cart` is a complete project. Commit the generated files.

You need Blood 0.0.23 on your `PATH`, plus `openspec` and Node.js to run every check:

```sh
export PATH="$HOME/.blood/bin:$PATH"
./scripts/verify
```

| Path            | What it is                                                      |
| --------------- | --------------------------------------------------------------- |
| `apps/haemo`    | The `haemo` command                                             |
| `pkg/haemo`     | Matchers and data tables that step functions use                |
| `pkg/gherkin`   | Gherkin parser, and expansion into runnable cases               |
| `pkg/engine`    | Cucumber Expressions, step scanning, binding and generation     |
| `examples/cart` | A sample project                                                |
| `tools/trace`   | Checks that every spec scenario has a test                      |
| `testdata`      | Reference data from the Cucumber project, and projects to test  |

Plans live in `openspec/`, and `AGENTS.md` explains how work is done here.
