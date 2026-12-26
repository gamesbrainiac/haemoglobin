# Phase 3: Running and reporting

## Why

After phase 2 a feature runs, but failures appear in the compiler's words. This phase makes one command, `haemo test`, that runs features and explains results by scenario and step, for people and for CI. It is also the point where Haemoglobin starts testing itself with its own features.

## What Changes

- Add `haemo test`: generate, run `blood test`, and read its results.
- Show results by feature, scenario and step, with locations, values and a rerun command.
- Write JUnit XML and Cucumber JSON reports.
- Save the last results for later tools.
- Write Haemoglobin's own command-line features and run them with Haemoglobin.

## Out of scope

- Running tests without the Blood toolchain, or our own parallel scheduler.
- Cucumber Messages (NDJSON).
- Per-step durations. Blood does not report them.
- Uploading reports anywhere.

## Capabilities

### New Capabilities

- `test-running`: the `haemo test` command, selection, and reading Blood's results.
- `console-report`: what a person sees in the terminal.
- `ci-reports`: JUnit XML, Cucumber JSON and the saved results file.

### Modified Capabilities

None.

## Impact

- `apps/haemo` starts processes for the first time.
- Relies on the output of `blood --json test`, which has no version of its own.
- New `features/` folder at the repository root for our own acceptance tests.
