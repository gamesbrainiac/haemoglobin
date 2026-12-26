<!-- project: cart -->

# Reports

## On the console

`haemo test` prints a line for each feature whose scenarios all pass, and every step of the scenarios that
fail. `--verbose` prints every step of all of them.

| Mark | Meaning |
|---|---|
| `✓` | Passed |
| `✗` | Failed |
| `-` | Skipped, because an earlier step failed or the scenario is tagged [`@skip` or `@wip`](tags.md) |
| `?` | Unknown: the test failed, but not in a step that could be named |

There is colour when the output is a terminal and `NO_COLOR` is not set. `--color always` and
`--color never` decide it for you.

## For other tools

```sh
haemo test --report junit=out/junit.xml --report cucumber-json=out/cucumber.json
```

- **`junit`** has a test suite for each feature and a test case for each scenario. Most CI systems read it.
- **`cucumber-json`** has every step. Report generators for Cucumber read it.

Paths are relative to the current folder, and missing folders are created. Reports are written whether the
tests pass or fail, but not if they could not run. Tests whose results Blood took from its cache have no time.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Every scenario passed or was skipped |
| 1 | At least one failed, or has no result |
| 2 | The run could not start or finish: a mistake in a feature, a missing step, code that does not compile, a report that cannot be written |

## The last results

Each run also saves its results in `.haemo/last-run.json`, for the [living docs](living-docs.md). A run of
only some scenarios keeps the results of the others. `.haemo` has a `.gitignore` of its own, so you do not
have to exclude it. Its format can change in any version, so use the reports for your own tools.
