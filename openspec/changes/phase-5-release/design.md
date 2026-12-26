# Design

## Context

Blood has no central registry. Libraries are added from Git by tag, and `--path` picks a folder in a larger repository. Its documentation advises keeping programs in a workspace member of their own, which we already do. Releases came almost daily in the week this plan was written.

## Goals / Non-Goals

**Goals**
- From nothing to a passing scenario in under five minutes, for someone who has Blood.
- A command and runtime package that cannot silently disagree.
- We learn about a breaking Blood release from CI, not from users.

**Non-Goals**
- Supporting several Blood versions at once. Each release supports one.

## Decisions

- **The command is a prebuilt binary** on GitHub Releases, with `SHA256SUMS.txt`. The runtime package is added with `blood pkg add github:gamesbrainiac/haemoglobin@v<version> --path pkg/haemo`. *Alternative:* building from source needs Clang and a checkout, so it is documented as a fallback.
- **Version matching.** Generated code calls a function in the runtime named for its interface version. If the versions differ, compilation fails there, and `haemo` explains the mismatch with the command that fixes it.
- **CI** runs `scripts/verify` on macOS arm64 and Linux x86-64. Linux arm64 is built and given a smoke test.
- **Blood upgrades** have a written runbook, and a weekly job that runs verification with the newest Blood release. That job reports and never blocks other work.
- **Guide examples are tested.** Code blocks are extracted and run, so the guide cannot drift from the product.
- **Publishing is manual.** A script prepares everything and stops. Creating the repository, pushing, tagging and publishing each need the owner's approval.

## Test layers

| Capability | Layer |
|---|---|
| `distribution` | Smoke test of the built archive in a clean folder, in CI |
| `documentation` | Extracted examples run by `scripts/verify` |

## Risks / Trade-offs

- [A Blood release breaks us the day after ours] → The pin protects existing users, and the weekly job tells us.
- [Name confusion with the unrelated `G-man3207/Hemoglobin` browser] → Our spelling, command name and description differ. The owner confirms the name before publishing.
