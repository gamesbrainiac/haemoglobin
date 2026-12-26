Feature: Properties

  @property
  Scenario Outline: Adding never makes the total smaller
    When I add <first>
    And I add <second>
    Then the total is at least <first>
    And the total is at least <second>

    Examples:
      | first        | second     |
      | int(0, 1000) | int(5, 10) |

  @property
  Scenario Outline: A balance stays in its range
    When the balance changes by <change>
    Then the balance is from -5 to 5

    Examples:
      | change     |
      | int(-5, 5) |
      | one_of(-3, 0, 4) |

  @property
  Scenario Outline: Names of any kind
    When I add a <size> one called "<name>"
    Then its name has at most 10 characters

    Examples:
      | size                 | name     |
      | one_of(small, large) | text(10) |
      | one_of(small)        | one_of(é, "$5 a, b") |

  @property
  Scenario Outline: The total has a limit
    When I add <price>
    Then the total is at most 40

    Examples:
      | price        |
      | int(0, 1000) |

  @property
  Scenario Outline: "It's" $5 \ {n}
    When I add a <size> one called <name>
    Then its name has at most 2 characters

    Examples:
      | size                 | name     |
      | one_of(large, small) | text(10) |

  @property
  Scenario Outline: A trap
    When I add <n>
    Then the total divides 5

    Examples:
      | n          |
      | int(3, 10) |

  @property @skip
  Scenario Outline: Skipped
    When I add <n>

    Examples:
      | n          |
      | int(3, 10) |

  Scenario: Not a property
    When I add 5
    Then the total is at most 40
