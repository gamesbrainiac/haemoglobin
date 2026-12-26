# Design

## Context

Blood runs `test "x" (seed: u64, mut t: std.Tape)` in its VM with seeds 0 to 7 and shrinks failures. The failure detail holds the original values, and the smallest ones appear only when the `rerun` command is executed. The VM refuses host access. All of this is in `docs/blood-findings.md`.

A property scenario is written like this, and is still valid Gherkin:

```gherkin
@property
Scenario Outline: The total is never less than the last price
  When I add "tea" costing <price>
  Then the total is at least <price>

  Examples:
    | price        |
    | int(0, 1000) |
```

## Goals / Non-Goals

**Goals**
- Feature files that any Gherkin tool can still read.
- A failure shows the smallest inputs, not the first ones found.
- Watch mode that never misses a change or loops on its own output.
- Docs that work from a folder with no server and no network.

**Non-Goals**
- A generator language. Four simple generators cover most scenarios.

## Decisions

- **Generators go in the examples row:** `int(low, high)`, `bool()`, `one_of(a, b, ...)` and `text(max length)`. Each row is one property test. *Alternative:* a new `Property:` keyword would break editors and other Gherkin tools.
- **Placeholders bind to whole parameters.** `<price>` must line up with exactly one expression parameter. The binder matches the original text with each placeholder treated as a wild card of its generator's type, which is why cases keep that text.
- **Drawn values are typed.** Generated code draws from the tape and passes the value straight to the step, with no conversion through text.
- **The failure message carries the inputs**, as an extra `inputs` field in the `haemo:v1:` line.
- **Show the smallest inputs by replaying.** When a property case fails, `haemo test` runs Blood's `rerun` command once and reports the result. If the replay fails to reproduce, the original inputs are shown and labelled as not reduced.
- **Host access** is caught by Blood's refusal. We translate it into a message that names the case and suggests in-memory layers.
- **Seeds:** `--seeds <n>` is passed on to Blood. The default is Blood's own.
- **Watching** uses Blood's `watch` package. Generated files, `.haemo` and report paths are ignored. Changes are grouped for 100 ms. A change during a run starts one more run afterwards.
- **Affected cases:** a changed feature reruns that feature. Any other change reruns everything, and Blood's cache keeps that quick. *Alternative:* working out which cases use a changed function repeats work Blood already does.
- **Docs are one HTML file per feature, plus an index**, with styles and scripts inside each page. The folder holds a marker file, so we only clean folders we made. Search covers names and tags, in the page.
- **Docs read saved results** and the current features. A case with no saved result, or whose text has changed since, is shown as "not run".

## Test layers

| Capability | Layer |
|---|---|
| `property-scenarios` | Unit for generators and binding; golden files; end-to-end in the example project |
| `watch-mode` | Unit for grouping with a test clock; one end-to-end run with a real folder |
| `living-docs` | Golden files; a browser check of pages, keyboard use and contrast |

## Risks / Trade-offs

- [Blood's tape or replay format changes] → We never read the token. We only run the command Blood prints.
- [Shrinking finds a different failure] → The replay's own message is shown, so inputs and message always belong together.
- [File events are missed] → Blood's package reports overflow, and we answer that with a full run.
