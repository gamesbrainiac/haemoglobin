# Gherkin fixtures we do not run

The files in `good/` and `bad/` are unmodified copies of `testdata/` from
[cucumber/gherkin](https://github.com/cucumber/gherkin) at tag `v43.1.2` (MIT, see `LICENSE`).
The conformance test in `pkg/gherkin` runs every `.feature` file that is not listed here. The table
is read by that test: a fixture that disagrees and is not listed makes it fail, and so does a row
without a reason.

For `bad/`, the test compares how many errors there are and where, not their wording.

| Fixture | Reason |
|---|---|
| `good/datatables.feature.md` | Markdown feature files are out of scope |
| `good/docstrings.feature.md` | Markdown feature files are out of scope |
| `good/minimal.feature.md` | Markdown feature files are out of scope |
| `good/misc.feature.md` | Markdown feature files are out of scope |
| `good/tags.feature.md` | Markdown feature files are out of scope |
| `good/i18n_emoji.feature` | Only English keywords are supported; this uses `em` |
| `good/i18n_fr.feature` | Only English keywords are supported; this uses `fr` |
| `good/i18n_no.feature` | Only English keywords are supported; this uses `no` |
| `good/prefixed-keywords.feature` | Only English keywords are supported; this uses `ht` |
| `good/spaces_in_language.feature` | Only English keywords are supported; this uses `en-lol` |
| `good/step_with_datatable_and_docstring.feature` | Our spec allows a step one argument ("Step arguments"); Cucumber allows a table and a doc string together |
| `good/scenario_outline_replacements.feature` | It uses `<ay>`, which is not a column. Our spec makes that an error ("Unknown placeholder"); Cucumber leaves the text as it is |
| `good/scenario_outline_with_parentheses_in_header.feature` | It uses `<size MB>`, which is not a column. Our spec makes that an error ("Unknown placeholder"); Cucumber leaves the text as it is |
| `bad/file_ends_with_open_docstring.feature` | Both refuse it, but our spec puts the error where the doc string opens ("Unclosed doc string"); Cucumber puts it at the end of the file |
