Feature: Cart
  Shoppers collect items before they pay.

  Background:
    Given an empty cart

  @smoke
  Scenario: Adding an item
    When I add a "tea" costing £3.00
    Then the cart has 1 item
    And the total is £3.00

  Scenario: Each scenario starts with its own cart
    When I add a "tea" costing £3.00
    Then the cart has 1 item

  Rule: An item can only be removed if it is there

    Scenario: Removing an item
      Given these items:
        | item   | price |
        | tea    | £3.00 |
        | coffee | £4.50 |
      When I remove the "tea"
      Then the total is £4.50

    Scenario: Removing something else
      When I try to remove the "milk"
      Then I am told "there is no milk in the cart"
