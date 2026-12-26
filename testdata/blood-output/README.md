# Recorded output of Blood

What `blood --json test --slowest 1000000` prints, recorded with Blood 0.0.23. `./scripts/record-blood-output`
records all of it again. The tests in `pkg/engine` read these files.

| File | What was run |
|---|---|
| `outcomes.json` | Every test of `testdata/projects/outcomes`: passes, a skip, step and hook failures, traps, a bare `assert` and a timeout |
| `cached.json` | A test without host access that had passed before. It has no time |
| `no-match.json` | The name of a test that does not exist |
| `step-does-not-compile.json` | Two tests, one of which uses a step with a type error. The other one still runs |
| `generated-does-not-compile.json` | A generated file that calls a function that does not exist. Nothing runs |
