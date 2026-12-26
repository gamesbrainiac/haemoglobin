<!-- project: init -->

# Step definitions

A step definition is a public Blood function with a comment that says which steps it is for. `haemo` looks
for them in every `.blood` file under `steps`.

<!-- append: steps/greeting.blood -->

```blood
/// A visitor who comes back is greeted in another way.
///
/// @when {string} comes back after {int} day(s)
pub fn comes_back(mut w: World, name: str, days: u64) {
    w.greeting = if days == 1 { "Hello again, $name!" } else { "Long time no see, $name!" }
}
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: Coming back
    When "Ada" comes back after 1 day
    Then the greeting is "Hello again, Ada!"
```

- **The annotation** is a line of the doc comment that starts with `@given`, `@when`, `@then` or `@step`.
  The other lines are ordinary documentation.
- **The keyword does not matter for matching.** A `@given` function also serves `When` steps. Choose the one
  that reads best, or `@step` if none does.
- **The expression** has to match the whole step. `{string}` and `{int}` are parameters, `day(s)` makes the
  `s` optional, and `a/an` accepts either word. See [expressions](expressions.md).
- **The first parameter** is always the World, as `mut`. The others get the values from the step, in order.
- **A [table or doc string](tables.md)** under the step becomes the last parameter.

One function can have several annotations:

<!-- append: steps/greeting.blood -->

```blood
/// @then nobody is greeted
/// @then there is no greeting
pub fn no_greeting(mut w: World) fails { haemo.Mismatch } { haemo.empty_text("greeting", w.greeting)? }
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: An empty shop
    Given a visitor called ""
    Then nobody is greeted
    And there is no greeting
```

## Failing

A step fails when its function fails. List the errors in `fails`, as in any Blood function, and use `?` to
pass them on:

- [Matchers](matchers.md) such as `haemo.equal` compare values and fail with a `haemo.Mismatch`, which the
  report shows as what was wanted and what it got.
- Errors of your own code can go straight through. They need to implement `Show` for the report to show
  them, which `@derive(Show)` does.
- If a step lists more than one error type besides `haemo.Mismatch`, the report can only name the types.
  Use a single enum of your own to see the value.

Do not use a bare `assert` in a step. It ends the test at once, so
[`@after` hooks do not run](limits.md).

## Finding steps

`haemo steps` lists every step with its function and how often features use it:

```sh
haemo steps
```

<!-- output -->

```text
the visitor is greeted
    shop.steps.greet  steps/greeting.blood:16  1 use
...
```

`haemo steps --unused` lists only the ones that no feature uses.

## When a step does not fit

These are errors before any test runs, each with its file and line:

- **No function matches.** You get a function to paste, and the closest expression if there is one that
  differs by a word. In a scenario tagged [`@wip`](tags.md), it is only a warning.
- **Two functions match.** Both are shown. Make one of the expressions more specific.
- **The parameters do not fit**, such as a `{string}` for a `u64`, or `300` for a `u8`.

Next: [the World and hooks](world-and-hooks.md).
