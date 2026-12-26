# dev-workflow Specification

## Purpose

Defines the checks every change to this repository must pass: one command that runs them all, and a trace from each spec scenario to the test that covers it.

## Requirements

### Requirement: Single verification command
The repository SHALL provide `scripts/verify`, which runs type checking, linting, all tests and the traceability check, and exits non-zero if any of them fails.

#### Scenario: All checks pass
- **GIVEN** a checkout with no problems
- **WHEN** `scripts/verify` runs
- **THEN** it exits 0

#### Scenario: Failing step is named
- **GIVEN** a checkout with one failing test
- **WHEN** `scripts/verify` runs
- **THEN** it exits non-zero and its last line names the step that failed

#### Scenario: Wrong toolchain
- **GIVEN** the `blood` on the PATH is not the pinned version and cannot switch to it
- **WHEN** `scripts/verify` runs
- **THEN** it exits non-zero and prints the version required and the version found

### Requirement: Spec-to-test traceability
The trace tool SHALL match each scenario in the specs of a chosen change, and in the main specs, to a test titled `[<capability>] <scenario name>`.

#### Scenario: Scenario without a test
- **GIVEN** a spec scenario that no test title names
- **WHEN** the trace tool runs
- **THEN** it reports the capability and scenario name and exits 1

#### Scenario: Test names an unknown scenario
- **GIVEN** a test titled `[matchers] No such scenario`
- **WHEN** the trace tool runs
- **THEN** it reports that title as unknown and exits 1

#### Scenario: Future phases are ignored
- **GIVEN** the tool is asked to check `phase-1-foundation`
- **WHEN** scenarios in `phase-2-generation` have no tests
- **THEN** they are not reported

#### Scenario: Modified requirement replaces the old one
- **GIVEN** a change that modifies a requirement in the main specs
- **WHEN** the tool checks that change
- **THEN** only the modified requirement's scenarios are expected
