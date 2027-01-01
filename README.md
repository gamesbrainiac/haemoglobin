<!-- project: empty -->

# Haemoglobin

<img align="right" width="150" src="docs/images/haemo.svg" alt="Haemo, the mascot: a small red drop holding a list with three ticks">

A Gherkin BDD framework for [Blood](https://github.com/anomalyco/blood), written in Blood. You write
features in plain language and a Blood function for each kind of step. The `haemo` command turns them into
ordinary Blood tests, runs them with `blood test`, and shows the results by scenario and step.

**[Website](https://nafiulis.me/haemoglobin/)** · [Guide](docs/guide/README.md) ·
[For coding agents](docs/guide/agents.md)

> Blood is pre-alpha and changes often. Each release of `haemo` supports one version of it: this one is for
> Blood 0.0.30, on macOS (Apple silicon) and Linux (x86-64 and arm64).

## A short demo

A feature, `features/cart.feature`:

<!-- file: features/cart.feature -->

```gherkin
Feature: Cart

  Scenario: Adding an item
    Given a cart with 2 items
    When I add another item
    Then the cart has 3 items
```

Its steps, `steps/cart.blood`:

<!-- file: steps/cart.blood -->

```blood
namespace shop.steps

/// @world
pub struct World { pub items: u64 }

pub fn World.new() -> World { World { items: 0 } }

/// @given a cart with {int} item(s)
pub fn cart_with(mut w: World, count: u64) { w.items = count }

/// @when I add a/an/another item
pub fn add(mut w: World) { w.items += 2 }

/// @then the cart has {int} item(s)
pub fn has_items(mut w: World, want: u64) fails { haemo.Mismatch } { haemo.equal("items", w.items, want)? }
```

There is a mistake in `add`, and `haemo test` finds it:

<!-- exits: 1 -->

```sh
haemo test
```

<!-- output -->

```text
  features/cart.feature:3
  ✓ Given a cart with 2 items
  ✓ When I add another item
  ✗ Then the cart has 3 items
      items: wanted 3, got 4
...
```

## Get started

[Install `haemo`](docs/guide/installation.md), which takes a few minutes if you have Blood, and
[write a first feature](docs/guide/first-feature.md). The [guide](docs/guide/README.md) covers the rest:

- [Hooks](docs/guide/world-and-hooks.md), [tables](docs/guide/tables.md), [tags](docs/guide/tags.md),
  [parameter types](docs/guide/expressions.md) and [layers](docs/guide/layers.md) that replace the file system
  and other services
- [Properties](docs/guide/properties.md): scenarios that run with many generated values, and show the smallest
  ones that fail
- [JUnit XML and Cucumber JSON reports](docs/guide/reports.md) for [CI](docs/guide/ci.md)
- [Watch mode](docs/guide/watch.md), and your features as [a website](docs/guide/living-docs.md)
- [All commands](docs/guide/commands.md) and [known limits](docs/guide/limits.md)

Haemoglobin is not related to the browser of nearly the same name.

## Working on it

[`CONTRIBUTING.md`](CONTRIBUTING.md) explains how to build and check it, and
[`CHANGELOG.md`](CHANGELOG.md) lists what changed. MIT licensed, see [`LICENSE`](LICENSE).
