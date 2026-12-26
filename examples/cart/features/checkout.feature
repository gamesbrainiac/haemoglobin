@checkout
Feature: Checkout

  Scenario Outline: Discount of <percent>%
    Given these items:
      | item | price   |
      | tea  | <price> |
    And a discount of <percent>%
    Then the total is <total>

    Examples:
      | price  | percent | total  |
      | £10.00 | 0       | £10.00 |
      | £10.00 | 25      | £7.50  |
      | £0.50  | 90      | £0.05  |

  @receipt
  Scenario: Printing a receipt
    When I add a "green tea" costing £3.00
    And I add another "green tea" costing £3.00
    And I print the receipt
    Then the receipt reads
      """
      2 x green tea
      total 600
      """

  @wip
  Scenario: Paying by card
    When I add a "tea" costing £3.00
    And I pay with "Visa"
    Then the cart has 0 items

  @property
  Scenario Outline: A discount never raises the total
    Given an item that costs <price> pence
    And a discount of <percent>%
    Then the total is at most <price> pence

    Examples:
      | price          | percent    |
      | int(0, 100000) | int(0, 90) |
