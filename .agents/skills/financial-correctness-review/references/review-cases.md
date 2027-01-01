# Financial review cases

[PLAN.md](../../../../PLAN.md) holds the agreed product rules. Use this reference to select an independent check for a changed path.

| Path | Questions and representative cases |
| --- | --- |
| `spending.py`, `transactions_api.py`, `budget_api.py`, dashboard displays | Are cents and signs consistent at import, calculation, and render? Check a linked pending/posted pair, an incoming refund in a later month, an excluded transfer or card payment, an uncategorized row, explicit non-USD, and an allowance across the New York year or month boundary. Check missing versus zero allowances and overspending. |
| `rule_matching.py`, `rules_api.py`, `plaid_worker.py` | Does a manual classification survive an automatic rule, historical apply, or sync replay? Check priority and disabled rules, a stale preview, a duplicate sync or pending-to-posted replacement, and a second household's identifiers. |
| `forecast_api.py`, `forecast_matches.py` | Check month-end or leap-year recurrence, an effective-date edit or retirement, a match carried from pending to posted, two competing candidates, and suppression or unavailable matched transactions. Does the code preserve earlier occurrences and enforce one household's ownership of both sides? |
| `forecast_projection.py`, forecast and account displays | Verify available cash with current fallback, current card debt, missing balance versus zero, and month spans starting today. For fulfilled pending activity, check estimate warnings and avoid assuming cached balances include a particular transaction. Verify totals are withheld if required data is missing. |
| Protected routes and writes | Verify membership and resource ownership independently using foreign IDs and an unauthorized or nonmember request. Check sensitive response cache headers and that a failed or repeated action leaves the other household's state intact. |

## Hand-calculated examples

- **Spending across a year boundary.** A December allowance is 5000 cents. A 2500-cent pending card purchase is replaced by its December posted record. A 750-cent refund arrives in January. A card payment is excluded. December has 2500 spent and 2500 remaining. January has −750 spent in that category and zero planned. The starting December allowance does not carry into January.
- **Forecast with one matched expense.** Checking available is 10000 cents, savings current is 4000 cents with no available value, and card current is 3000 cents. The starting estimate is 11000 cents. Add 2000 cents of unmatched income and subtract a 500-cent unmatched expense for 12500 cents at month end. An additional scheduled expense matched to a visible pending transaction is fulfilled and does not subtract again. A missing required balance withholds estimates instead of silently using zero.

Extend the affected example with the smallest counterexample. Derive expected cents from the inputs and approved rules before invoking the implementation.
