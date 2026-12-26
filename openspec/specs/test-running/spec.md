# test-running Specification

## Purpose

Defines how `haemo test` generates and runs the tests: which cases it selects, how it reads Blood's results into a result for each case and step, and its exit codes.

## Requirements

### Requirement: Run features with one command
`haemo test` SHALL generate, run the generated tests with `blood test`, and report the result of every selected case. It SHALL exit 0 when all passed or were skipped, 1 when any failed or has no result, and 2 when the run could not start.

#### Scenario: All cases pass
- **GIVEN** the example project
- **WHEN** `haemo test` runs
- **THEN** it exits 0 and reports each case once

#### Scenario: A case fails
- **WHEN** one case fails
- **THEN** the command exits 1

#### Scenario: Missing step stops the run
- **WHEN** a feature has a missing step
- **THEN** the command exits 2 with the suggested function and does not run Blood

#### Scenario: Blood is not installed
- **WHEN** `blood` cannot be started
- **THEN** the command exits 2 and says where to get it

#### Scenario: Locked run
- **GIVEN** stale generated files
- **WHEN** `haemo test --locked` runs
- **THEN** it exits 2, changes no files and lists what is stale

### Requirement: Selection
The command SHALL select cases by tag expression, by part of a name, by feature path, or by path and line. Several kinds together SHALL narrow the selection.

#### Scenario: Tag expression
- **WHEN** `haemo test --tags "@smoke and not @slow"` runs
- **THEN** only cases that match are run

#### Scenario: Path and line
- **WHEN** `haemo test features/cart.feature:12` runs and line 12 is inside a scenario
- **THEN** only the cases of that scenario are run

#### Scenario: Line of an example row
- **WHEN** the line is that of one example row
- **THEN** only that row's case is run

#### Scenario: Nothing selected
- **WHEN** no case matches the selection
- **THEN** the command exits 2 and says that nothing matched

### Requirement: Reading results
The command SHALL give every selected case a result, and SHALL work out step results from the reported failure.

#### Scenario: Steps around a failure
- **WHEN** the second of three steps fails
- **THEN** the steps are passed, failed and skipped

#### Scenario: Hook failure
- **WHEN** a `@before` hook fails
- **THEN** the hook is shown as failed and every step as skipped

#### Scenario: Trap in a step
- **WHEN** a step function used once in the case traps
- **THEN** that step is marked failed, with the trap's name and source line

#### Scenario: Failure that cannot be placed
- **WHEN** a test fails without naming a step
- **THEN** the case is failed, its steps are unknown and Blood's message is shown

#### Scenario: Case without a result
- **WHEN** Blood's output has no entry for a selected case
- **THEN** the case is reported as unknown and the command exits 1

#### Scenario: Compile error in a step file
- **WHEN** a step file has a type error
- **THEN** the command exits 2 and shows Blood's message with its location

#### Scenario: Unexpected output from Blood
- **WHEN** a field the decoder needs is missing
- **THEN** the command exits 2 and names the field and the Blood version supported
