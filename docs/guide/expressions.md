<!-- project: init -->

# Expressions and parameter types

The text after `@given`, `@when`, `@then` or `@step` is a
[Cucumber Expression](https://github.com/cucumber/cucumber-expressions#readme). It has to match the whole step,
and upper and lower case count.

| In an expression | Matches |
|---|---|
| `{int}` | A whole number, such as `42` or `-5` |
| `{float}` | A number, such as `3.5`, `-0.5` or `7` |
| `{word}` | Text without spaces |
| `{string}` | Text in double or single quotes. The function gets it without them |
| `{}` | Any text |
| `item(s)` | `item` or `items`: what is in brackets is optional |
| `add/remove` | `add` or `remove` |
| `\{`, `\(` and `\/` | These characters themselves |

## Which types a function can use

| Parameter | Type in the function |
|---|---|
| `{int}` | `u8`, `u16`, `u32`, `u64`, `i8`, `i16`, `i32` or `i64` |
| `{float}` | `f64` or `f32` |
| `{word}`, `{string}` and `{}` | `str` |
| A type of your own | What its function returns |

A number that does not fit, such as `300` for a `u8`, is an error at the step before anything runs.

## Your own parameter types

A function marked `@param` turns the text of a parameter into a value. After its name come the patterns that it
matches, as regular expressions with `|` between them:

<!-- append: steps/greeting.blood -->

```blood
@derive(Copy, Eq, Show)
pub enum Mood { Happy, Tired }

/// @param mood: happy | tired
pub fn read_mood(text: str) -> Mood { if text == "happy" { .Happy } else { .Tired } }

/// @when a {mood} visitor called {word} is greeted
pub fn greet_by_mood(mut w: World, mood: Mood, name: str) {
    w.greeting = if mood == .Happy { "Hello, $name!" } else { "Good night, $name!" }
}
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: Greeting a tired visitor
    When a tired visitor called Ada is greeted
    Then the greeting is "Good night, Ada!"
```

The function takes one `str`. It can fail, and then the step fails with that error. Patterns cannot use
lookbehind, positive lookahead or backreferences.
