@acceptance
Feature: Generating tests
  `haemo generate` turns features into Blood tests, and `haemo check` says whether they are current.

  Background:
    Given a project called shop with these steps:
      """
      namespace shop.steps

      /// @world
      pub struct World { items: u64 }

      pub fn World.new() -> World { World { items: 0 } }

      /// @when I add {int} item(s)
      pub fn add(mut w: World, n: u64) { w.items += n }
      """
    And the file "features/cart.feature":
      """
      Feature: Cart
        Scenario: Adding
          When I add 2 items
      """

  Scenario: Generated tests are current until a feature changes
    When I run "haemo generate"
    Then it exits with 0
    And it prints "wrote haemo_gen/cart_tests.blood"
    And the file "haemo_gen/cart_tests.blood" contains "shop.steps.add(mut w, 2)"
    When I run "haemo check"
    Then it exits with 0
    When I change "add 2" to "add 3" in "features/cart.feature"
    And I run "haemo check"
    Then it exits with 1
    And it complains "haemo_gen/cart_tests.blood: out of date"
    And the file "haemo_gen/cart_tests.blood" contains "shop.steps.add(mut w, 2)"

  Scenario: A missing step is suggested
    When I change "add 2 items" to "pay" in "features/cart.feature"
    And I run "haemo generate"
    Then it exits with 2
    And it complains "features/cart.feature:3:5: error: no function matches"
    And it complains "/// @when I pay"
    And there is no file "haemo_gen/cart_tests.blood"

  Scenario: The tests of a deleted feature go too
    When I run "haemo generate"
    And I delete "features/cart.feature"
    And I run "haemo generate"
    Then it exits with 0
    And it prints "deleted haemo_gen/cart_tests.blood"
    And there is no file "haemo_gen/cart_tests.blood"
