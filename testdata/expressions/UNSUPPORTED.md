# Expression fixtures we do not run

The files in `cucumber-expression/` and `regular-expression/` are unmodified copies of `testdata/`
from [cucumber/cucumber-expressions](https://github.com/cucumber/cucumber-expressions) at tag
`v20.2.0` (MIT, see `LICENSE`). The conformance test in `pkg/engine` runs every fixture that is not
listed here. The table is read by that test: a fixture that disagrees and is not listed makes it
fail, and so does a row without a reason.

No fixture is in Markdown or depends on a language other than English.

| Fixture | Reason |
|---|---|
| `regular-expression/matching/optional-capture-groups-all.yaml` | Regular expressions as step definitions are out of scope |
| `regular-expression/matching/optional-capture-groups-issue.yaml` | Regular expressions as step definitions are out of scope |
| `regular-expression/matching/optional-capture-groups-some.yaml` | Regular expressions as step definitions are out of scope |
| `cucumber-expression/matching/does-not-match-single-minus-as-double.yaml` | It uses `{double}`, which is not one of our built-in types: the step function's signature chooses the number type |
| `cucumber-expression/matching/matches-bigdecimal.yaml` | It uses `{bigdecimal}`, which is not one of our built-in types: the step function's signature chooses the number type |
| `cucumber-expression/matching/matches-biginteger.yaml` | It uses `{biginteger}`, which is not one of our built-in types: the step function's signature chooses the number type |
| `cucumber-expression/matching/matches-byte.yaml` | It uses `{byte}`, which is not one of our built-in types: the step function's signature chooses the number type |
| `cucumber-expression/matching/matches-double.yaml` | It uses `{double}`, which is not one of our built-in types: the step function's signature chooses the number type |
| `cucumber-expression/matching/matches-long.yaml` | It uses `{long}`, which is not one of our built-in types: the step function's signature chooses the number type |
| `cucumber-expression/matching/matches-short.yaml` | It uses `{short}`, which is not one of our built-in types: the step function's signature chooses the number type |
