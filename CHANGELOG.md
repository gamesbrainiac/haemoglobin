# Changelog

The versions of the command and of the `haemo` package are always the same. Until 1.0, any version can
change how things work.

## 0.1.0

The first release. It supports Blood 0.0.23, on macOS arm64, Linux x86-64 and Linux arm64.

- `haemo init`, `generate` and `check`: Gherkin features and annotated step functions become ordinary Blood
  tests. Missing, ambiguous and unsuitable steps are reported with their place, and missing ones with a function
  to paste.
- `haemo test`: results by scenario and step, selection by tag, name, path and line, and reports as JUnit XML
  and Cucumber JSON.
- `@property` scenarios, which try many generated values and show the smallest ones that fail.
- `haemo watch`, which runs what is affected by a change.
- `haemo docs`, which writes the features and their results as a website that works without a network.
- The `haemo` package, with matchers, data tables and the World and hooks that generated tests use.
