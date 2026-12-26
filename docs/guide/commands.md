<!-- project: cart -->

# Commands

Every command looks for `haemo.toml` in the current folder, and then in the ones above it. `--help` works
after each of them, and `haemo --version` prints the version.

They exit with 0 if all is well, 1 if something failed or is out of date, and 2 if they could not do their
job. [Reports](reports.md) says more about the codes of `haemo test`.

## `haemo init`

Adds `haemo.toml`, a sample feature and its steps to the Blood package in the current folder. Files that exist
are kept. If there is a `haemo.toml`, it changes nothing and exits with 2. It has no options.

## `haemo test`

Writes the generated files that are out of date, runs the tests with Blood and [reports](reports.md) the
results.

| Option | What it does |
|---|---|
| `PATHS` | Runs only these features: files, folders, or `features/a.feature:12` for the scenario or example row on that line |
| `--suite NAME` | Uses only the [suite](settings.md) of this name |
| `--tags EXPRESSION` | Runs only scenarios whose [tags](tags.md) match |
| `--name TEXT` | Runs only scenarios with this text in their name |
| `--seeds N` | Tries this many inputs for each [property](properties.md), instead of 8 |
| `--locked` | Changes no generated files, and stops if any is out of date. Meant for [CI](ci.md) |
| `--verbose` | Shows every step of every scenario |
| `--color WHEN` | `auto`, `always` or `never` |
| `--report FORMAT=PATH` | Also writes a [report](reports.md), as `junit` or `cucumber-json`. Can be given several times |

Paths, tags and names together narrow the selection:

```sh
haemo test features/cart.feature --tags "@smoke and not @slow"
haemo test features/cart.feature:9
haemo test --name "Removing"
```

If nothing matches, it exits with 2:

<!-- exits: 2 -->

```sh
haemo test --name "No such scenario"
```

## `haemo watch`

Does what `haemo test` does, and again [whenever a file changes](watch.md), until you press Ctrl-C.

| Option | What it does |
|---|---|
| `PATHS` | As for `haemo test` |
| `--suite NAME` | As for `haemo test` |
| `--tags EXPRESSION` | As for `haemo test` |
| `--name TEXT` | As for `haemo test` |
| `--seeds N` | As for `haemo test` |
| `--locked` | As for `haemo test` |
| `--verbose` | As for `haemo test` |
| `--color WHEN` | As for `haemo test` |
| `--report FORMAT=PATH` | As for `haemo test`. The report is written again after every run |

## `haemo generate`

Writes the tests of every feature, so that `blood test` can run them. It deletes the generated files of
features that are gone, and never touches a file that it did not write. If there is a mistake in any feature
or step, it changes nothing.

| Option | What it does |
|---|---|
| `--suite NAME` | Uses only the suite of this name |

```sh
haemo generate
blood test
```

## `haemo check`

Compares the generated files with what `haemo generate` would write. It exits with 1 and lists the
differences if there are any, and never changes a file.

| Option | What it does |
|---|---|
| `--suite NAME` | Uses only the suite of this name |

```sh
haemo check
```

## `haemo docs`

Writes the features and their latest results as a [website](living-docs.md).

| Option | What it does |
|---|---|
| `--suite NAME` | Uses only the suite of this name |
| `--out FOLDER` | Where to write, instead of `site`. It must be new, empty or made by this command |

```sh
haemo docs --out site
```

## `haemo steps`

Lists the steps that the project defines, with their function, their place and how often features use them.

| Option | What it does |
|---|---|
| `--suite NAME` | Uses only the suite of this name |
| `--unused` | Lists only the steps that no feature uses |

```sh
haemo steps --unused
```
