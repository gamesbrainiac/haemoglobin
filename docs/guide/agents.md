<!-- project: empty -->

# Agent guide

This page is for coding agents that write features and steps with `haemo`, and for the people who brief them.
Everything works from the shell: no prompts, no servers, and an exit code that says what to do next.

## Brief your agent

Paste this into the `AGENTS.md` or `CLAUDE.md` of your project:

```markdown
## Behaviour tests

Features are in `features/*.feature`, and their steps in `steps/*.blood`. `haemo` turns them into Blood tests.
Guide: https://nafiulis.me/haemoglobin/docs/agents.html

- Describe new behaviour in a feature first, and run `haemo test` to see it fail. Then write the code.
- Run `haemo test` before you finish. Exit code 0 is the only success.
- Exit code 2 means that nothing ran. Fix what it printed first. It prints a function for each missing step.
- Use `haemo steps` before you write a new step, and reuse one that fits.
- Never edit files in `haemo_gen`. Run `haemo generate`, and commit them with the feature.
- Do not change a scenario, or tag it `@skip` or `@wip`, to get a run to pass. Ask first.
- In steps, use the matchers of the `haemo` package. Never use a bare `assert`.
```

If the project does not use `haemo` yet, have the agent follow [Installation](installation.md) first. Installing
downloads a program, so an agent should ask before it does that.

## The loop

### 1. Look at what is there

<!-- skip: the project of this page has no steps yet; commands.md runs this -->

```sh
haemo steps
```

It lists each expression with its function, its place and how often it is used. Reuse a step before you write
another one that means the same.

### 2. Write the scenario

<!-- file: features/stock.feature -->

```gherkin
Feature: Stock

  Scenario: Selling an item
    Given 3 items in stock
    When I sell 1 item
    Then there are 2 items left
```

Say what happens, not how. A scenario should still be right after the code behind it is rewritten.

### 3. Get the missing steps

<!-- file: steps/world.blood -->

```blood
namespace shop.steps

/// @world
pub struct World { pub stock: u64 }

pub fn World.new() -> World { World { stock: 0 } }
```

<!-- exits: 2 -->

```sh
haemo generate
```

Exit code 2, and a function to paste for each step that has none. The numbers get general types, so choose ones
that fit:

<!-- output -->

```text
/// @given {int} items in stock
...
```

### 4. Write the steps

<!-- file: steps/stock.blood -->

```blood
namespace shop.steps

/// @given {int} item(s) in stock
pub fn in_stock(mut w: World, count: u64) { w.stock = count }

/// @when I sell {int} item(s)
pub fn sell(mut w: World, count: u64) { w.stock -= count }

/// @then there is/are {int} item(s) left
pub fn left(mut w: World, want: u64) fails { haemo.Mismatch } { haemo.equal("stock", w.stock, want)? }
```

### 5. Run, and run only what you need

```sh
haemo test
haemo test features/stock.feature:3
haemo test --name "Selling"
```

Every failed scenario ends with the command that runs only that one: `Run it again: haemo test …`. Before you
finish, run all of them again.

## What the exit codes mean

| Code | Meaning | What to do |
|---|---|---|
| 0 | Everything passed or was skipped | Check that the number of skipped scenarios is what you expect |
| 1 | A scenario failed, or `haemo check` found stale files | Read the step marked `✗`: it shows what was wanted and what it got. For `check`, run `haemo generate` |
| 2 | Nothing useful ran | Fix the first error, which has a file and a line. Do not look for a bug in the code under test yet |

## Reading results from a program

The console output is for people. For anything else, write a report:

```sh
haemo test --report cucumber-json=out/results.json
```

It has every step with its status, message and line. See [reports](reports.md). There are no colours when the
output is not a terminal.

## Rules for steps

- The function is `pub`, and its first parameter is `mut w: World`. The others follow the expression, in order.
- A table or doc string is one more parameter at the end: `haemo.Table` or `str`. See [tables](tables.md).
- State goes in the World. Every scenario gets a new one, so never rely on an earlier scenario.
- List `haemo.Mismatch` in `fails`, and put `?` after every [matcher](matchers.md).
- A bare `assert` ends the test at once, and `@after` hooks do not run.
- If a step needs the file system or a clock, use a [layer](layers.md) in memory.

## Mistakes that agents make

- **Editing `haemo_gen`.** The next run replaces it. Change the feature or the step.
- **Starting `haemo watch`.** It never ends by itself. Use `haemo test`.
- **Reading the exit code of a pipe.** `haemo test | tail` gives that of `tail`.
- **Two steps that match the same text.** `haemo` refuses to choose. Make one more specific, or remove it.
- **Making a scenario weaker** because the code does not do what it says. The scenario is the agreement: ask.

## Finding things

The website has the whole guide as plain Markdown too. [`llms.txt`](https://nafiulis.me/haemoglobin/llms.txt)
lists every page with a summary. Start with [step definitions](steps.md), [commands](commands.md) and
[known limits](limits.md).
