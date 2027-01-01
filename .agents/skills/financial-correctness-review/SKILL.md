---
name: financial-correctness-review
description: Review Auto Budget changes that affect household isolation, spending, monthly allowances, transaction rules, balances, expected entries, or forecast calculations. Check financial behavior with synthetic transactions and independently calculated expectations.
---

Review the requested diff or files. When the base is unspecified, include staged and unstaged changes or identify the local comparison base used for a branch review. Keep the review read-only unless the user asks for fixes.

1. Read the relevant [financial definitions and Phase 4 decisions](../../../PLAN.md#phase-4-dashboard-mvp--in-progress). Follow the changed path from imported amount or user input through ownership checks, calculation, and the affected API or dashboard output. Use the [review cases](references/review-cases.md) to choose cases that can expose a defect.
2. Calculate the expected value independently in integer cents with explicit dates, currencies, and classifications. Exercise the affected production function or FastAPI route with synthetic input. For an authorization or persistence change, use two synthetic households and verify both the rejected action and the state afterward. For a UI change, compare what the dashboard displays with the expected API result.
3. Run relevant existing tests with the local [backend verifier](../verify-auto-budget/SKILL.md). A passing fixture is evidence for the scenario it exercises. Report any missing fixture, browser path, or dependent layer as unverified. Keep AWS, Cognito, Plaid, and real financial data out of the default review.
4. Lead with actionable findings and file lines. For each finding, describe the affected household or money result, the synthetic reproduction, expected and observed behavior, and the regression check that would catch it. If there are no findings, give the scenarios you verified and the remaining gaps. Distinguish a code defect from an open financial policy choice.
