# Design

## Context

`blood --json test` returns one JSON object (see `docs/blood-findings.md`). Generated tests put a `haemo:v1:` line in the failure detail. The generation plan from phase 2 knows every case, its title and its steps, so results can be joined to it by title.

## Goals / Non-Goals

**Goals**
- A failure tells the reader which step failed, why, and how to run it again.
- No case ever goes missing from a report without an explanation.
- Changes to Blood's output break one module, with a clear message.

**Non-Goals**
- Replacing `blood test`. Generated tests always work without us.

## Decisions

- **Join by full test name.** The plan gives the namespace and title of every case. A planned case with no result is `unknown` and makes the run fail. *Alternative:* parsing titles back into names is fragile.
- **One result model.** `Run > Feature > Case > Step`, where a step is passed, failed, skipped or unknown. All reports are pure functions from it to text.
- **Step results are worked out** from the failing index: earlier steps passed, later ones were skipped. If a test passes, all its steps passed.
- **Failures without our marker** (traps and bare `assert`) have no step index. When the detail names a step function that the case uses exactly once, that step is marked failed. Otherwise the case is failed, its steps are `unknown`, and Blood's own message is shown.
- **One decoder module** reads Blood's JSON and accepts unknown fields. If a field it needs is missing, it says which one, and which Blood version it was built for. Recorded outputs are kept as fixtures.
- **Compile errors** appear in `refusals`. An error in a generated file is mapped back to its feature line through the plan. All others are shown as Blood wrote them.
- **Selection** by tag expression, name or `file:line` is done on the plan. The chosen titles are passed to `blood test`. If many are chosen, whole generated files are run and extra results are dropped.
- **Durations:** we report Blood's per-test time if task 1.1 finds a way to get it. Otherwise JUnit gets the total for the suite only, and no invented numbers.
- **Saved results** go to `.haemo/last-run.json`, with a version field. Living docs (phase 4) read this file.
- **Dogfooding.** Steps in our own features run the built `haemo` in a temporary project and check exit codes, output and files.

## Test layers

| Capability | Layer |
|---|---|
| `test-running` | Unit on recorded JSON; end-to-end with our own features |
| `console-report` | Golden files, with and without colour |
| `ci-reports` | Golden files; JUnit checked against a schema, Cucumber JSON read by an existing Cucumber tool |

## Risks / Trade-offs

- [Blood changes its JSON] → One decoder, recorded fixtures, and a test that decodes live output.
- [Command lines get too long with many titles] → Fall back to whole files, as above.
- [Our tests use the tool they test] → The library keeps its plain Blood tests. Features cover only the command.
