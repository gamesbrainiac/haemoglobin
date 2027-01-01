<!-- project: init -->

# Known limits

**Blood is pre-alpha**, and new versions come out often and change things. Each release of `haemo` supports one
version of Blood, and warns if your project uses another. Pin the version with `blood toolchain use`.

## Hooks

- **A trap or a bare `assert` skips `@after` hooks.** A trap is what Blood does when a program divides by zero,
  goes past the end of a list or lets a number overflow. Both end the test at once. Use the
  [matchers](matchers.md) instead of `assert`: they fail in a way that still runs the hooks. `haemo steps`
  warns about steps that can use `assert`. Keep what a hook cleans up in a [layer in memory](layers.md)
  where you can, because that needs no cleaning.
- **Hooks cannot run once per suite.** Blood runs every test on its own, maybe at the same time as others, so
  there is no moment before the first or after the last one. Do such work in a script around `haemo test`,
  or set up what you need for each scenario.

## Features

- **Only English keywords work**, and only `.feature` files, not Markdown.
- **A step can have a table or a doc string**, not both.
- **A placeholder without a column** in the examples is an error. Cucumber would leave it as it is.

## Steps

- **`haemo` reads step files without compiling them.** That is why it can repair generated files when a step
  was renamed, but also why a step function cannot have type parameters or be made by a macro.
- **Several error types**: if a step can fail with more than one type besides `haemo.Mismatch`, the report
  names the types but cannot show the value.
- **A trap in a step that a scenario uses twice** cannot be placed, so the report marks its steps as unknown.

## Properties

- **If the steps use the real file system, the network or other programs**, the inputs of a failure are not
  reduced to the smallest ones.
- **If a step traps**, the report cannot show the inputs, only the command that replays them.
- **A generator has to fill a whole parameter**, and does not work in tables, in doc strings or for parameter
  types of your own.

## Other

- **There is no Windows version.** Blood's own support for it is experimental.
- **`haemo watch` only reacts to** `.feature`, `.blood` and `.toml` files.
- **Tags lose some characters in Blood.** `@Team:Payments` is `team-payments` for `blood test --tag`. With
  `haemo test --tags`, use the tag as you wrote it.
