# test-generation Specification

## Purpose

Defines the Blood tests that `haemo generate` writes for each case: their titles, tags, running order, cleanup and failure messages, and how generated files are kept safe, repeatable and up to date.

## Requirements

### Requirement: One test per case
`haemo generate` SHALL write one Blood test for each case, titled with the feature, rule and scenario names. The generated files SHALL run with plain `blood test`.

#### Scenario: Generated tests run
- **GIVEN** the example project
- **WHEN** `haemo generate` and then `blood test` run
- **THEN** every case appears as a test and passes

#### Scenario: Outline rows are numbered
- **WHEN** an outline has three rows
- **THEN** its tests end with `#1`, `#2` and `#3`

#### Scenario: Clashing names
- **WHEN** two scenarios in one feature have the same name
- **THEN** each title also has its line number

#### Scenario: Special characters
- **WHEN** a scenario name or step text contains quotes, backslashes, `$` or non-ASCII letters
- **THEN** the generated file compiles and the step receives the exact text

#### Scenario: Empty scenario
- **WHEN** a case has no steps
- **THEN** its test is skipped with the reason `no steps`

### Requirement: Running order and cleanup
A generated test SHALL build a new World, run `@before` hooks in declared order, run the steps, and run `@after` hooks in reverse order. It SHALL stop at the first failing step.

#### Scenario: After hooks run on failure
- **GIVEN** a case whose second step fails and which has an `@after` hook
- **WHEN** its test runs
- **THEN** the hook runs and the third step does not

#### Scenario: State is not shared
- **WHEN** two cases each add one item to an empty cart
- **THEN** each sees one item

#### Scenario: Failing before hook
- **WHEN** a `@before` hook fails
- **THEN** no step runs, `@after` hooks run, and the failure is reported as a hook failure

#### Scenario: Failing after hook
- **WHEN** every step passes and an `@after` hook fails
- **THEN** the test fails and names the hook

#### Scenario: Step failure wins
- **WHEN** a step and then an `@after` hook fail
- **THEN** the step's failure is the one reported

### Requirement: Failure messages
A failed test SHALL report the feature file, the step's line and the step's error in a versioned machine-readable form.

#### Scenario: Mismatch names the step
- **GIVEN** a step on line 8 whose matcher wants 4 and gets 3
- **WHEN** its test runs
- **THEN** the message holds the feature path, line 8, `4` and `3`

#### Scenario: Step with its own error type
- **WHEN** a step that can fail with `haemo.Mismatch` or `std.sys.IoError` fails with the second
- **THEN** the message shows the error's value

#### Scenario: Step with several error types
- **WHEN** a step can fail with two error types of its own
- **THEN** the generated file compiles and the message lists the possible types

### Requirement: Tags
Case tags SHALL become Blood test tags, apart from the reserved ones.

#### Scenario: Filter by tag
- **GIVEN** one case tagged `@smoke` and one without tags
- **WHEN** `blood test --tag smoke` runs
- **THEN** only the first runs

#### Scenario: Skipped case
- **WHEN** a case is tagged `@skip` or `@wip`
- **THEN** its test is reported as skipped

### Requirement: Unsupported property scenarios
Generation SHALL refuse the `@property` tag until property scenarios are supported.

#### Scenario: Property tag before support exists
- **WHEN** a case is tagged `@property`
- **THEN** generation reports that property scenarios are not supported yet

### Requirement: Safe and repeatable writing
Generation SHALL be repeatable byte for byte. It SHALL only replace or delete files it generated, and SHALL write nothing when there are errors.

#### Scenario: Second run changes nothing
- **WHEN** `haemo generate` runs twice
- **THEN** the second run writes no files

#### Scenario: Deleted feature
- **WHEN** a feature file is deleted and `haemo generate` runs
- **THEN** its generated file is deleted

#### Scenario: Hand-written file in the way
- **GIVEN** a file without the generated marker at an output path
- **WHEN** `haemo generate` runs
- **THEN** it exits 2, names the file and changes nothing

#### Scenario: Errors stop all writing
- **GIVEN** one valid feature and one with a missing step
- **WHEN** `haemo generate` runs
- **THEN** it exits 2 and no file is changed

#### Scenario: Repairing a stale file
- **GIVEN** a generated file that no longer compiles because a step was renamed
- **WHEN** `haemo generate` runs
- **THEN** the file is replaced and `blood test` runs again

### Requirement: Staleness check
`haemo check` SHALL compare generated files with what would be generated, without writing.

#### Scenario: Files are current
- **WHEN** `haemo check` runs straight after `haemo generate`
- **THEN** it exits 0

#### Scenario: Files are stale
- **GIVEN** a feature that was edited after generation
- **WHEN** `haemo check` runs
- **THEN** it exits 1, lists the files that differ and suggests `haemo generate`
