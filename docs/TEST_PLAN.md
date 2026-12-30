# Test Plan

## Deterministic ledger
- Golden cashback case: ₹999 qualifying spend, ₹300 partial return, ₹100 cashback retained when no longer entitled => ₹100 simulated exposure.
- Fixed policy with correct proportional reversal/clawback => expected exposure ₹0 for the same scenario.
- Boundary values: ₹998, ₹999 and ₹1,000.
- Full cancellation, partial return, split order, cashback spending before return, stacking, repeated redemption, referral then cancellation and self-referral.
- Paise rounding and integer arithmetic.
- Invalid actions and invalid state transitions are rejected.

## AI adapter
- LM Studio success with valid structured output.
- Malformed JSON.
- Schema-invalid output.
- Timeout.
- LM Studio offline.
- Repair retry behaviour.
- Prompt injection in user-supplied offer text.
- Correct source/model/latency metadata.

## ML
- Too-small sample set returns “not enough data”.
- Fixed random seed produces reproducible results.
- Identical journeys and edge cases are handled safely.
- UI labels anomaly output “Unusual journey”, never “fraud”.
- ML cannot change ledger verdict.

## Frontend / Playwright
- Complete demo journey.
- Edit AI-interpreted rules and confirm.
- Offline LLM state.
- API unavailable state.
- Refresh and deep-link routes.
- Keyboard-only navigation and visible focus.
- Reduced-motion preference.
- Viewports: 360px, 768px and 1440px.
- No horizontal overflow, console errors or broken links.

## Evaluation
Benchmark at least 8 offers with planted loopholes and 4 sound offers under explicitly stated assumptions. Report actual detection, false alarms and fix outcomes, including failures. Never invent scores.
