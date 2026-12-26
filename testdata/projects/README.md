# Test projects

`outcomes` fails in every way a generated test can, so it is not a member of the workspace.
`scripts/e2e-test` copies it to a temporary workspace and runs it there.

`outcomes/expected` holds the generated file, with `.txt` added so that Blood does not read it. A unit
test in `pkg/engine` compares it with what is generated now. After an intended change, run
`UPDATE_EXPECTED=1 ./scripts/e2e-test`, and read the difference before you commit it.

`properties` has properties that hold and ones that fail. Its suite `disk` is refused, because it uses the
real file system. `properties/expected` works in the same way.

`watched` is small, because `scripts/e2e-test` runs it again and again with `haemo watch`.
