# distribution Specification

## Purpose

Defines how `haemo` reaches its users: the archives of a release and their checksums, how the command, the `haemo` package and Blood are kept in step, and which checks run on every change and for every new version of Blood.

## Requirements

### Requirement: Installable release
Each release SHALL provide the `haemo` command for macOS arm64, Linux x86-64 and Linux arm64, with SHA-256 checksums.

#### Scenario: Clean install
- **GIVEN** a machine with the supported Blood version and nothing else of ours
- **WHEN** the installation steps in the guide are followed
- **THEN** `haemo init`, `haemo generate` and `haemo test` give a passing scenario

#### Scenario: Damaged download
- **WHEN** an archive does not match its checksum
- **THEN** the documented check fails before anything is installed

### Requirement: Matching versions
The command SHALL detect a runtime package or Blood version it does not support, and say how to fix it.

#### Scenario: Older runtime package
- **WHEN** a project uses a runtime package with a different interface version
- **THEN** `haemo test` exits 2 with both versions and the command that updates the package

#### Scenario: Unsupported Blood version
- **WHEN** the project uses a different Blood version from the one supported
- **THEN** the command warns once with both versions, and carries on

### Requirement: Continuous integration
Verification SHALL run on macOS and Linux for every push and pull request.

#### Scenario: Failure on one platform
- **WHEN** verification fails only on Linux
- **THEN** the overall check fails and shows which platform failed

### Requirement: Blood upgrade check
A scheduled job SHALL run verification with the newest Blood release and report the result.

#### Scenario: New version breaks verification
- **WHEN** the newest Blood release makes verification fail
- **THEN** the job reports the version and the failing step, and other checks are not affected
