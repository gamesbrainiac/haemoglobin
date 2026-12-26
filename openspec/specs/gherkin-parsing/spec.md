# gherkin-parsing Specification

## Purpose

Defines how feature files become a syntax tree and then runnable cases, which syntax errors are reported and where, and how closely this follows Cucumber's reference behaviour.

## Requirements

### Requirement: Gherkin syntax
The parser SHALL accept features, rules, backgrounds, scenarios, scenario outlines, examples, tags, descriptions, comments, doc strings, data tables, and the step keywords `Given`, `When`, `Then`, `And`, `But` and `*`, including the English synonyms Cucumber defines. Every node SHALL carry its line and column.

#### Scenario: Minimal feature
- **WHEN** a feature with one scenario and one step is parsed
- **THEN** the tree holds that feature, scenario and step with their source lines

#### Scenario: Rules group scenarios
- **WHEN** a feature with two rules is parsed
- **THEN** each scenario belongs to the rule it was written under

#### Scenario: Keyword synonyms
- **WHEN** a feature uses `Example:`, `Scenario Template:` and `Scenarios:`
- **THEN** they parse as a scenario, an outline and an examples block

#### Scenario: Comments and blank lines
- **WHEN** comments and blank lines appear between steps
- **THEN** the steps are unchanged and keep their own line numbers

#### Scenario: Windows line endings
- **WHEN** the same feature is parsed with LF and with CRLF line endings
- **THEN** both give the same tree

#### Scenario: Empty file
- **WHEN** a file with no feature is parsed
- **THEN** the result is an empty document with no error

### Requirement: Step arguments
The parser SHALL attach at most one doc string or data table to a step. It SHALL remove doc string indentation and process table cell escapes as Cucumber does.

#### Scenario: Doc string indentation
- **GIVEN** a doc string whose opening quotes are indented by six spaces
- **WHEN** it is parsed
- **THEN** up to six leading spaces are removed from each of its lines

#### Scenario: Doc string media type
- **WHEN** a doc string opens with three quotes followed by `json`
- **THEN** its media type is `json`

#### Scenario: Escaped table cells
- **WHEN** a cell contains `\|`, `\\` or `\n`
- **THEN** it reads as a pipe, a backslash or a newline

#### Scenario: Uneven table
- **WHEN** a table row has a different number of cells from the first row
- **THEN** parsing reports an error at that row

### Requirement: Syntax errors
The parser SHALL report every syntax error it can find in one run. Each error SHALL have a line, a column and a message saying what was expected.

#### Scenario: Unexpected line
- **WHEN** plain text appears between two steps
- **THEN** the error gives that line and lists what could appear there

#### Scenario: Several errors in one file
- **GIVEN** a feature with an uneven table and, in a later scenario, an unexpected line
- **WHEN** it is parsed
- **THEN** both errors are reported in line order

#### Scenario: Unclosed doc string
- **WHEN** the file ends inside a doc string
- **THEN** the error points to the line where the doc string opened

#### Scenario: Unsupported language
- **WHEN** a file starts with `# language: fr`
- **THEN** the error says only English keywords are supported

### Requirement: Runnable cases
The library SHALL expand a feature into cases. A case SHALL hold the feature, rule and scenario names, its tags, its steps in running order, and the source line of the scenario and, for an outline, of the example row.

#### Scenario: Backgrounds come first
- **GIVEN** a feature background, a rule background and a scenario
- **WHEN** the feature is expanded
- **THEN** the case runs the feature background, then the rule background, then the scenario's steps

#### Scenario: Outline rows become cases
- **GIVEN** an outline with examples blocks of two rows and one row
- **WHEN** the feature is expanded
- **THEN** there are three cases, each with the line of its row

#### Scenario: Placeholders in step arguments
- **WHEN** an outline uses `<item>` in step text, in a doc string and in a table cell
- **THEN** all three are replaced with the row's value

#### Scenario: Unknown placeholder
- **WHEN** an outline step uses `<price>` and no examples column has that name
- **THEN** expansion reports an error at that step

#### Scenario: Tag inheritance
- **GIVEN** tags on the feature, rule, outline and examples block
- **WHEN** the feature is expanded
- **THEN** each case carries all of them, without duplicates

#### Scenario: Scenario without steps
- **WHEN** a scenario has no steps
- **THEN** it expands to a case marked as empty

### Requirement: Cucumber conformance
The parser SHALL give the same tree and cases as Cucumber's reference data for every supported fixture. Each unsupported fixture SHALL be listed with a reason.

#### Scenario: Reference fixtures agree
- **WHEN** the conformance test runs over the valid and invalid fixtures
- **THEN** every fixture that is not on the unsupported list agrees with the reference

#### Scenario: Unlisted fixture is a failure
- **WHEN** a fixture neither agrees nor is on the unsupported list
- **THEN** the conformance test fails and names it
