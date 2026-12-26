## MODIFIED Requirements

### Requirement: Tags
Case tags SHALL become Blood test tags, apart from the reserved ones. The `@property` tag SHALL make generation produce a property test.

#### Scenario: Filter by tag
- **GIVEN** one case tagged `@smoke` and one without tags
- **WHEN** `blood test --tag smoke` runs
- **THEN** only the first runs

#### Scenario: Skipped case
- **WHEN** a case is tagged `@skip` or `@wip`
- **THEN** its test is reported as skipped

#### Scenario: Property tag
- **WHEN** an outline is tagged `@property`
- **THEN** each example row becomes one property test that takes a seed and a tape
