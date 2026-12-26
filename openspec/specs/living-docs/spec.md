# living-docs Specification

## Purpose

Defines the website that `haemo docs` writes from the features and their latest results: what its pages show, how readers find scenarios, and how it stays readable offline, by keyboard and without colour.

## Requirements

### Requirement: Static site
`haemo docs` SHALL write an index and one page per feature that work when opened from disk, without a network connection.

#### Scenario: Site for the example project
- **WHEN** `haemo docs --out site` runs in the example project
- **THEN** the index links to a page for each feature, and each page shows its descriptions, rules, scenarios, steps, tables and doc strings

#### Scenario: No network requests
- **WHEN** a page is opened
- **THEN** it loads nothing from another file or address, apart from links the reader follows

#### Scenario: Text is escaped
- **WHEN** a feature contains `<script>` in a step
- **THEN** the page shows it as text

#### Scenario: Folder with other files
- **GIVEN** an output folder that has files and was not made by `haemo docs`
- **WHEN** the command runs
- **THEN** it exits 2 and changes nothing

### Requirement: Latest results
Pages SHALL show each case's result from the saved results, and the time of that run.

#### Scenario: Failed step in the docs
- **WHEN** the last run had a failing step
- **THEN** its page marks that step and shows the message

#### Scenario: Never run
- **WHEN** there are no saved results
- **THEN** the site is still written and every case is marked "not run"

#### Scenario: Scenario edited since the last run
- **WHEN** a scenario's steps changed after its result was saved
- **THEN** it is marked "not run"

### Requirement: Finding scenarios
The index SHALL let readers filter by text, tag and status.

#### Scenario: Filter by tag
- **WHEN** a reader chooses the tag `@smoke`
- **THEN** only scenarios with that tag are listed

#### Scenario: Scripts are turned off
- **WHEN** scripts are disabled in the browser
- **THEN** all features and scenarios can still be read

### Requirement: Accessible pages
Pages SHALL be usable by keyboard, SHALL meet WCAG 2.2 AA contrast in light and dark themes, and SHALL NOT show status by colour alone.

#### Scenario: Keyboard use
- **WHEN** a reader uses only the keyboard
- **THEN** every filter and link can be reached, with a visible focus mark

#### Scenario: Status without colour
- **WHEN** a page is viewed without colour
- **THEN** each status can still be read as text
