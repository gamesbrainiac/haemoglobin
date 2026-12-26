# website Specification

## Purpose

Defines the website on GitHub Pages: a landing page that shows how to use the framework, the pages of the user guide, and what coding agents need to work with it.

## Requirements

### Requirement: Landing page
The website SHALL have a landing page that shows how to use `haemo`, how to set it up, and a link to every page of the guide.

#### Scenario: Landing page leads to the guide
- **WHEN** the website is built
- **THEN** the landing page has the steps to set up a project
- **AND** it links to every page in `docs/guide`

#### Scenario: Version that is not released
- **WHEN** the website is built for a version that has no release
- **THEN** the landing page says that it cannot be downloaded yet

### Requirement: Instructions for agents
The website SHALL offer the guide as plain Markdown, with a list in `llms.txt`, and a guide for coding agents.

#### Scenario: Agent instructions
- **WHEN** the website is built
- **THEN** the landing page names the agent guide
- **AND** `llms.txt` lists the Markdown of every page

### Requirement: Links that work
The build SHALL fail if a page of the guide links to a page or heading that does not exist.

#### Scenario: Broken link
- **WHEN** a page links to a heading that does not exist
- **THEN** the build fails and names the page and the link

### Requirement: Self-contained and accessible pages
Pages SHALL load everything from the website itself, fit narrow screens, and have no problems that axe-core finds.

#### Scenario: Nothing from other servers
- **WHEN** a page is opened
- **THEN** it requests nothing from another server, and nothing is missing

#### Scenario: Readable by everyone
- **WHEN** every page is checked with axe-core at the width of a phone and of a computer
- **THEN** there are no violations, and no page is wider than the screen
