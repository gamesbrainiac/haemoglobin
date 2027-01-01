# property-scenarios Specification

## Purpose

Defines how outlines tagged `@property` run with many generated values: which generators example cells can use, which mistakes are reported before a run, and how a failure is reduced and replayed.

## Requirements

### Requirement: Generated inputs
A scenario outline tagged `@property` SHALL treat its example cells as generators and run its steps with many generated values. The generators SHALL be `int(low, high)`, `bool()`, `one_of(...)` and `text(max)`.

#### Scenario: Property holds
- **GIVEN** a property over `int(0, 1000)` that is true for every value
- **WHEN** `haemo test` runs
- **THEN** the case passes and the report shows how many inputs were tried

#### Scenario: Range includes both ends
- **WHEN** values are drawn from `int(1, 3)`
- **THEN** 1, 2 and 3 can all occur and nothing else can

#### Scenario: Negative range
- **WHEN** values are drawn from `int(-5, 5)`
- **THEN** every value is from -5 to 5

#### Scenario: Several placeholders
- **WHEN** an outline has two placeholders with their own generators
- **THEN** each step receives the values drawn for that run

#### Scenario: Text generator
- **WHEN** values are drawn from `text(10)`
- **THEN** each is valid text of at most 10 characters

### Requirement: Generator errors
Problems with generators SHALL be reported at the example cell or step before any test runs.

#### Scenario: Unknown generator
- **WHEN** a cell contains `integer(1, 2)`
- **THEN** the error gives the cell's location and lists the generators

#### Scenario: Empty range
- **WHEN** a cell contains `int(5, 1)`
- **THEN** the error says that the low end is above the high end

#### Scenario: Placeholder inside a parameter
- **WHEN** a step contains `"item <n>"` for a `{string}` parameter
- **THEN** the error says a placeholder must fill the whole parameter

#### Scenario: Generator does not fit the parameter
- **WHEN** `int(0, 1000)` is used for a `u8` parameter
- **THEN** the error shows both ranges

#### Scenario: Property tag on a plain scenario
- **WHEN** a scenario without examples is tagged `@property`
- **THEN** the error says that it needs an examples table

### Requirement: Smallest failing inputs
When a property fails, the report SHALL show the reduced inputs, the failing step and a command that replays that exact failure.

#### Scenario: Reduced inputs are shown
- **GIVEN** a property that fails for every value above 40
- **WHEN** `haemo test` runs
- **THEN** the report shows 41 as the input

#### Scenario: Replay command
- **WHEN** the replay command from the report is run
- **THEN** the same step fails with the same inputs

#### Scenario: Reduction cannot be reproduced
- **WHEN** replaying the reduced case does not fail
- **THEN** the report shows the original inputs and says that they were not reduced

#### Scenario: More inputs
- **WHEN** `haemo test --seeds 100` runs
- **THEN** each property tries 100 seeds and other cases run once

### Requirement: Host access in properties
A property whose steps reach the real file system, network or clock SHALL run like any other. Blood does not reduce its inputs, so a failure SHALL show the inputs it happened with, say that they were not reduced, and give a command that runs them again.

#### Scenario: Step needs the real file system
- **GIVEN** a suite whose layers include the real file system
- **WHEN** a property uses a step that reads a file
- **THEN** the property tries its inputs, and a failure shows them as not reduced, with a command that fails in the same way
