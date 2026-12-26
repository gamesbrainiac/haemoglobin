# step-binding Specification

## Purpose

Defines how each step of a feature is joined to exactly one step function, how its arguments are checked against that function, and what users see when a step is missing, ambiguous or does not fit.

## Requirements

### Requirement: One function per step
Each step SHALL bind to exactly one function. The step keyword SHALL NOT affect matching. All binding problems in a suite SHALL be reported in one run.

#### Scenario: Keyword does not matter
- **GIVEN** a function annotated `@given a cart`
- **WHEN** a feature has the step `And a cart`
- **THEN** it binds to that function

#### Scenario: Ambiguous step
- **GIVEN** the expressions `I add {string}` and `I add {word}`
- **WHEN** a step matches both
- **THEN** the error gives the step's location and both functions with their locations

#### Scenario: Duplicate expression
- **WHEN** two functions have the same expression
- **THEN** an error names both, even if no feature uses the expression

#### Scenario: Problems are reported together
- **GIVEN** one missing step and one ambiguous step in different features
- **WHEN** binding runs
- **THEN** both are reported

### Requirement: Missing steps
A step with no matching function SHALL be an error that includes a ready-to-paste function.

#### Scenario: Suggested function
- **WHEN** no function matches `When I pay 20 with "Visa"`
- **THEN** the suggestion is annotated `@when I pay {int} with {string}` and takes the World, an integer and text

#### Scenario: Suggestion for a table
- **WHEN** a missing step has a data table
- **THEN** the suggested function ends with a `haemo.Table` parameter

#### Scenario: Same missing step used twice
- **WHEN** two scenarios use the same missing step
- **THEN** one function is suggested and both locations are listed

#### Scenario: Near miss
- **WHEN** a missing step differs from a known expression by one word
- **THEN** the error also shows that expression

#### Scenario: Unfinished scenario
- **WHEN** a missing step is in a case tagged `@wip`
- **THEN** it is a warning and the case is generated as skipped

### Requirement: Argument checking
Binding SHALL check that captured values and any step argument fit the function's parameters.

#### Scenario: Wrong number of parameters
- **WHEN** an expression has two parameters and its function takes one after the World
- **THEN** the error shows the expression and the signature

#### Scenario: Incompatible type
- **WHEN** `{string}` lines up with a `u64` parameter
- **THEN** the error names the parameter, its type and the types that `{string}` allows

#### Scenario: Integer out of range
- **WHEN** a step passes `300` to a `u8` parameter, or `-1` to an unsigned one
- **THEN** the error gives the step's location and the allowed range

#### Scenario: Doc string parameter
- **WHEN** a step has a doc string and its function ends with a `str` parameter
- **THEN** the doc string text is passed to it

#### Scenario: Table not expected
- **WHEN** a step has a data table and its function has no `haemo.Table` parameter
- **THEN** an error is reported at the table
