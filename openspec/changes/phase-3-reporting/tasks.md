# Tasks

After 1.2, the console report, both CI reports and the saved results can be built at the same time.

## 1. Result model

- [ ] 1.1 [model:sonnet] [after:phase-2-generation#7.1] Record real `blood --json test` output as fixtures: pass, step failure, hook failure, trap, bare assert, skip, compile error, no match and cached. Find out whether any flag gives per-test time, and update `docs/blood-findings.md`; verify: each fixture has a note on how to record it again
- [ ] 1.2 [model:sonnet] [after:phase-2-generation#7.1] Define the result model (`Run`, `Feature`, `Case`, `Step`, statuses and totals) with sample values for renderer tests; verify: unit tests cover totals and the overall status
- [ ] 1.3 [model:sonnet] [after:1.1] Decode Blood's JSON in one module. Cover "Unexpected output from Blood"; verify: every fixture decodes
- [ ] 1.4 [model:opus] [after:1.2,1.3] Join decoded results to the plan. Cover the remaining "Reading results" scenarios; verify: those tests pass

## 2. Running

- [ ] 2.1 [model:sonnet] [after:phase-2-generation#7.1] Select cases by tag, name, path and line, as a pure function over the plan. Cover "Selection"; verify: those tests pass
- [ ] 2.2 [model:sonnet] [after:phase-2-generation#7.1] Start `blood test` for a list of titles or files, and capture its output. Cover "Blood is not installed"; verify: tests with a fake `blood` pass, including the fallback to whole files
- [ ] 2.3 [model:sonnet] [after:1.4,2.1,2.2] Add `haemo test` with `--locked`, using a plain list of results until 3.1 is joined in 5.1. Cover "Run features with one command"; verify: those tests pass

## 3. Console

- [ ] 3.1 [model:sonnet] [after:1.2] Render the console report from the result model. Cover "Results by scenario and step" and "Rerun command"; verify: golden files match
- [ ] 3.2 [model:haiku] [after:3.1] Add colour handling in its own file. Cover "Terminal output"; verify: those tests pass

## 4. Report files

- [ ] 4.1 [model:sonnet] [after:1.2] Render JUnit XML. Cover "JUnit XML"; verify: golden files match and pass a JUnit schema check
- [ ] 4.2 [model:sonnet] [after:1.2] Render Cucumber JSON. Cover "Cucumber JSON"; verify: golden files match, and a common Cucumber report generator reads the file with the right totals
- [ ] 4.3 [model:sonnet] [after:1.2] Read, merge and write saved results. Cover "Saved results"; verify: those tests pass

## 5. Joining up

- [ ] 5.1 [model:sonnet] [after:2.3,3.2,4.1,4.2,4.3] Connect the console report, `--report` and saved results to `haemo test`. Cover "Report files"; verify: those tests pass
- [ ] 5.2 [model:sonnet] [after:5.1] Write steps for our own features: a temporary project, running `haemo`, and checking exit code, output and files. Add a first feature for `generate` and `check`; verify: `haemo test` passes in the repository root
- [ ] 5.3 [model:haiku] [after:5.2] Write our own features for `haemo test`: selection, failures and reports; verify: `haemo test` passes

## 6. Phase gate

- [ ] 6.1 [model:sonnet] [after:5.3] Add our own features to `scripts/verify`, and time `haemo test` on 500 generated cases to find any slow part of our own; verify: `scripts/verify` exits 0 with trace set to this change, and the timing is recorded in `docs/blood-findings.md`
