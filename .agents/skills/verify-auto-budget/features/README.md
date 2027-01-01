# Auto Budget verification map

All features are sections of the dashboard at `/` after sign-in. Start with synthetic data. Use the [skill instructions](../SKILL.md) for setup and evidence, and run focused backend commands from the repository root.

| Feature | Available local proof |
| --- | --- |
| [Categories and monthly allowances](monthly-allowances.md) | Browser journey with mocked API and focused FastAPI tests |
| [Transactions and spending](transactions-and-spending.md) | FastAPI routes and calculation tests |
| [Transaction rules](transaction-rules.md) | FastAPI routes and matching/replay tests |
| [Expected entries and forecast](expected-entries-and-forecast.md) | FastAPI routes, matching, recurrence, and projection tests |
| [Sandbox connections](sandbox-connections.md) | Simulated Plaid, AWS, and worker integration |
