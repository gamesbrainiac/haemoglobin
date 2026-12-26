# console-report Specification

## Purpose

Defines what `haemo test` shows in a terminal: results by feature, scenario and step, how to run a failed case again, and when colour is used.

## Requirements

### Requirement: Results by scenario and step
The default report SHALL show failed cases in full and passed cases briefly, and end with counts of cases and steps.

#### Scenario: Failed case
- **WHEN** a step fails with a mismatch
- **THEN** the report shows the case's steps with their status, the feature path and line, the wanted and actual values, and the step function's location

#### Scenario: Passing run is short
- **WHEN** every case passes
- **THEN** the report has one line per feature and the totals

#### Scenario: Verbose report
- **WHEN** `--verbose` is given
- **THEN** every step of every case is shown

#### Scenario: Skipped cases
- **WHEN** cases are skipped
- **THEN** the totals include them, and the verbose report shows why

### Requirement: Rerun command
Each failed case SHALL be followed by a command that runs only that case.

#### Scenario: Rerun an outline row
- **WHEN** one row of an outline fails
- **THEN** the command shown uses the path and line of that row

### Requirement: Terminal output
Colour SHALL be used only on a terminal and never when `NO_COLOR` is set. Status SHALL NOT be shown by colour alone.

#### Scenario: Piped output
- **WHEN** the output is not a terminal
- **THEN** it has no colour codes, and each status is readable as text or a symbol

#### Scenario: Forced colour
- **WHEN** `--color always` is given and the output is piped
- **THEN** colour codes are present
