# API Contract — Proposed Target

Codex must first inspect existing routes. Adapt these concepts to existing contracts; do not create duplicate endpoints or break clients.

| Capability | Expected operation |
|---|---|
| Health | API, database and LLM health reported separately |
| Offers | Create and read offers |
| Interpret | Parse natural-language offer into candidate schema |
| Confirm | Merchant confirms a rule version |
| Scenarios | Generate bounded and validated scenarios |
| Simulate | Run scenarios against a confirmed rule version |
| Results | Retrieve run summary and step ledger |
| Fixes | List structured fixes and trade-offs |
| Apply fix | Create a new rule version |
| Retest | Replay identical scenarios with the same seed |

## Scenario actions
`add_item`, `place_order`, `receive_benefit`, `spend_benefit`, `return_item`, `cancel_order`, `refund`, `refer`, `apply_coupon`.

## Response and safety requirements
- Validate requests and responses with Pydantic.
- Use a consistent error shape.
- Use parameterized SQL.
- Configure CORS from environment variables.
- Reject invalid state transitions and invalid scenario actions.
- Do not simulate until merchant confirmation exists.
- Preserve existing API routes and their contracts where already implemented.
