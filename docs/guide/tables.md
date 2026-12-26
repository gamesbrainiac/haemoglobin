<!-- project: init -->

# Tables and doc strings

A step can have a table or a longer text under it. Its function gets that as its last parameter.

## Tables

The parameter is a `haemo.Table`. `records` reads the first row as the names of the columns:

<!-- append: steps/greeting.blood -->

```blood
/// @given these visitors:
pub fn these_visitors(mut w: World, visitors: haemo.Table) fails { haemo.TableError } {
    let names: Vec<str> = []
    for row in visitors.records()? { names.push("${row.get("name")?} from ${row.get("town")?}") }
    w.visitor = std.text.join(names, " and ")
}
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: Greeting several people
    Given these visitors:
      | name  | town   |
      | Ada   | London |
      | Grace | Boston |
    When the visitor is greeted
    Then the greeting is "Hello, Ada from London and Grace from Boston!"
```

| Function | What it gives |
|---|---|
| `table.records()?` | The rows below the first, each as a `haemo.Record` |
| `record.get("column")?` | The cell in that column, as text |
| `table.pairs()?` | A table with two columns and no header, as pairs of texts |
| `table.rows()` | Every row as written, the first included |

They fail with a `haemo.TableError`, such as for a column that is not there. In a cell, `\|` is a pipe, `\n`
is a line break and `\\` is a backslash.

## Doc strings

The parameter is a `str`. The spaces that the opening quotes are indented by are removed from each line.

<!-- append: steps/greeting.blood -->

```blood
/// @then the greeting reads
pub fn greeting_reads(mut w: World, want: str) fails { haemo.Mismatch } { haemo.equal("greeting", w.greeting, want)? }
```

<!-- append: features/greeting.feature -->

```gherkin
  Scenario: Greeting on two lines
    Given a visitor called "Ada"
    When the visitor is greeted
    Then the greeting reads
      """
      Hello, Ada!
      """
```

If two texts of several lines differ, `haemo.equal` shows only the lines that are not the same. A step can
have a table or a doc string, but not both. In a scenario outline, `<placeholders>` work in both.
