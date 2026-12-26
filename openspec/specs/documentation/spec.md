# documentation Specification

## Purpose

Defines what the user guide covers, and that its examples are run so that they cannot fall behind the command.

## Requirements

### Requirement: User guide
The guide SHALL cover installation, a first feature, step definitions, the World, hooks, layers, parameter types, tables, tags, property scenarios, reports, watch mode, living docs, settings, CI setup and known limits.

#### Scenario: Known limits are stated
- **WHEN** a reader opens the page on limits
- **THEN** it says that a trap or bare `assert` skips `@after` hooks, that hooks cannot run once per suite, and that Blood is pre-alpha

#### Scenario: Every command is documented
- **WHEN** the guide is compared with `haemo --help`
- **THEN** every command and option appears in the guide

### Requirement: Tested examples
Every Blood, Gherkin and shell example in the guide SHALL be checked by `scripts/verify`, unless it is marked with a reason.

#### Scenario: Broken example
- **WHEN** an example no longer works
- **THEN** verification fails and names the page and line
