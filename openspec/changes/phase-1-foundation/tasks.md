# Tasks

After 1.1 to 1.3, groups 2, 3, 4 and 5 can run at the same time.

## 1. Workspace

- [x] 1.1 [model:sonnet] [after:-] Set up the repository: run `git init` if needed, install Blood 0.0.23 (ask the user before installing into `~/.blood`), and add `workspace.blood` with the toolchain pin, `.gitignore`, an MIT `LICENSE` and a short `README.md`; verify: `blood --version` prints 0.0.23 in the repository root
- [x] 1.2 [model:haiku] [after:1.1] Scaffold packages `haemo`, `haemo.gherkin` and `haemo.engine` and the program `tools/trace`, each with a manifest and one passing placeholder test. Libraries get `caps: []`; verify: `blood check` and `blood test` exit 0
- [x] 1.3 [model:haiku] [after:1.2] Copy the Cucumber fixtures at the versions named in the proposal into `testdata/gherkin` and `testdata/expressions`, with their MIT notices, source versions and an `UNSUPPORTED.md` in each that lists Markdown and non-English fixtures; verify: file counts match the source tags and each notice is present

## 2. Verification tools

- [x] 2.1 [model:sonnet] [after:1.2] Build `tools/trace`: parse requirement and scenario headings from spec files, read test titles from `blood --json test --list`, and compare them for the main specs plus `--change <name>`. Cover all "Spec-to-test traceability" scenarios; verify: those tests pass
- [x] 2.2 [model:sonnet] [after:2.1] Write `scripts/verify`: toolchain check, `blood check`, `blood lint`, `blood test`, `openspec validate --all --strict`, then trace. Test the "Single verification command" scenarios with a fake `blood` on the PATH, and call that test script from `scripts/verify`; verify: it exits 0 here, and names the failing step when a test is broken on purpose

## 3. Runtime package

- [x] 3.1 [model:sonnet] [after:1.2] Add `StepFailure`, `Mismatch` and the equality, truth and ordering matchers. Cover "Matchers fail with both values"; verify: those tests pass, including cleanup after a mismatch
- [x] 3.2 [model:sonnet] [after:3.1] Add the containment, emptiness, option and float matchers in their own file. Cover "Core matcher set"; verify: those tests pass
- [x] 3.3 [model:sonnet] [after:3.1] Add line-by-line differences for multi-line text, first checking whether Blood's `diff` package can be used without host access; verify: the "Multi-line text differs on one line" test passes
- [x] 3.4 [model:sonnet] [after:1.2] Add `haemo.Table` with raw rows, records and key-value reading. Cover "Data tables"; verify: those tests pass

## 4. Gherkin parser

- [x] 4.1 [model:opus] [after:1.2] Define the syntax tree, source positions, error type and line classifier, including keyword synonyms, comments, tags and CRLF; verify: unit tests cover every line kind
- [x] 4.2 [model:opus] [after:4.1] Parse features, rules, backgrounds, scenarios, outlines, examples, tags and descriptions. Cover "Gherkin syntax"; verify: those tests pass
- [x] 4.3 [model:sonnet] [after:4.1] Parse doc strings and data tables as functions over classified lines, in their own file. Cover "Step arguments" and "Unclosed doc string"; verify: those tests pass
- [x] 4.4 [model:opus] [after:4.2,4.3] Connect step arguments to steps, and recover after an error so that later errors are found. Cover the rest of "Syntax errors"; verify: those tests pass
- [x] 4.5 [model:sonnet] [after:4.2] Expand features into cases, keeping each step's original text beside the filled-in text. Cover "Runnable cases"; verify: those tests pass
- [x] 4.6 [model:sonnet] [after:1.3,4.4,4.5] Write the conformance test: turn our tree and cases into comparable JSON and check them against the fixtures. Cover "Cucumber conformance"; verify: it passes, and every entry in `UNSUPPORTED.md` has a reason

## 5. Step expressions

- [x] 5.1 [model:opus] [after:1.2] Write the expression tokenizer and parser with positioned errors. Cover "Unbalanced brace"; verify: unit tests cover optional text, alternatives, parameters and escapes
- [x] 5.2 [model:opus] [after:5.1] Write the matcher and built-in parameter types, first checking whether Blood's `regex` package can be used without host access. Cover "Cucumber Expressions" and "Built-in parameter types"; verify: those tests pass
- [x] 5.3 [model:sonnet] [after:5.2] Add the custom parameter type registry. Cover "Custom parameter types" and "Unknown parameter type"; verify: those tests pass
- [x] 5.4 [model:sonnet] [after:1.3,5.3] Write the expression conformance test; verify: "Expression reference data agrees" passes, and every entry in `UNSUPPORTED.md` has a reason

## 6. Phase gate

- [x] 6.1 [model:sonnet] [after:2.2,3.2,3.3,3.4,4.6,5.4] Run `scripts/verify` with trace set to this change, fix gaps, and correct `docs/blood-findings.md` where the work proved it wrong; verify: `scripts/verify` exits 0 with no missing scenarios
