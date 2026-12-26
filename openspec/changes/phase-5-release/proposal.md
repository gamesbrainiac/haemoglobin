# Phase 5: First release

## Why

The product works after phase 4, but only in this repository. This phase makes it something other Blood developers can install, learn and trust, and makes Blood upgrades routine, because Blood releases often.

## What Changes

- Build the `haemo` command for macOS arm64 and Linux x86-64 and arm64, with checksums.
- Let projects add the runtime package from Git by tag.
- Run verification in GitHub Actions on macOS and Linux.
- Write the user guide, with examples that are tested.
- Add a repeatable procedure and an automatic check for new Blood versions.
- Prepare version 0.1.0. The project owner publishes it.

## Out of scope

- Windows builds. Blood's own support is experimental.
- Homebrew, npm or other package managers.
- Editor extensions. Standard Gherkin editor support already works on feature files.
- A hosted website.

## Capabilities

### New Capabilities

- `distribution`: installing, version matching, supported platforms and Blood upgrades.
- `documentation`: the user guide and its tested examples.

### Modified Capabilities

None.

## Impact

- New GitHub Actions workflows. A GitHub repository is needed, which the project owner must approve.
- Version 0.1.0 of `haemo` becomes a public interface.
