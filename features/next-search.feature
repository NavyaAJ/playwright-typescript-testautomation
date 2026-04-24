Feature: Next UK launch and search
  As a shopper
  I want to open Next UK and search for products
  So that I can find items to buy

  Scenario: Application launches
    Given I launch the Next UK application
    Then I should see the Next UK homepage

  Scenario: Search for a product
    Given I launch the Next UK application
    When I search for "dress"
    Then I should see search results or suggestions for "dress"
