# Expected reports

What each report says about `sample_run()` in `pkg/engine/result_tests.blood`. If a report differs, its
test writes the new text next to the expected one, with `.new` added. Read the difference, and rename
the file if the change is intended.

`scripts/e2e-test` checks `junit.xml` against `testdata/junit/junit-10.xsd`, the schema of Jenkins's
xUnit plugin.
