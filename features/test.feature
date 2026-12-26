@acceptance @timeout:120000
Feature: Running tests
  `haemo test` generates the tests, runs them with Blood, and reports each scenario and step.

  Background:
    Given a project called shop with these steps:
      """
      namespace shop.steps

      /// @world
      pub struct World { items: u64 }

      pub fn World.new() -> World { World { items: 0 } }

      /// @when I add {int} item(s)
      pub fn add(mut w: World, n: u64) { w.items += n }

      /// @then there is/are {int} item(s)
      pub fn count(mut w: World, want: u64) fails { haemo.Mismatch } { haemo.equal("items", w.items, want)? }
      """
    And the file "features/cart.feature":
      """
      Feature: Cart
        @smoke
        Scenario: Adding
          When I add 2 items
          Then there are 2 items

        Scenario Outline: Adding <n>
          When I add <n> items
          Then there are 3 items
          And there are 3 items

          Examples:
            | n |
            | 3 |
            | 4 |
      """

  Scenario: A failure shows the step, both values and how to run it again
    When I run "haemo test"
    Then it exits with 1
    And it prints:
      """
        features/cart.feature:15
        ✓ When I add 4 items
        ✗ Then there are 3 items
            items: wanted 3, got 4
            at features/cart.feature:9, in shop.steps.count (steps/shop.blood:12)
        - And there are 3 items
        Run it again: haemo test features/cart.feature:15
      """
    And it prints "3 scenarios: 2 passed, 1 failed"

  Scenario Outline: Selecting scenarios with <options>
    When I run "haemo test <options>"
    Then it exits with <code>
    And it prints "<totals>"

    Examples:
      | options                  | code | totals                          |
      | --tags @smoke            | 0    | 1 scenario: 1 passed            |
      | --tags 'not @smoke'      | 1    | 2 scenarios: 1 passed, 1 failed |
      | --name 'Adding 3'        | 0    | 1 scenario: 1 passed            |
      | features/cart.feature:15 | 1    | 1 scenario: 1 failed            |

  Scenario: Nothing matches the selection
    When I run "haemo test --tags @none"
    Then it exits with 2
    And it complains "no scenario matches this selection"

  Scenario: Reports are written when tests fail
    When I run "haemo test --report junit=out/junit.xml --report cucumber-json=out/cucumber.json"
    Then it exits with 1
    And the file "out/junit.xml" contains "tests=\"3\" failures=\"1\" errors=\"0\""
    And the file "out/cucumber.json" contains "\"error_message\": \"items: wanted 3, got 4\""
    And the file ".haemo/last-run.json" contains "\"version\":2"

  Scenario: A step file that does not compile
    When I change "w.items += n" to "w.items += true" in "steps/shop.blood"
    And I run "haemo test"
    Then it exits with 2
    And it complains "shop/steps/shop.blood:9:"
