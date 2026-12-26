# project-config Specification

## Purpose

Defines the settings a project keeps in `haemo.toml`, how one project can hold several suites, and how `haemo init` sets up a new project without touching existing files.

## Requirements

### Requirement: Settings file
The command SHALL read `haemo.toml` from the current folder or its nearest parent. It SHALL define one or more suites, each with feature, step and generated folders, a World type and layers. Folders have defaults.

#### Scenario: Defaults apply
- **GIVEN** a settings file that sets only the World type
- **WHEN** it is read
- **THEN** features come from `features`, steps from `steps` and output goes to `haemo_gen`

#### Scenario: Several suites
- **GIVEN** suites `api` and `ui` with different Worlds
- **WHEN** a command runs with `--suite api`
- **THEN** only the `api` suite is used

#### Scenario: Unknown setting
- **WHEN** the file contains `feature = "specs"`
- **THEN** the command exits 2 and suggests `features`

#### Scenario: No settings file
- **WHEN** a command runs where no `haemo.toml` can be found
- **THEN** it exits 2 and suggests `haemo init`

#### Scenario: Overlapping folders
- **WHEN** the generated folder of one suite is the same as, or inside, another suite's generated folder
- **THEN** the command exits 2 and names both suites

### Requirement: Project setup
`haemo init` SHALL create a settings file, a sample feature and matching steps, and SHALL NOT change files that exist.

#### Scenario: New project runs at once
- **GIVEN** a new Blood project
- **WHEN** `haemo init` and `haemo generate` run and the `haemo` dependency is available
- **THEN** `blood test` passes the sample scenario

#### Scenario: Existing settings are kept
- **GIVEN** a project that already has `haemo.toml`
- **WHEN** `haemo init` runs
- **THEN** it exits 2 and changes nothing

#### Scenario: Not a Blood project
- **WHEN** `haemo init` runs in a folder with no `package.blood`
- **THEN** it exits 2 and suggests `blood new`
