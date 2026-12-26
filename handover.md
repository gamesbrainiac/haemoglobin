# Handover

Phase 1 (`phase-1-foundation`) is finished. Next is phase 2, `phase-2-generation`.

## Where things stand

- Phase 1 is committed on `main`, and archived in `openspec/changes/archive/`. Its scenarios are now
  in `openspec/specs/`. There is no Git remote.
- `VERIFY_CHANGES="" ./scripts/verify`, which checks the main specs only, passes.
- Blood 0.0.23 is installed in `~/.blood`, but not added to any shell profile.

## Start here

```sh
export PATH="$HOME/.blood/bin:$PATH"
export BOARDY_FILE="$PWD/haemoglobin.board.md" BOARDY_AGENT=<your id>
VERIFY_CHANGES="" ./scripts/verify
boardy next --claim --group phase-2-generation
```

1. By default `scripts/verify` checks the main specs plus the first `phase-*` change that is not
   archived, which is now phase 2. Its last step (`trace`) fails and lists the scenarios still
   without a test until the phase is finished. Every step before it must pass.
2. `openspec archive` writes a placeholder Purpose in each new spec, and `scripts/verify` refuses it.
   Write a real one after archiving a phase.

## What phase 2 builds on

| Need | Use |
|---|---|
| Parse a feature | `haemo.gherkin.parse(text)`, which fails with `Invalid { errors }` holding every error |
| Runnable cases | `haemo.gherkin.expand(document)`. Each step has `text` (filled in) and `original` |
| Match steps | `haemo.engine.compile(source, types)`, then `e.match_text(text)` |
| Custom types | `Types.new()`, then `types.add(name, patterns)` |
| Runtime | `haemo.StepFailure { at, detail }`, `haemo.Mismatch`, `haemo.Table.new(rows)` |

- `Captured.value` is text. `{string}` has lost its quotes and escapes. `from` and `to` are byte
  offsets, while the positions in errors count code points.
- `Mismatch` has a fourth field, `diff`, which the design does not list. It is empty for single-line
  values, and `"$e"` includes it.
- Backgrounds are left out of a case with no steps of its own (`empty: true`), as in Cucumber.

## Choices to know about

- **Four Gherkin fixtures disagree with Cucumber because our spec asks for something else**: one
  argument for each step, unknown placeholders as errors (two fixtures), and where an unclosed doc
  string is reported. `testdata/gherkin/UNSUPPORTED.md` gives the reasons.
- **Invalid fixtures are compared by the number and place of errors**, not by their wording.
- **Unknown placeholders in doc strings are not reported**, because XML and HTML look the same.
- **`{byte}`, `{short}`, `{long}`, `{double}`, `{bigdecimal}` and `{biginteger}` are left out.** The
  spec names five built-in types, so seven expression fixtures are listed as unsupported.
- **Custom patterns cannot use lookahead or backreferences.** `Types.add` refuses them.
- `scripts/verify-test` tests `scripts/verify`. It prints its scenario titles for `trace`, because
  shell tests do not appear in `blood test --list`.
- The code that reads `UNSUPPORTED.md` is in both conformance tests, because the packages do not
  share test code.

## Not checked

- Linux and Windows. Everything ran on macOS arm64.
- The open questions at the end of `docs/blood-findings.md`. Phase 2 task 1.1 covers several.
