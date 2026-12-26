# matchers Specification

## Purpose

Defines what step functions use from the `haemo` runtime package: matchers that check a result and explain a mismatch, and data tables that a step can read by row, column name or key.

## Requirements

### Requirement: Matchers fail with both values
Every matcher SHALL return normally on success. On a mismatch it SHALL fail with `haemo.Mismatch`, which holds a label, the wanted value and the actual value as text.

#### Scenario: Equal values pass
- **WHEN** `haemo.equal("total", 3, 3)` is called
- **THEN** it returns without failing

#### Scenario: Different values report both
- **WHEN** `haemo.equal("total", 3, 4)` is called with 3 as the actual value
- **THEN** it fails with label `total`, wanted `4` and actual `3`

#### Scenario: Cleanup runs after a mismatch
- **GIVEN** a function that defers a cleanup call and then calls a matcher that fails
- **WHEN** the function is called
- **THEN** the cleanup call has run by the time the caller sees the failure

### Requirement: Core matcher set
The runtime SHALL provide matchers for equality, inequality, truth, ordering, text and list containment, emptiness, presence of an `Option`, and closeness of two floats within a tolerance.

#### Scenario: Text does not contain
- **WHEN** `haemo.contains_text("message", "hello", "bye")` is called
- **THEN** it fails, and the failure shows both the text searched and the text wanted

#### Scenario: List contains item
- **WHEN** a list holding `tea` and `milk` is checked for `milk`
- **THEN** the matcher returns without failing

#### Scenario: Missing option value
- **WHEN** `haemo.some("user", value)` is called with `.None`
- **THEN** it fails with actual `None`

#### Scenario: Present option value is returned
- **WHEN** `haemo.some("user", value)` is called with `.Some("Ada")`
- **THEN** it returns `Ada`

#### Scenario: Float outside tolerance
- **WHEN** 1.0 is compared with 1.2 using a tolerance of 0.1
- **THEN** the matcher fails and shows the tolerance

#### Scenario: NaN is never close
- **WHEN** NaN is compared with NaN using any tolerance
- **THEN** the matcher fails

### Requirement: Readable multi-line differences
When either value of a text comparison spans several lines, the failure SHALL include a line-by-line difference.

#### Scenario: Multi-line text differs on one line
- **GIVEN** two three-line texts that differ on line 2
- **WHEN** they are compared for equality
- **THEN** the failure marks line 2 as removed and added, and shows lines 1 and 3 unchanged

### Requirement: Data tables
The runtime SHALL provide `haemo.Table`, with access to raw rows, to rows keyed by the header row, and to two-column tables as key and value pairs.

#### Scenario: Rows keyed by header
- **GIVEN** a table with header `name, price` and one row `tea, 3`
- **WHEN** its records are read
- **THEN** there is one record whose `price` is `3`

#### Scenario: Unknown column
- **WHEN** a record is asked for a column that is not in the header
- **THEN** it fails with the column asked for and the columns available

#### Scenario: Duplicate header
- **GIVEN** a table whose header names `price` twice
- **WHEN** its records are read
- **THEN** it fails and names the duplicated column

#### Scenario: Key and value table with the wrong width
- **GIVEN** a table with three columns
- **WHEN** it is read as key and value pairs
- **THEN** it fails and reports the number of columns
