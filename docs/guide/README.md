# The Haemoglobin guide

Haemoglobin runs Gherkin features as tests of a [Blood](https://github.com/anomalyco/blood) project. You
write what should happen in `.feature` files, and a Blood function for each kind of step. The `haemo`
command joins the two: it writes ordinary Blood tests, runs them with `blood test`, and reports the
results by scenario and step.

## First steps

1. [Install `haemo`](installation.md) and get a first scenario to pass
2. [Write a feature of your own](first-feature.md)
3. [Step definitions](steps.md): the functions behind the steps
4. [The World and hooks](world-and-hooks.md): what a scenario remembers, and what runs around it

## Topics

- [Tables and doc strings](tables.md)
- [Layers](layers.md): replacing the file system, the clock and other services
- [Property scenarios](properties.md): many generated values instead of a few examples
- [Reports](reports.md) on the console, as JUnit XML and as Cucumber JSON
- [Continuous integration](ci.md)
- [Watch mode](watch.md)
- [Living docs](living-docs.md): your features as a website
- [Known limits](limits.md)
- [Agent guide](agents.md): for coding agents, and how to brief them

## Reference

- [Commands](commands.md)
- [Settings](settings.md)
- [Expressions and parameter types](expressions.md)
- [Tags](tags.md)
- [Matchers](matchers.md)
