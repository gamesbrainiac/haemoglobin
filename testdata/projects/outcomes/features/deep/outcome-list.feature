Feature: Outcomes

  Scenario: After hooks run
    Given case after
    When it checks 3 or reads a file
    Then I log never

  Scenario: One item
    When I add an item
    Then there is 1 item

  Scenario: One more item
    When I add an item
    Then there is 1 item

  @bad_before
  Scenario: Before fails
    Given case never

  @bad_after
  Scenario: After fails
    Given case bad_after
    Then I log done

  @bad_after
  Scenario: Both fail
    Given case both
    Then there are 4 items

  Scenario: Own error
    When it checks 1 or reads a file

  Scenario Outline: Several errors <how>
    When it breaks as <how>
    Examples:
      | how      |
      | broken   |
      | other    |
      | mismatch |

  @Smoke
  Scenario: Tagged
    Given case tagged

  @skip @smoke
  Scenario: Skipped
    Then there are 4 items

  @timeout:20000
  Scenario: "Quotes", \back\slashes, $dollars ${and} émojis 😀
    Then the text "$a ${b} \" é \\ 😀" has 16 characters
    And the numbers are -128, 18446744073709551615, +1.5E3 and .5

  Scenario: Trap
    When I add an item
    And it divides by 0
    Then there is 1 item

  Scenario: Trap in a step used twice
    When it divides by 1
    And it divides by 0

  Scenario: Bare assert
    When I add an item
    Then it asserts false
    And there is 1 item

  @timeout:300
  Scenario: Too slow
    When it never ends
