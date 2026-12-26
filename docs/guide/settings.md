<!-- project: init -->

# Settings

The settings are in `haemo.toml`, in the folder of a Blood package, next to its `package.blood`. Paths are
relative to that folder.

<!-- file: haemo.toml -->

```toml
world = "shop.steps.World"
layers = ["std.sys.MemFs"]
features = "features"
steps = "steps"
generated = "haemo_gen"
```

| Setting | What it is | Without it |
|---|---|---|
| `world` | The full name of the [World](world-and-hooks.md) type | The type marked `/// @world` |
| `layers` | The [layers](layers.md) that provide services to the steps | None |
| `features` | The folder with the feature files. Folders in it count too | `features` |
| `steps` | The folder with the step files. Folders in it count too | `steps` |
| `generated` | Where the tests are written. `haemo` needs a folder of its own | `haemo_gen` |

An empty file is fine if a type is marked `@world`. A name that is not a setting is an error.

## Several suites

If some features need other steps, another World or other layers, give each group a table:

<!-- file: haemo.toml -->

```toml
[suites.shop]
world = "shop.steps.World"

[suites.notes]
layers = ["std.sys.MemFs"]
```

Each table has the settings above. Its folders are `features/<name>`, `steps/<name>` and `haemo_gen/<name>`
unless you set others, so what was there before has to move:

```sh
mkdir -p features/shop steps/shop
mv features/greeting.feature features/shop/
mv steps/greeting.blood steps/shop/
```

The suite `notes` has a World of its own. It is marked `@world`, so the settings do not have to name it:

<!-- file: steps/notes/notes.blood -->

```blood
namespace shop.steps.notes

/// @world
pub struct Notes { pub text: str }

pub fn Notes.new() -> Notes { Notes { text: "" } }

/// @when I write {string} to a file
pub fn write(mut w: Notes, text: str) needs { std.sys.Fs } fails { std.sys.IoError } { std.sys.write_text("note.txt", text)? }

/// @then the file says {string}
pub fn says(mut w: Notes, want: str) needs { std.sys.Fs } fails { haemo.Mismatch, std.sys.IoError, std.Malformed } {
    haemo.equal("note", std.sys.Fs.read_text("note.txt")?, want)?
}
```

<!-- file: features/notes/notes.feature -->

```gherkin
Feature: Notes

  Scenario: Writing a note
    When I write "Buy milk" to a file
    Then the file says "Buy milk"
```

Every command uses all suites, or only one with `--suite`:

```sh
haemo test
haemo test --suite notes
```
