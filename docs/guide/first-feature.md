<!-- project: init -->

# Your first feature

This page starts from the project that [`haemo init` made](installation.md), and adds a shopping cart to
it.

## Describe what should happen

A feature file has scenarios, and each scenario has steps. `Given` sets something up, `When` does
something, and `Then` checks the result. `And` and `But` continue the step before them.

`features/cart.feature`:

<!-- file: features/cart.feature -->

```gherkin
Feature: Cart

  Scenario: Adding two items
    Given an empty cart
    When I add 2 items that cost 150 pence
    Then the total is 300 pence
```

## Let `haemo` suggest the steps

No function knows these steps yet, so this stops with exit code 2:

<!-- exits: 2 -->

```sh
haemo test
```

For each missing step, it prints a function to paste:

<!-- output -->

```text
/// @when I add {int} items that cost {int} pence
pub fn i_add_items_that_cost_pence(mut w: shop.steps.World, number1: i64, number2: i64) fails { haemo.Mismatch } {
...
```

## Write the steps

The comment above a function says which steps it is for. `{int}` takes a whole number from the step and
passes it to the function. Every step function also gets the World, which is what the scenario remembers.

Replace the contents of `steps/greeting.blood`, and delete `features/greeting.feature`:

<!-- file: steps/greeting.blood -->

```blood
namespace shop.steps

pub struct World { pub total: u64 }

pub fn World.new() -> World { World { total: 0 } }

/// @given an empty cart
pub fn empty_cart(mut w: World) { w.total = 0 }

/// @when I add {int} items that cost {int} pence
pub fn add_items(mut w: World, count: u64, price: u64) { w.total += price }

/// @then the total is {int} pence
pub fn total_is(mut w: World, want: u64) fails { haemo.Mismatch } { haemo.equal("total", w.total, want)? }
```

```sh
rm features/greeting.feature
```

## See it fail

There is a mistake in `add_items`. The report shows the step that failed, what it wanted and got, and how
to run that scenario again:

<!-- exits: 1 -->

```sh
haemo test
```

<!-- output -->

```text
  features/cart.feature:3
  ✓ Given an empty cart
  ✓ When I add 2 items that cost 150 pence
  ✗ Then the total is 300 pence
      total: wanted 300, got 150
...
  Run it again: haemo test features/cart.feature:3
```

## Fix it

```sh
sed -i.bak 's/w.total += price/w.total += count * price/' steps/greeting.blood
rm steps/greeting.blood.bak
haemo test
```

<!-- output -->

```text
✓ Cart  features/cart.feature  1 passed

1 scenario: 1 passed
3 steps: 3 passed
```

In a real project, the steps would call your own code instead of adding numbers. `examples/cart` in the
[repository](https://github.com/gamesbrainiac/haemoglobin/tree/main/examples/cart) does that.

## More than one example

A scenario outline runs once for each row of its examples:

<!-- append: features/cart.feature -->

```gherkin
  Scenario Outline: <count> items
    When I add <count> items that cost <price> pence
    Then the total is <total> pence

    Examples:
      | count | price | total |
      | 1     | 150   | 150   |
      | 3     | 99    | 297   |
```

Steps that every scenario starts with can move to a `Background:` above the first one, and a `Rule:` can
group scenarios. This is standard Gherkin, so the
[Gherkin reference](https://cucumber.io/docs/gherkin/reference/) and the Gherkin support of your editor
apply. Only English keywords work.

Next: [step definitions](steps.md).
