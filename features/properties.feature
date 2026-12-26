@acceptance @timeout:120000
Feature: Properties
  An outline tagged `@property` runs with many drawn values instead of the ones in its examples.

  Background:
    Given a project called shop with these steps:
      """
      namespace shop.steps

      /// @world
      pub struct World { total: u64 }

      pub fn World.new() -> World { World { total: 0 } }

      /// @when I pay {int}
      pub fn pay(mut w: World, n: u64) { w.total += n }

      /// @then the total is at most {int}
      pub fn at_most(mut w: World, most: u64) fails { haemo.Mismatch } {
          haemo.is_true("a total of ${w.total} is at most $most", w.total <= most)?
      }
      """
    And the file "features/limit.feature":
      """
      Feature: Limit
        @property
        Scenario Outline: Paying
          When I pay <price>
          Then the total is at most 40

          Examples:
            | price      |
            | int(0, 40) |
      """

  Scenario: A property that holds says how many inputs were tried
    When I run "haemo test"
    Then it exits with 0
    And it prints "1 property: 8 inputs tried"
    When I run "haemo test --seeds 20"
    Then it exits with 0
    And it prints "1 property: 20 inputs tried"

  Scenario: A property that fails shows the smallest inputs
    When I change "int(0, 40)" to "int(0, 1000)" in "features/limit.feature"
    And I run "haemo test"
    Then it exits with 1
    And it prints "price = 41"
    And it prints "blood test --replay"

  Scenario: A mistake in a generator stops the run
    When I change "int(0, 40)" to "integer(0, 40)" in "features/limit.feature"
    And I run "haemo test"
    Then it exits with 2
    And it complains "features/limit.feature:9:9: error: "
    And there is no file "haemo_gen/limit_tests.blood"
