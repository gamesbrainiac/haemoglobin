# Tasks

Groups 1 and 2 can run at the same time.

## 1. Distribution

- [x] 1.1 [model:sonnet] [after:phase-4-extensions#5.1] Add the interface version to the runtime and generated code, and explain mismatches. Cover "Matching versions"; verify: those tests pass
- [x] 1.2 [model:sonnet] [after:phase-4-extensions#5.1] Write the build script that makes one archive per platform with `SHA256SUMS.txt`, and a test for "Damaged download"; verify: the archive for this machine runs in an empty folder
- [x] 1.3 [model:sonnet] [after:phase-4-extensions#5.1] Write the CI workflow for macOS and Linux with pinned actions and a cached toolchain, for "Continuous integration"; verify: the workflow passes a linter, and `scripts/verify` passes in a Linux container
- [x] 1.4 [model:sonnet] [after:1.3] Write the weekly job for the newest Blood release and the upgrade runbook in `docs/upgrading-blood.md`. Cover "Blood upgrade check"; verify: the job's script reports correctly with a fake failing version
- [x] 1.5 [model:sonnet] [after:1.1,1.2] Write the clean install test that follows the guide's steps using a local archive and a local Git tag. Cover "Clean install"; verify: it passes in an empty folder

## 2. Guide

- [x] 2.1 [model:sonnet] [after:phase-4-extensions#5.1] Write the example checker: extract code blocks from Markdown, run or compile them, and report page and line. Cover "Tested examples"; verify: a broken sample page fails with its location
- [x] 2.2 [model:sonnet] [after:2.1] Write the first-steps pages: installation, first feature, step definitions, the World and hooks; verify: the example checker passes
- [x] 2.3 [model:haiku] [after:2.1] Write the reference pages: commands, settings, expressions, tags and matchers. Cover "Every command is documented"; verify: the example checker and that test pass
- [x] 2.4 [model:sonnet] [after:2.1] Write the topic pages: layers, property scenarios, reports, CI setup, watch mode, living docs and limits. Cover "Known limits are stated"; verify: the example checker and that test pass

## 3. Release

- [x] 3.1 [model:haiku] [after:1.4,1.5,2.2,2.3,2.4] Finish `README.md` with a short demo, and write `CHANGELOG.md` and `CONTRIBUTING.md`; verify: the example checker passes on the README
- [x] 3.2 [model:sonnet] [after:3.1] Write the script that prepares 0.1.0 and stops before publishing, then ask the project owner to confirm the name and approve creating the repository, pushing, tagging and publishing; verify: a dry run lists exactly what would be published, and `scripts/verify` exits 0 with trace set to this change
