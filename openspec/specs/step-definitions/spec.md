# step-definitions Specification

## Purpose

Defines how a project declares its steps, hooks, parameter types and World in annotated Blood source, and how these are found without needing the project to compile.

## Requirements

### Requirement: Step annotations
A public function SHALL be a step when its doc comment has one or more lines starting with `@given`, `@when`, `@then` or `@step` followed by an expression.

#### Scenario: Annotated function is a step
- **GIVEN** a function documented with `@when I add {string}`
- **WHEN** steps are scanned
- **THEN** the catalogue holds that expression with the function's full name, parameters, needs, errors, file and line

#### Scenario: Several expressions on one function
- **WHEN** a doc comment has two step annotations
- **THEN** both expressions lead to the same function

#### Scenario: Prose is ignored
- **WHEN** a doc comment has ordinary text around its annotation
- **THEN** only the annotation line is read as an expression

#### Scenario: Private function
- **WHEN** a `priv` function has a step annotation
- **THEN** scanning reports an error at that function

#### Scenario: Annotation inside a string
- **WHEN** a string literal contains the text `/// @when x`
- **THEN** it is not treated as an annotation

#### Scenario: Signature over several lines
- **WHEN** an annotated function's parameters, `needs` and `fails` are on separate lines
- **THEN** they are all read

### Requirement: Scanning does not need a compiling project
Scanning SHALL depend only on the text of the step files.

#### Scenario: Stale generated file
- **GIVEN** a generated file that calls a step function that has since been renamed
- **WHEN** steps are scanned
- **THEN** scanning succeeds with the new name

#### Scenario: Scanner agrees with the compiler
- **GIVEN** the example project, which compiles
- **WHEN** its scanned signatures are compared with those from `blood show`
- **THEN** they are the same

### Requirement: World
Each suite SHALL have one World type with a `new` function that takes no arguments. The first parameter of every step and hook SHALL be `mut` of that type.

#### Scenario: Step without a World parameter
- **WHEN** an annotated function's first parameter is not `mut` of the World type
- **THEN** scanning reports the expected parameter at that function

#### Scenario: World cannot be built
- **WHEN** the World type has no `new` function without arguments
- **THEN** an error names the type and the function it needs

### Requirement: Hooks
Functions annotated `@before` or `@after` SHALL be hooks. They MAY have a tag expression using `and`, `or`, `not` and parentheses.

#### Scenario: Hook with a tag expression
- **GIVEN** a hook annotated `@before @db and not @slow`
- **WHEN** hooks are selected for cases tagged `@db` and `@db @slow`
- **THEN** only the first case gets it

#### Scenario: Invalid tag expression
- **WHEN** a hook is annotated `@before @db and`
- **THEN** an error points to the end of the expression

#### Scenario: Hook with extra parameters
- **WHEN** a hook takes a parameter besides the World
- **THEN** scanning reports an error at that function

### Requirement: Custom parameter parsers
A public function annotated `@param <name>: <pattern> | <pattern>` SHALL define a parameter type. It SHALL take one text and return the value.

#### Scenario: Custom parser is used
- **GIVEN** `@param colour: red | blue` on a function that returns `Colour`
- **WHEN** a step uses `{colour}` for a `Colour` parameter
- **THEN** the step binds and the generated call passes the parser's result

#### Scenario: Wrong parser signature
- **WHEN** a parameter parser takes two arguments
- **THEN** scanning reports the expected signature

### Requirement: Step listing
`haemo steps` SHALL list every step with its expression, function, location and number of uses.

#### Scenario: Unused steps
- **WHEN** `haemo steps --unused` runs
- **THEN** only steps that no feature uses are listed

#### Scenario: Bare assertion warning
- **WHEN** a step's `needs` includes `std.test.Asserts`
- **THEN** the listing warns that `@after` hooks will not run if its assertion fails
