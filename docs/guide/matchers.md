<!-- project: init -->

# Matchers

Matchers compare what a step got with what it wanted. They are functions of the `haemo` package. If the values do
not fit, they fail with a `haemo.Mismatch`, so list that in the step's `fails` and put a `?` after the call.

The first argument says what is being compared, and starts the message: `total: wanted 300, got 150`.

<!-- append: steps/greeting.blood -->

```blood
/// @then all of these hold
pub fn all_matchers(mut w: World) fails { haemo.Mismatch } {
    let total: u64 = 300
    haemo.equal("total", total, 300)?
    haemo.not_equal("total", total, 0)?
    haemo.is_true("open", true)?
    haemo.is_false("empty", false)?

    haemo.less_than("total", total, 301)?
    haemo.at_most("total", total, 300)?
    haemo.greater_than("total", total, 299)?
    haemo.at_least("total", total, 300)?
    haemo.close("average", 0.3334, 0.3333, 0.001)?

    haemo.contains_text("receipt", "2 x tea", "tea")?
    haemo.empty_text("error", "")?
    haemo.not_empty_text("receipt", "2 x tea")?

    let items: Vec<str> = ["tea", "milk"]
    haemo.contains("cart", items, "tea")?
    haemo.not_empty("cart", items)?
    items.clear()
    haemo.empty("cart", items)?

    let drink: Option<str> = .Some("tea")
    let found = haemo.some("drink", drink)?
    haemo.equal("drink", found, "tea")?
    let refusal: Option<str> = .None
    haemo.none("refusal", refusal)?
}
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: Matchers
    Then all of these hold
```

| Matcher | Fails unless |
|---|---|
| `equal(what, got, want)` | The values are equal. Texts of several lines are shown as a comparison |
| `not_equal(what, got, unwanted)` | They differ |
| `is_true(what, got)`, `is_false(what, got)` | It is `true`, or `false` |
| `less_than`, `at_most`, `greater_than`, `at_least` | `got` is on that side of `limit` |
| `close(what, got, want, tolerance)` | The two `f64` differ by at most `tolerance` |
| `contains_text(what, got, part)` | The text contains `part` |
| `empty_text`, `not_empty_text` | The text is empty, or is not |
| `contains(what, got, item)` | The list has the item |
| `empty`, `not_empty` | The list is empty, or is not |
| `some(what, got)` | The option has a value, which it returns |
| `none(what, got)` | The option has none |

The types of the values need `Eq`, or `Ord` for the comparisons of size, and `Show` for the message.

For a check of your own, fail with a `haemo.Mismatch`:

<!-- append: steps/greeting.blood -->

```blood
/// @then the greeting ends with {string}
pub fn ends_with(mut w: World, end: str) fails { haemo.Mismatch } {
    if !w.greeting.ends_with(end) { fail haemo.Mismatch { what: "greeting", want: "text ending with $end", got: w.greeting.clone() } }
}
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: A check of our own
    When the visitor is greeted
    Then the greeting ends with "!"
```
