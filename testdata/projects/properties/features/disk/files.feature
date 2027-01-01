Feature: Files

  @property
  Scenario Outline: Reading a file
    When I add <n>
    Then there is a file haemo.toml

    Examples:
      | n         |
      | int(0, 9) |

  @property
  Scenario Outline: A missing file
    When I add <n>
    Then there is a file missing.toml

    Examples:
      | n         |
      | int(0, 9) |
