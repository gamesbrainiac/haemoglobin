<!-- project: init -->

# Layers

A Blood function says which services it uses, such as `needs { std.sys.Fs }` for the file system. In a test,
something has to provide them. `layers` in the settings names the layers that do, for every scenario.

`haemo.toml`:

<!-- file: haemo.toml -->

```toml
world = "shop.steps.World"
layers = ["std.sys.MemFs"]
```

`std.sys.MemFs` is a file system in memory. Every scenario gets an empty one, so nothing has to be cleaned up:

<!-- append: steps/greeting.blood -->

```blood
/// @when the greeting is saved as {string}
pub fn save(mut w: World, path: str) needs { std.sys.Fs } fails { std.sys.IoError } { std.sys.write_text(path, w.greeting)? }

/// @then the file {string} says {string}
pub fn file_says(mut w: World, path: str, want: str) needs { std.sys.Fs } fails { haemo.Mismatch, std.sys.IoError, std.Malformed } {
    haemo.equal(path, std.sys.Fs.read_text(path)?, want)?
}
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: Saving a greeting
    Given a visitor called "Ada"
    When the visitor is greeted
    And the greeting is saved as "greeting.txt"
    Then the file "greeting.txt" says "Hello, Ada!"
```

Some layers that come with Blood:

| Layer | What it provides |
|---|---|
| `std.sys.MemFs` | An empty file system in memory |
| `std.sys.Clock.Fixed` | A clock that stands still |
| `std.sys.Env.Empty` | No environment variables |
| `std.sys.Stdio.Capture` | Standard output that is kept instead of printed |
| `std.sys.Host` | The real machine: files, clock, environment, processes and more |

You can name layers and bundles of your own in the same way. `blood guide effects` explains how to write
them.

- **If a service is missing**, Blood refuses the test and names the service. The generated file has a comment
  above the scenario's function that says which step needs it.
- **To use the real file system**, use `std.sys.Host`, and give your package the right to use it in tests, with
  `test_caps: [.Fs]` in `package.blood`.
- **Layers are the same for all features of a suite.** If some features need others, put them in a
  [suite](settings.md) of their own.
- **[Property scenarios](properties.md) work best with layers in memory.** With the real machine, a failure is not
  reduced to its smallest values.
