# Transaction rules

Rules can classify transactions, match expected occurrences, or do both.

## Sub-features

- Create, edit, and remove rules with priority and direction.
- Preview and explicitly apply historical classification to eligible transactions.

## How to get to it (user POV)

Open **Transaction rules** to manage rules and use **Preview existing** and **Apply to these existing transactions** for past transactions. A manually matched row in **Transactions and spending** also offers **Create a rule for future transactions**.

## Driving it with pytest

Run `conda run -n auto-budget python .agents/skills/verify-auto-budget/scripts/backend.py tests/test_rules.py tests/test_forecast_matches.py`. Use the simulated routes and rule examples to check winning priority, manual precedence, household ownership, historical apply batches, and automatic match ambiguity. For a historical-apply change, verify classification from a separate read after applying and confirm that a manually classified row retains its choice.

## Gotchas

The browser fixture returns an empty rule list. Browser rule creation and historical apply need synthetic candidates and stateful handlers. RE2 accepts a limited regex syntax. Forecast-only rules have a different effect from classifying rules.
