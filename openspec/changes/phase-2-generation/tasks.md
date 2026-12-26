# Tasks

Groups 1, 2 and 3 start at the same time once phase 1 is done.

## 1. Command and settings

- [ ] 1.1 [model:sonnet] [after:phase-1-foundation#6.1] Check the open questions for generated code on Blood 0.0.23: several `@tag` attributes on one test, `@timeout`, the longest usable title, and `$` in strings. Record the answers in `docs/blood-findings.md`; verify: each answer has a runnable snippet
- [ ] 1.2 [model:sonnet] [after:phase-1-foundation#6.1] Scaffold `apps/haemo` (package `haemo.cli`) with subcommand parsing through `std.cli`, help, version, exit codes 0, 1 and 2, and one shared printer for located errors. Give each command its own file so later tasks do not collide; verify: `haemo --help` lists the commands and an unknown one exits 2
- [ ] 1.3 [model:sonnet] [after:phase-1-foundation#6.1] Parse and check `haemo.toml` in the engine using Blood's `toml` package. Cover "Settings file"; verify: those tests pass
- [ ] 1.4 [model:sonnet] [after:1.2,1.3] Load a project: find the settings, list feature and step files in a stable order, and read them. Test it with the in-memory file system; verify: unit tests cover missing folders and nested features

## 2. Finding steps

- [ ] 2.1 [model:opus] [after:phase-1-foundation#6.1] Write the source scanner: namespaces, doc comments and function signatures, skipping strings and ordinary comments, with located errors. Cover "Prose is ignored", "Annotation inside a string", "Signature over several lines", "Private function" and "Stale generated file"; verify: those tests pass
- [ ] 2.2 [model:sonnet] [after:phase-1-foundation#6.1] Write the tag expression parser and evaluator in its own file; verify: "Invalid tag expression" and unit tests for precedence pass
- [ ] 2.3 [model:sonnet] [after:2.1,2.2] Build the catalogue of steps, hooks, parameter types and the World. Cover the remaining "Step annotations", "World", "Hooks" and "Wrong parser signature" scenarios; verify: those tests pass

## 3. Example project

- [ ] 3.1 [model:haiku] [after:phase-1-foundation#6.1] Write `examples/cart`: a small cart library, a World, steps, one hook of each kind, a custom parameter type, and features that use a rule, background, outline, table, doc string and tags; verify: its library and steps pass `blood check`
- [ ] 3.2 [model:sonnet] [after:3.1] Write the expected generated file for one cart feature by hand, following the shape in the design, with a passing, a failing and a skipped case; verify: it compiles, and `blood --json test` gives the expected result for each case

## 4. Binding

- [ ] 4.1 [model:opus] [after:2.3] Bind cases to the catalogue. Cover "One function per step" and "Custom parser is used"; verify: those tests pass
- [ ] 4.2 [model:sonnet] [after:4.1] Check arguments against parameters. Cover "Argument checking"; verify: those tests pass
- [ ] 4.3 [model:sonnet] [after:4.1] Suggest functions for missing steps, in their own file. Cover "Missing steps"; verify: those tests pass, and a suggested function compiles when pasted into the example

## 5. Generation

- [ ] 5.1 [model:sonnet] [after:1.1] Write the Blood source printer: string escaping, literals, identifiers, titles and indentation. Cover "Special characters" and "Clashing names"; verify: those tests pass, and a property test confirms that escaped text reads back unchanged
- [ ] 5.2 [model:opus] [after:3.2,4.2,5.1] Generate the case function and test for each case: World, layers, steps, error arms and the `haemo:v1:` message. Cover "One test per case" and "Failure messages"; verify: golden files match and the output compiles
- [ ] 5.3 [model:opus] [after:5.2] Generate hooks. Cover "Running order and cleanup"; verify: those tests pass when run by `blood test`
- [ ] 5.4 [model:sonnet] [after:5.2] Map tags and reserved tags in their own file. Cover "Tags"; verify: those tests pass

## 6. Commands

- [ ] 6.1 [model:sonnet] [after:1.4,5.3,5.4] Add `haemo generate`, with the generated-file marker and removal of orphaned files. Cover "Safe and repeatable writing"; verify: those tests pass
- [ ] 6.2 [model:sonnet] [after:6.1] Add `haemo check`. Cover "Staleness check"; verify: those tests pass
- [ ] 6.3 [model:sonnet] [after:1.4,4.1] Add `haemo steps` with `--unused`. Cover "Step listing"; verify: those tests pass
- [ ] 6.4 [model:haiku] [after:1.4,3.1] Add `haemo init` and its templates. Cover "Project setup", apart from running the sample; verify: those tests pass

## 7. Phase gate

- [ ] 7.1 [model:sonnet] [after:4.3,6.1,6.2,6.3,6.4] Test end to end: generate and run `examples/cart` and a new `haemo init` project, and compare the scanner with `blood show`. Cover "New project runs at once" and "Scanner agrees with the compiler". Add `haemo check` on the example to `scripts/verify`; verify: `scripts/verify` exits 0 with trace set to this change
