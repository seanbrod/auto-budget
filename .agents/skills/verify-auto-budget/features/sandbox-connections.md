# Sandbox connections

Connect test accounts, refresh account details, and disconnect the Sandbox Item.

## Sub-features

- Exchange, queue, sync, and read connected accounts.
- Recover from sync or disconnect interruptions.

## How to get to it (user POV)

In **Sandbox connections**, use **Connect test account**, **Refresh accounts**, and **Disconnect** or **Retry disconnect** when a test connection is listed.

## Driving it with pytest

Run `conda run -n auto-budget python .agents/skills/verify-auto-budget/scripts/backend.py tests/test_plaid_api.py tests/test_plaid_integration.py tests/test_plaid_worker.py`. The simulated integration checks an exchange through queue and worker sync, visible accounts, and cleanup after disconnect. It also exercises retry, journal replay, webhook queueing, and recovery. Use the route tests to check rejection of unauthorized or foreign Item requests.

## Gotchas

**Connect test account** loads the Plaid Link SDK in normal use. The isolated browser runner blocks that request and starts with no Items. The simulated worker tests leave deployed IAM, hosted Link, and real Sandbox scheduling unverified.
