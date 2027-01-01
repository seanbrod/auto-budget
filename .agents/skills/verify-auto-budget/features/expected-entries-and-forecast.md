# Expected entries and forecast

Manage expected cash flow and match occurrences to actual transactions. The dashboard displays a 12-month estimate.

## Sub-features

- Create, edit with an effective date, and retire recurring or one-time entries.
- Match or unmatch a transaction. Show fulfilled occurrences, pending activity, and unavailable balances.

## How to get to it (user POV)

Use **Expected income and expenses** for the schedule. In **Transactions and spending**, choose an **Expected entry** and **Occurrence date**, then **Match to forecast**. Use **Unmatch** to remove a match. Use **Refresh forecast** in **12-month forecast** to read current results.

## Driving it with pytest

Run `conda run -n auto-budget python .agents/skills/verify-auto-budget/scripts/backend.py tests/test_forecast.py tests/test_forecast_matches.py tests/test_forecast_projection.py`. Check inclusive recurrence, month-end clamping, edit and retirement dates, uniquely matched and suppressed occurrences, and the forecast's balance fallback and warnings. Reconcile an affected occurrence before and after matching and compare all affected month totals.

## Gotchas

The browser fixture has no expected entries or matching transactions. The backend forecast uses cached balances and treats matched pending activity as fulfilled. The tests can verify estimate behavior with known balances. Real institution balance timing requires separate evidence.
