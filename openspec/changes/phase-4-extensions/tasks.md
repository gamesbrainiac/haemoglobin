# Tasks

Groups 1, 2 and 3 are independent and can run at the same time.

## 1. Property scenarios

- [x] 1.1 [model:sonnet] [after:phase-3-reporting#6.1] Parse and check generators from example cells. Cover "Unknown generator", "Empty range" and "Property tag on a plain scenario"; verify: those tests pass
- [x] 1.2 [model:sonnet] [after:phase-3-reporting#6.1] Add the drawing functions to the `haemo` runtime package. Cover "Range includes both ends", "Negative range" and "Text generator"; verify: those tests pass, and a failing `int` shrinks towards the low end
- [x] 1.3 [model:opus] [after:1.1] Bind placeholders to whole parameters. Cover "Placeholder inside a parameter" and "Generator does not fit the parameter"; verify: those tests pass
- [x] 1.4 [model:opus] [after:1.2,1.3] Generate property tests with drawn values and the `inputs` field, and replace the test for the old `@property` refusal with "Property tag". Cover "Several placeholders"; verify: golden files match and the output runs in the VM
- [x] 1.5 [model:sonnet] [after:1.4] Replay a failed property once and report the reduced inputs, with `--seeds` and the host access message. Cover "Property holds", "Smallest failing inputs" and "Host access in properties"; verify: those tests pass, with 41 reported for the limit of 40

## 2. Watch mode

- [x] 2.1 [model:sonnet] [after:phase-3-reporting#6.1] Write the scheduler as a pure state machine: group changes, ignore our own files, choose what to run, and queue one more run. Cover "No wasted runs"; verify: those tests pass with a test clock
- [x] 2.2 [model:opus] [after:2.1] Add `haemo watch` with Blood's `watch` package, stopping the child process on Ctrl-C. Cover "Rerun on change" and "Clean exit"; verify: those tests pass on a real temporary folder

## 3. Living docs

- [x] 3.1 [model:sonnet] [after:phase-3-reporting#6.1] Build the docs model from features and saved results. Cover "Never run" and "Scenario edited since the last run"; verify: those tests pass
- [x] 3.2 [model:sonnet] [after:3.1] Render feature pages with escaping and built-in styles for light and dark. Cover "Text is escaped", "Failed step in the docs" and "Status without colour"; verify: golden files match
- [x] 3.3 [model:sonnet] [after:3.1] Render the index with filters that need no server. Cover "Finding scenarios"; verify: those tests pass, and the page reads well with scripts off
- [x] 3.4 [model:sonnet] [after:3.2,3.3] Add `haemo docs` with safe folder handling. Cover the rest of "Static site"; verify: those tests pass
- [x] 3.5 [model:sonnet] [after:3.4] Check the example site in a real browser: keyboard use, focus, contrast in both themes and network requests, then fix what fails. Cover "Accessible pages"; verify: the check finds no problems

## 4. Joining up

- [x] 4.1 [model:haiku] [after:1.5,2.2,3.5] Add a property scenario to `examples/cart`, and features of our own for properties and docs; verify: `haemo test` passes in both places

## 5. Phase gate

- [x] 5.1 [model:sonnet] [after:4.1] Run the whole verification and fix gaps; verify: `scripts/verify` exits 0 with trace set to this change
