# ci-reports Specification

## Purpose

Defines the files that `haemo test` writes for other tools: JUnit XML, Cucumber JSON, and the saved results of the last run.

## Requirements

### Requirement: Report files
`haemo test` SHALL accept `--report <format>=<path>` more than once, with the formats `junit` and `cucumber-json`. Reports SHALL be written whether tests pass or fail.

#### Scenario: Two reports in one run
- **WHEN** a run is given both formats
- **THEN** both files are written and the console report still appears

#### Scenario: Unknown format
- **WHEN** `--report html=x` is given
- **THEN** the command exits 2 before running and lists the formats

#### Scenario: Report cannot be written
- **WHEN** a report path is not writable
- **THEN** the command exits 2 after showing the results, and names the path

### Requirement: JUnit XML
The JUnit report SHALL have one test suite per feature and one test case per case, with failures, errors and skips.

#### Scenario: Failure in JUnit
- **WHEN** a case fails with a mismatch
- **THEN** its entry has a failure with the step, location and both values

#### Scenario: Unsafe characters in JUnit
- **WHEN** a value contains `<`, `&`, quotes or a control character
- **THEN** the file is still valid XML

#### Scenario: No invented durations
- **WHEN** Blood reports no time for a case
- **THEN** its entry has no time attribute

### Requirement: Cucumber JSON
The Cucumber JSON report SHALL follow the format that Cucumber tools read, with features, elements, steps, tags, locations and results.

#### Scenario: Steps in Cucumber JSON
- **WHEN** the second of three steps fails
- **THEN** the step results are `passed`, `failed` with a message, and `skipped`

#### Scenario: Existing tool reads the report
- **WHEN** a widely used Cucumber report generator reads the file
- **THEN** it accepts the file and shows the same totals

### Requirement: Saved results
Each run SHALL save its results in `.haemo/last-run.json` with a format version.

#### Scenario: Partial run
- **GIVEN** saved results for all cases
- **WHEN** one case is run on its own
- **THEN** only that case's saved result changes

#### Scenario: Saved file is unreadable
- **WHEN** the saved file is damaged or has an unknown version
- **THEN** it is replaced with a warning and the run is not affected
