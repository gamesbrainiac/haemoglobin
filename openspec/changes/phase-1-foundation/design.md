# Design

## Context

See `docs/blood-findings.md` for the platform facts used here. The key one for this phase: a failed `assert` skips `defer`, while `fail` runs it, so matchers must `fail`.

## Goals / Non-Goals

**Goals**
- Pure packages with no host access (`caps: []`), so every test is fast and cacheable.
- The same results as Cucumber on its own test data, for the parts we support.
- Errors that carry a line and column.

**Non-Goals**
- A general parser library.
- Preserving comments and whitespace well enough to rewrite a feature file.

## Decisions

- **Three packages, not one.** User projects depend on `haemo` only, so it stays tiny. The parser and engine are used by the command alone. *Alternative:* one package is simpler, but every user's test build would check the whole tool.
- **Matchers fail with `haemo.Mismatch { what, want, got }`**, holding text made with `Show`. Generated code prints it with the step's location. *Alternative:* `std.test.assert_eq` neither prints the values nor lets cleanup run.
- **Hand-written line-based parser.** Gherkin is a line-oriented grammar with little lookahead. The parser classifies each line, then builds the tree with one function per construct. It collects errors and carries on at the next recognisable keyword. *Alternative:* porting Cucumber's generated parser brings a large state table that nobody would want to maintain.
- **Two outputs.** `Feature` is the syntax tree. `Case` is one runnable scenario, with backgrounds merged, outline values filled in and tags inherited. Later phases use only `Case`, apart from living docs.
- **Outline placeholders stay visible.** A `Case` step keeps its original text next to the filled-in text, because property scenarios (phase 4) bind placeholders without substituting them.
- **Expressions use an abstract parameter type.** `haemo.engine` knows the built-in names and takes a list of custom ones. It returns captured text with offsets. Conversion to Blood types happens during generation, where the function's signature is known.
- **Conformance by comparison.** Fixtures from Cucumber sit in `testdata/`. A normaliser drops ids and other fields we do not model, then compares JSON. Each unsupported fixture is listed in `testdata/UNSUPPORTED.md` with a reason.
- **Traceability by title.** Tests are titled `[<capability>] <scenario name>`. `tools/trace` reads the specs and `blood --json test --list`, and reports scenarios without tests and tests that name unknown scenarios.

## Test layers

| Capability | Layer |
|---|---|
| `dev-workflow` | Unit tests for `tools/trace` on fixture text; `scripts/verify` run by hand and in CI |
| `matchers` | Unit |
| `gherkin-parsing` | Unit, plus golden comparison with Cucumber's data |
| `step-expressions` | Unit, plus golden comparison with Cucumber's data |

## Risks / Trade-offs

- [Blood changes under us] → The version is pinned, and only the pinned version is supported.
- [Cucumber's fixtures cover things we exclude] → The exclusion list is explicit and reviewed, never a silent skip.
- [Agents write invalid Blood from memory] → `AGENTS.md` and the config point to `blood guide` and the findings page.
