---
name: verify-auto-budget
description: Verify the Auto Budget dashboard and FastAPI behavior with local backend tests and an isolated synthetic browser journey. Use for verification or regression checks on this repository.
---

Run from the repository root. Use the [feature map](features/README.md) to select checks and report what they cover. Use synthetic fixtures and mocked AWS, Plaid, and browser API responses. Follow [AGENTS.md](../../../AGENTS.md) for authorization before any live Sandbox work.

## Backend

Install the backend dev dependencies from the project README. Run the existing FastAPI TestClient, Moto, and pure calculation tests with the network guard:

```sh
conda run -n auto-budget python .agents/skills/verify-auto-budget/scripts/backend.py
```

Append pytest paths relative to `backend/` to focus the run. The helper replaces inherited AWS/Plaid configuration with synthetic AWS values and blocks Python socket connections and lookups. For lint, run `conda run -n auto-budget ruff check backend` from the root. Use the normal frontend build check from the README for changes outside the mapped browser journey.

## Browser

**Setup.** Use Node.js 22 or later. Install frontend dependencies and the separately pinned browser helper once:

```sh
npm --prefix frontend ci
npm --prefix .agents/skills/verify-auto-budget/scripts ci --ignore-scripts --no-audit --no-fund
```

Use an installed Chromium-compatible browser or provision Playwright's Chromium once. The provisioning command downloads the browser and may require OS libraries on Linux.

```sh
npm --prefix .agents/skills/verify-auto-budget/scripts exec --offline -- playwright-core install chromium
```

**Launch and doctor.** Run the following from the repository root. The helper builds the current frontend in a temporary directory with synthetic Vite values and serves it on a run-owned loopback port. It checks that the built dashboard is served and that mocked household sign-in reaches **Household connected** before driving the feature. For an installed browser, prefix the command with `AUTO_BUDGET_CHROMIUM=/absolute/path/to/chromium` using its executable path.

```sh
node .agents/skills/verify-auto-budget/scripts/verify_browser.mjs
```

**Drive and evidence.** The runner exercises [categories and monthly allowances](features/monthly-allowances.md) using labels and buttons. It fulfills the Google Fonts stylesheet with empty CSS for an offline render, aborts unexpected page requests and WebSockets, blocks service workers, and uses a temporary browser profile. Read `result.json` in the printed `auto-budget-evidence-*` directory outside the repo. On success it records observed actions, mocked API calls, and the saved and reloaded dashboard state. The screenshots and ARIA snapshot contain synthetic data. Check the exit status and the result file. Keep browser results distinct from FastAPI persistence, Cognito/API Gateway authentication, and real Plaid behavior.

**Cleanup.** The helper closes the browser and its own server and removes the temporary build on exit. Evidence stays outside the repository. If the sandbox blocks a loopback bind or browser launch, report the blocker and use the backend checks while arranging a local-only browser run with the required permissions.

When a change affects a mapped user path, update the recipe and fixture in the same change as needed.
