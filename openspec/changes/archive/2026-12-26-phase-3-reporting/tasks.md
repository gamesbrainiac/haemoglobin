# Tasks

After 1.2, the console report, both CI reports and the saved results can be built at the same time.

## 1. Result model

- [x] 1.1 [model:sonnet] [after:phase-2-generation#7.1] Record real `blood --json test` output as fixtures: pass, step failure, hook failure, trap, bare assert, skip, compile error, no match and cached. Find out whether any flag gives per-test time, and update `docs/blood-findings.md`; verify: each fixture has a note on how to record it again
- [x] 1.2 [model:sonnet] [after:phase-2-generation#7.1] Define the result model (`Run`, `Feature`, `Case`, `Step`, statuses and totals) with sample values for renderer tests; verify: unit tests cover totals and the overall status
- [x] 1.3 [model:sonnet] [after:1.1] Decode Blood's JSON in one module. Cover "Unexpected output from Blood"; verify: every fixture decodes
- [x] 1.4 [model:opus] [after:1.2,1.3] Join decoded results to the plan. Cover the remaining "Reading results" scenarios; verify: those tests pass

## 2. Running

- [x] 2.1 [model:sonnet] [after:phase-2-generation#7.1] Select cases by tag, name, path and line, as a pure function over the plan. Cover "Selection"; verify: those tests pass
- [x] 2.2 [model:sonnet] [after:phase-2-generation#7.1] Start `blood test` for a list of titles or files, and capture its output. Cover "Blood is not installed"; verify: tests with a fake `blood` pass, including the fallback to whole files
- [x] 2.3 [model:sonnet] [after:1.4,2.1,2.2] Add `haemo test` with `--locked`, using a plain list of results until 3.1 is joined in 5.1. Cover "Run features with one command"; verify: those tests pass

## 3. Console

- [x] 3.1 [model:sonnet] [after:1.2] Render the console report from the result model. Cover "Results by scenario and step" and "Rerun command"; verify: golden files match
- [x] 3.2 [model:haiku] [after:3.1] Add colour handling in its own file. Cover "Terminal output"; verify: those tests pass

## 4. Report files

- [x] 4.1 [model:sonnet] [after:1.2] Render JUnit XML. Cover "JUnit XML"; verify: golden files match and pass a JUnit schema check
- [x] 4.2 [model:sonnet] [after:1.2] Render Cucumber JSON. Cover "Cucumber JSON"; verify: golden files match, and a common Cucumber report generator reads the file with the right totals
- [x] 4.3 [model:sonnet] [after:1.2] Read, merge and write saved results. Cover "Saved results"; verify: those tests pass

## 5. Joining up

- [x] 5.1 [model:sonnet] [after:2.3,3.2,4.1,4.2,4.3] Connect the console report, `--report` and saved results to `haemo test`. Cover "Report files"; verify: those tests pass
- [x] 5.2 [model:sonnet] [after:5.1] Write steps for our own features: a temporary project, running `haemo`, and checking exit code, output and files. Add a first feature for `generate` and `check`; verify: `haemo test` passes in the repository root
- [x] 5.3 [model:haiku] [after:5.2] Write our own features for `haemo test`: selection, failures and reports; verify: `haemo test` passes

## 6. Phase gate

- [x] 6.1 [model:sonnet] [after:5.3] Add our own features to `scripts/verify`, and time `haemo test` on 500 generated cases to find any slow part of our own; verify: `scripts/verify` exits 0 with trace set to this change, and the timing is recorded in `docs/blood-findings.md`
