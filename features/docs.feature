@acceptance @timeout:120000
Feature: Living docs
  `haemo docs` writes the features as a website, with the results of the last run.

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
        Scenario: Adding
          When I add 2 items
          Then there are 3 items
      """

  Scenario: The docs show the last run until a scenario changes
    When I run "haemo docs"
    Then it exits with 0
    And it prints "wrote 1 feature page and site/index.html"
    And the file "site/index.html" contains "data-status=\"not run\""
    When I run "haemo test"
    And I run "haemo docs"
    Then the file "site/index.html" contains "data-status=\"failed\""
    And the file "site/features/cart.html" contains "items: wanted 3, got 2"
    When I change "add 2" to "add 3" in "features/cart.feature"
    And I run "haemo docs"
    Then the file "site/index.html" contains "data-status=\"not run\""

  Scenario: A folder with other files is left alone
    Given the file "site/index.html":
      """
      mine
      """
    When I run "haemo docs"
    Then it exits with 2
    And it complains "site: error: this folder has files that `haemo docs` did not make"
    And the file "site/index.html" contains "mine"
    And there is no file "site/features/cart.html"
