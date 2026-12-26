<!-- project: init -->

# Tags

Tags go on the line above a feature, a rule, a scenario or examples. A scenario also has the tags of everything
around it.

<!-- file: features/tags.feature -->

```gherkin
@greeting
Feature: Tags

  @smoke @timeout:5000
  Scenario: Quick
    When the visitor is greeted
    Then the greeting is "Hello, !"

  @wip
  Scenario: Not finished
    When a step that nobody wrote yet

  @skip
  Scenario: Left out for now
    When the visitor is greeted
```

## Selecting by tag

```sh
haemo test --tags "@greeting and not (@slow or @wip)"
```

<!-- output -->

```text
2 scenarios: 1 passed, 1 skipped
```

An expression has tags, `and`, `or`, `not` and brackets. `not` binds most tightly, then `and`, then `or`. The same
expressions work after `@before` and `@after` for [hooks](world-and-hooks.md).

With plain `blood test --tag smoke`, a tag has no `@`, and is in lower case, with `-` for anything other than
letters, digits, `_` and `-`.

## Tags with a meaning

| Tag | Meaning |
|---|---|
| `@skip` | The scenario is not run. Its steps still have to exist |
| `@wip` | Work in progress: the scenario is not run, and missing steps are only a warning |
| `@timeout:5000` | The scenario fails if it takes longer than this many milliseconds |
| `@property` | The outline is a [property](properties.md), whose examples are generators |

If there are several timeouts, the one closest to the scenario counts.
