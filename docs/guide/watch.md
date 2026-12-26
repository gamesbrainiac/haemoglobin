<!-- project: cart -->

# Watch mode

<!-- skip: it runs until you stop it; scripts/e2e-test runs it on real files -->

```sh
haemo watch
```

This runs the features, and runs them again whenever a file changes, until you press Ctrl-C.

- **If a feature changes**, only its scenarios run.
- **If anything else changes**, such as a step or the settings, all of them run.
- **Changes at the same time** lead to one run, and changes during a run to one more after it.
- **Mistakes do not end it.** It shows them, and waits for you to fix them.

It takes the same options as [`haemo test`](commands.md), so you can keep to what you are working on:

<!-- skip: it runs until you stop it; the option is that of haemo test -->

```sh
haemo watch --tags @smoke
```

It watches the whole workspace, because your steps may use its other packages, but only reacts to files that
end with `.feature`, `.blood` or `.toml`. If a step reads another file, such as a template, save one of
those to start a run.
