# Agent rules

Read `openspec/config.yaml` for the project context and `docs/blood-findings.md` for what Blood can
and cannot do. Boardy's own agent guide is `docs/agents.md` in the `gamesbrainiac/boardy` repository.

## Working a phase

Each change in `openspec/changes/` is one phase and one session. Work phases in number order.

1. `export BOARDY_FILE="$PWD/haemoglobin.board.md" BOARDY_AGENT=<your id>`
2. `boardy next --claim --group phase-N-...` takes the next unblocked task of the phase.
3. Read the task, then its change's `design.md` and `specs/`.
4. Write the failing test, implement, and run `./scripts/verify`.
5. `boardy done <ID>`, then repeat. Run `boardy heartbeat <ID>` at least every 20 minutes.
6. The orchestrator runs `./scripts/board-sync` to tick `tasks.md` from the board.

Tasks that are ready at the same time do not share files, so subagents can take them in parallel.
Each task's `x-model` field is the suggested model.

## Rules

- **Stay in your files.** If a task needs another file, stop and report it.
- **Never weaken a check** to get it to pass. Fix the code or report the blocker.
- **Name tests after scenarios.** The test for a spec scenario is titled
  `[<capability>] <scenario name>`. `tools/trace` checks this.
- **Never edit generated files by hand**, or the board while other agents are running.
- **Do not commit, push or tag** unless the user asks.
- **Do not upgrade Blood** as part of another task.
