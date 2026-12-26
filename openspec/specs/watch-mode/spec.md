# watch-mode Specification

## Purpose

Defines what `haemo watch` runs when files change, how it avoids needless runs, and how it stops without leaving programs behind.

## Requirements

### Requirement: Rerun on change
`haemo watch` SHALL run the selected cases once, then run again when a feature, a Blood source file or the settings change. It SHALL keep running after failures and errors.

#### Scenario: Feature changes
- **WHEN** one feature file is saved
- **THEN** only the cases of that feature run

#### Scenario: Step file changes
- **WHEN** a Blood source file is saved
- **THEN** all selected cases run

#### Scenario: Broken feature
- **WHEN** a feature is saved with a syntax error and then fixed
- **THEN** the error is shown, the command keeps running, and the fix starts a new run

#### Scenario: New feature file
- **WHEN** a feature file is added
- **THEN** its cases run

### Requirement: No wasted runs
Watch mode SHALL group changes that arrive together and SHALL ignore files it writes.

#### Scenario: Several saves at once
- **WHEN** five files are saved within 50 milliseconds
- **THEN** one run starts

#### Scenario: Own output is ignored
- **WHEN** a run writes generated files, saved results and reports
- **THEN** no further run starts

#### Scenario: Change during a run
- **WHEN** two files are saved while a run is in progress
- **THEN** exactly one more run follows

### Requirement: Clean exit
Pressing Ctrl-C SHALL stop the command and any test process it started.

#### Scenario: Stopped during a run
- **WHEN** Ctrl-C is pressed while tests are running
- **THEN** the command exits and leaves no `blood` process behind
