# Phase 4: Property scenarios, watch mode and living docs

## Why

These three features set Haemoglobin apart from a plain Cucumber port. Property scenarios use something Blood has built in: generated inputs and automatic shrinking. Watch mode shortens the edit loop, and living docs make features readable for people who do not use a terminal. They do not depend on each other, so all three can be built at once.

## What Changes

- Let a scenario outline tagged `@property` take generators in place of example values.
- Show the smallest failing inputs, and a command that replays them.
- Add `haemo watch`, which reruns the affected cases when files change.
- Add `haemo docs`, which writes a static HTML site from features and saved results.

## Out of scope

- Custom generators, and generators for tables and doc strings.
- Model checking with Blood's `verify` package.
- Live reload or a web server for the docs. The output is plain files.
- History or trends across runs.

## Capabilities

### New Capabilities

- `property-scenarios`: scenarios that run with generated inputs.
- `watch-mode`: rerunning on change.
- `living-docs`: the HTML site.

### Modified Capabilities

- `test-generation`: `@property` is now a supported tag.

## Impact

- `pkg/engine` gains generators and HTML rendering, and the binder accepts unfilled placeholders.
- `apps/haemo` gains Blood's `watch` package as a dependency.
