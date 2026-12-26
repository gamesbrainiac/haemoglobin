# Phase 2: Step binding and test generation

## Why

This is the core of the product: joining feature files to step functions and writing Blood tests that run. When it is done, a project can write a feature, run `haemo generate`, and see it pass with plain `blood test`.

## What Changes

- Read project settings from `haemo.toml`.
- Find step functions, hooks, parameter types and the World by scanning annotated Blood source.
- Bind each step to exactly one function and check its arguments.
- Generate one Blood test per case, with hooks, cleanup and failure locations.
- Add the commands `haemo init`, `generate`, `check` and `steps`.
- Add the `examples/cart` project as an end-to-end fixture.

## Out of scope

- Running tests and showing results by scenario (phase 3).
- Property scenarios. `@property` is refused with a clear message until phase 4.
- Hooks that run once for the whole suite. Blood tests are isolated and share no state.
- Hooks that run around each step.

## Capabilities

### New Capabilities

- `project-config`: settings, suites and project setup.
- `step-definitions`: how a project declares steps, hooks, parameter types and its World.
- `step-binding`: matching steps to functions, and what users see when that fails.
- `test-generation`: the content, naming, writing and checking of generated tests.

### Modified Capabilities

None.

## Impact

- New package `apps/haemo` (`haemo.cli`), the first with access to files.
- `pkg/engine` gains scanning, binding and generation.
- Projects gain a `haemo.toml` and a committed folder of generated tests.
