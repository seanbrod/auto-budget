# Categories and monthly allowances

Create a category and set its allowance for one calendar month. Categories are shared across months within the household. Allowances belong to a single month.

## Sub-features

- Create a category and save allowance amounts in cents.
- Reload the saved month and confirm the next month starts blank.

## How to get to it (user POV)

On the signed-in dashboard, find **Monthly allowances** in the **Monthly budget** region. Use **New category**, **Add category**, the category's dollar input, and **Save allowances**. The region's **Month** input selects the budget month.

## Driving it with Playwright and pytest

Run `node .agents/skills/verify-auto-budget/scripts/verify_browser.mjs` after the [browser setup](../SKILL.md). The fixture starts in December 2026. The driver adds **Verification groceries**, enters `50.05`, and saves. It expects the mock to receive 5005 integer cents. It reloads to read the amount from the mocked API and switches to January 2027 to check that the input is blank. The evidence directory contains the observed actions and requests, screenshots, and a reloaded ARIA snapshot.

Run `conda run -n auto-budget python .agents/skills/verify-auto-budget/scripts/backend.py tests/test_budget_api.py` for backend authorization, month and cents validation, and household category ownership.

## Gotchas

Scope **Month** to **Monthly budget** because the transactions section has its own selector. Reload proves a second read from the mock. The FastAPI checks cover the real route with simulated storage. The rename route exists on the backend. Category rename and deletion have no dashboard controls yet.
