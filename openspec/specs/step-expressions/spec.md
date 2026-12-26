# step-expressions Specification

## Purpose

Defines how the text of a step is matched against a Cucumber Expression, which arguments are captured, and how custom parameter types and invalid expressions are handled.

## Requirements

### Requirement: Cucumber Expressions
The library SHALL parse Cucumber Expressions with parameters `{name}`, optional text `(s)`, alternatives `a/b` and escapes. A step matches only when the whole text matches.

#### Scenario: Integer parameter
- **WHEN** `I have {int} items` is matched against `I have 42 items`
- **THEN** it matches and captures `42` as an `int`

#### Scenario: Optional text
- **WHEN** `I have {int} item(s)` is matched against `I have 1 item` and `I have 2 items`
- **THEN** both match

#### Scenario: Alternative text
- **WHEN** `I add/remove an item` is matched against `I remove an item`
- **THEN** it matches with no captures

#### Scenario: Partial text does not match
- **WHEN** `I have {int} items` is matched against `I have 42 items left`
- **THEN** it does not match

#### Scenario: Escaped braces
- **WHEN** `a \{literal\}` is matched against `a {literal}`
- **THEN** it matches with no captures

### Requirement: Built-in parameter types
The library SHALL support `{int}`, `{float}`, `{word}`, `{string}` and the anonymous `{}`.

#### Scenario: Quoted string
- **WHEN** `I add {string}` is matched against `I add "green tea"` and `I add 'green tea'`
- **THEN** both capture `green tea` without quotes

#### Scenario: Negative numbers
- **WHEN** `{int}` is matched against `-5` and `{float}` against `-0.5`
- **THEN** both match

#### Scenario: Word stops at a space
- **WHEN** `user {word}` is matched against `user Ada Lovelace`
- **THEN** it does not match

### Requirement: Custom parameter types
The library SHALL accept custom parameter types made of a name and one or more patterns.

#### Scenario: Custom type matches its patterns
- **GIVEN** a type `colour` with patterns `red` and `blue`
- **WHEN** `a {colour} car` is matched against `a red car` and `a green car`
- **THEN** only the first matches

#### Scenario: Duplicate type name
- **WHEN** a custom type is added with the name of an existing type
- **THEN** it is refused and the name is reported

### Requirement: Expression errors
An invalid expression SHALL be refused with the position of the problem and a hint for fixing it.

#### Scenario: Unknown parameter type
- **WHEN** an expression uses `{colour}` and no such type exists
- **THEN** the error names `colour` and lists the known types

#### Scenario: Unbalanced brace
- **WHEN** `I have {int items` is parsed
- **THEN** the error points to the opening brace

#### Scenario: Expression reference data agrees
- **WHEN** the conformance test runs over Cucumber's expression fixtures
- **THEN** every fixture that is not on the unsupported list agrees
