# Haemoglobin

A Gherkin BDD framework for [Blood](https://github.com/anomalyco/blood), written in Blood. The
command will be `haemo`; so far only the libraries it is built from exist.

You need Blood 0.0.23 on your `PATH`, plus the `openspec` command to run every check:

```sh
export PATH="$HOME/.blood/bin:$PATH"
./scripts/verify
```

| Path          | What it is                                        |
| ------------- | ------------------------------------------------- |
| `pkg/haemo`   | Matchers and data tables that step functions use  |
| `pkg/gherkin` | Gherkin parser, and expansion into runnable cases |
| `pkg/engine`  | Cucumber Expressions                              |
| `tools/trace` | Checks that every spec scenario has a test        |
| `testdata`    | Reference data copied from the Cucumber project   |

Plans live in `openspec/`, and `AGENTS.md` explains how work is done here.
