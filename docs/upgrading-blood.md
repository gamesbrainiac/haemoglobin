# Upgrading Blood

Each release of `haemo` supports one version of Blood. New versions come often, and any of them can change the
language, the output of `blood test` or the packages we use. So an upgrade is a change of its own, never part
of another.

The workflow **Newest Blood** tries the newest release every Monday, and can be started by hand for any
version. If it fails, its summary names the version and the step. Nothing else is affected: the pin in
`workspace.blood` protects us and our users until we upgrade.

## Steps

1. Read what changed: `UPGRADE.md` in the [Blood release](https://github.com/anomalyco/blood/releases), and in
   those between.
2. Try it without changing anything here. This downloads that version of Blood, and works on a copy:

   ```sh
   ./scripts/blood-upgrade-check X.Y.Z
   ```

3. Start a branch, and change the version everywhere. If the new version cannot read `workspace.blood`, change that
   first:

   ```sh
   blood toolchain install X.Y.Z
   blood toolchain default X.Y.Z
   ./scripts/set-blood-version X.Y.Z
   ```

4. Fix what does not compile. Do not weaken a check to get it to pass.
5. Record what `blood --json test` prints now, and read the difference. If a field is gone or means something
   else, change `pkg/engine/test_output.blood`, which is the only place that knows this format:

   ```sh
   ./scripts/record-blood-output
   git diff testdata/blood-output
   ```

6. Go through `docs/blood-findings.md`. Check again what we rely on, and change the date and the version at the
   top. Look for limits that are gone, and for the workarounds they needed.
7. If generated files change, run `UPDATE_EXPECTED=1 ./scripts/e2e-test`, `./scripts/haemo generate`, and
   `../../.haemo/bin/haemo generate` in `examples/cart`. Files that were generated before must still compile
   with the new `haemo` package. If they do not, raise the interface version, as
   `pkg/haemo/interface.blood` explains.
8. In `.github/actions/setup/action.yml`, use the installer of the new release, by its commit.
9. Run `./scripts/verify` on macOS, and push the branch so that CI does it on Linux too.
10. Add the new version to `CHANGELOG.md`. It is a reason for a release of its own, because users cannot upgrade
    Blood before we do.

## Workarounds to look at

| Where | Why it is there |
|---|---|
| `stop_child` in `apps/haemo/interruptible.blood` | On Linux, Blood 0.0.23 left its tests running when it was stopped. Nobody has tried 0.0.30 without it |
| `pkg/haemo/diff.blood` | Blood's `diff` package needs rights that every project would have to give it |
| The replay in `apps/haemo/run_blood.blood` | In 0.0.23, the first failure of a property did not always have the smallest inputs. In 0.0.30 it did in all that we tried |
