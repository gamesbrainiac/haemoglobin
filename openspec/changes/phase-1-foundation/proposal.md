# Phase 1: Foundation and parsers

## Why

Blood has no BDD framework that we could find. Everything later depends on three pure libraries (matchers, a Gherkin parser and step expressions) and on a repository where checks can run. These parts do not depend on each other, so they can be built side by side.

## What Changes

- Create the Blood workspace, pinned to toolchain 0.0.23, with one `verify` command.
- Add a check that every spec scenario has a test.
- Add the `haemo` runtime package: failure types, matchers and data tables.
- Add a Gherkin parser that follows Cucumber's reference behaviour, and expands scenarios into runnable cases.
- Add Cucumber Expressions: parsing, matching and typed arguments.

## Out of scope

- Reading files, finding step functions or generating tests (phase 2).
- Gherkin keywords in languages other than English, and Markdown feature files (`.feature.md`).
- Regular expressions as step definitions.
- Windows.

## Capabilities

### New Capabilities

- `dev-workflow`: the repository's build, verification and traceability checks.
- `matchers`: the functions a step calls to check a result, and how they fail.
- `gherkin-parsing`: turning feature text into a syntax tree and runnable cases.
- `step-expressions`: matching step text against expressions and extracting typed arguments.

### Modified Capabilities

None.

## Impact

- New packages `pkg/haemo`, `pkg/gherkin`, `pkg/engine` and `tools/trace`.
- Test data copied from `cucumber/gherkin` v43.1.2 and `cucumber/cucumber-expressions` v20.2.0. Both are MIT licensed, so their notices are kept.
- Developers need Blood 0.0.23 installed.
