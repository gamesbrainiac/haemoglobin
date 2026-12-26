<!-- project: init -->

# The World and hooks

## The World

The World holds what a scenario remembers between its steps. It is a type of yours with a function `new`
that takes no arguments. Every scenario, and every example row, gets a new one, so scenarios cannot affect
each other and can run at the same time.

<!-- file: steps/greeting.blood -->

```blood
namespace shop.steps

/// @world
pub struct World {
    pub open: bool
    pub visitors: Vec<str>
}

pub fn World.new() -> World { World { open: false, visitors: [] } }

/// @when {string} comes in
pub fn comes_in(mut w: World, name: str) fails { Closed } {
    if !w.open { fail Closed { visitor: name.clone() } }
    w.visitors.push(name.clone())
}

/// @then there is/are {int} visitor(s)
pub fn visitor_count(mut w: World, want: u64) fails { haemo.Mismatch } {
    haemo.equal("visitors", w.visitors.len(), want)?
}

@derive(Show)
pub struct Closed { pub visitor: str }
```

`haemo` finds the type through `world` in the [settings](settings.md). If that is not set, it uses the type
marked `/// @world`. All steps of a suite share one World type.

`World.new` can use services and fail, like a step. A failure there is reported as a failure of the World.

## Hooks

A hook runs before or after the steps of a scenario:

<!-- append: steps/greeting.blood -->

```blood
/// @before
pub fn open_shop(mut w: World) { w.open = true }

/// @before @busy and not @holiday
pub fn let_regulars_in(mut w: World) { w.visitors.push("Grace") }

/// @after
pub fn close_shop(mut w: World) { w.open = false }
```

<!-- file: features/greeting.feature -->

```gherkin
Feature: Visitors

  Scenario: A quiet day
    When "Ada" comes in
    Then there is 1 visitor

  @busy
  Scenario: A busy day
    When "Ada" comes in
    Then there are 2 visitors
```

- **A tag expression** after `@before` or `@after` limits the hook to scenarios whose tags match. It can use
  `and`, `or`, `not` and brackets. See [tags](tags.md).
- **The order** of `@before` hooks is that of their files by name, and then of their lines. `@after` hooks run
  the other way round, so what was set up last is cleaned up first.
- **`@after` hooks run even if a step or a `@before` hook fails**, with [one exception](limits.md): a trap or a
  bare `assert`.
- **A hook that fails** makes the scenario fail, and the report names the hook. If a step failed before
  that, the step's failure is the one shown.
- **A hook takes only the World.** What it sets up has to go in there.

There are no hooks that run once for all scenarios. [Known limits](limits.md) says what to do instead.
