<!-- project: init -->

A step with a mistake:

<!-- append: steps/greeting.blood -->

```blood
/// @then the greeting is short
pub fn is_short(mut w: World) fails { haemo.Mismatch } {
    haemo.at_most("length", w.greeting.len(), 80)?
    // This is the mistake.
    let _: u64 = "text"
}
```

<!-- append: features/greeting.feature -->

```gherkin
    And the greeting is short
```
