# Transactions and spending

Select a month, manually classify a transaction, and compare planned, spent, and remaining amounts with the underlying transactions.

## Sub-features

- List transactions by month and set a manual category, transfer, card payment, income, or exclusion.
- Reconcile eligible outflows, refunds, and pending-to-posted replacements.

## How to get to it (user POV)

In **Transactions and spending**, select **Month**, find the transaction by merchant or name, set **Type** and **Category** where required, then select the row's **Save**. **Refresh transactions and categories** reads the current results again.

## Driving it with pytest

Run `conda run -n auto-budget python .agents/skills/verify-auto-budget/scripts/backend.py tests/test_transactions_api.py tests/test_spending.py`. The route tests cover authorization, no-store headers, and rejection of foreign transaction IDs. Calculation cases cover refunds in their received month, pending-to-posted replacement, inherited manual choices, wrong directions, and non-USD exclusions. To reconcile a changed route, compare `GET /v1/dashboard?month=YYYY-MM` with the synthetic classified rows and that month's allowances.

## Gotchas

The browser fixture has no transactions. A browser classification journey needs a stateful fixture with a synthetic row and a matching refetch. Transaction pagination and broader reconciliation remain Phase 4 work.
