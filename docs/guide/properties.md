<!-- project: cart -->

# Property scenarios

An example shows that something works for one value. A property says that it works for all of them. Tag an
outline `@property`, and write in the example cells which values to try:

<!-- file: features/discount.feature -->

```gherkin
Feature: Discounts

  @property
  Scenario Outline: A discount never raises the total
    Given an item that costs <price> pence
    And a discount of <percent>%
    Then the total is at most <price> pence

    Examples:
      | price          | percent    |
      | int(0, 100000) | int(0, 90) |
```

```sh
haemo test features/discount.feature --verbose
```

<!-- output -->

```text
  ✓ A discount never raises the total #1  8 inputs tried
...
```

Blood draws new values for each input, and runs the whole scenario with them. Every row of the examples is a
property of its own.

## Generators

| Cell | Values |
|---|---|
| `int(low, high)` | Whole numbers, both ends included. They can be negative |
| `bool()` | `false` or `true` |
| `one_of(red, green)` | One of these. A single value, as in `one_of(red)`, stays the same |
| `text(max)` | Any text of at most `max` characters, up to 1000 |

- **Every cell must be a generator**, and every `@property` outline needs examples.
- **A placeholder must fill a whole parameter.** `<price>` can be an `{int}`, but `"item <n>"` cannot be a
  `{string}`. `text` fits `{string}` with quotes around the placeholder, and `{}` without.
- **The range has to fit the function**: `int(0, 1000)` is refused for a `u8`.

## When a property fails

The report shows the smallest values that were found to fail, not the ones that happened to come up first,
with a command that runs exactly those again:

```text
  It fails with these inputs, the smallest that were found:
      price = 41
  Replay these inputs: blood test --replay 'bt1_…' --engine vm
```

If a step divides by zero or stops in another way that Blood calls a trap, the inputs cannot be shown. The
command for the replay still can.

## Trying more

A run tries 8 inputs. For more, use `--seeds`, for example in a nightly job:

```sh
haemo test --seeds 200
```

## Using the real machine

The steps of a property can reach the real file system, the network or other programs, if the
[layers](layers.md) of the suite do. But then Blood does not look for smaller values: the report shows the ones
that failed, and says that they were not reduced. Each of them is a real run too, so clean up in a hook. Layers in
memory are faster, and give the smallest values.
