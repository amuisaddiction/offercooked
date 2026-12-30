# Product Specification — OfferCooked

## Product promise
**Break your offers before customers do.**

OfferCooked helps merchants stress-test promotional offer rules by simulating customer journeys, exposing rule loopholes, calculating simulated financial exposure, suggesting policy fixes and replaying the same journeys to verify changes.

## Primary example
Offer: spend ₹999 and receive ₹100 cashback.
Cart: ₹699 item + ₹300 item.
Customer receives ₹100 cashback, returns the ₹300 item and keeps the cashback.
If the confirmed policy says the remaining spend no longer qualifies, the ledger calculates ₹100 simulated exposure.

## Main user journey
1. Create an offer from plain English or structured fields.
2. AI extracts candidate rules and identifies unknown or ambiguous terms.
3. Merchant reviews and confirms an explicit rule version.
4. Generate bounded scenarios and validate proposed AI scenarios.
5. Simulate journeys using deterministic Python ledger functions.
6. Review leaking journeys, unusual journeys and step-by-step receipts.
7. Apply a structured fix as a new rule version.
8. Replay the identical scenarios with the same seed and compare outcomes.
9. Check honest-customer journeys for harmful side effects.

## Core principles
- Unknown policy details remain unknown; ask instead of guessing.
- Simulation only runs against merchant-confirmed rules.
- AI explains and proposes; deterministic code validates and calculates money.
- Isolation Forest flags unusual patterns, not fraud and not financial loss.
- “No leak found” means no leak was found in tested journeys, not that the offer is guaranteed safe.
- Demo data must be labelled.
- Every result must distinguish model output, rule-based fallback and manual input.

## MVP scope
Complete cashback + returns first. Hide unfinished functionality rather than exposing dead controls. Add coupon, referral, cancellation and stacking only after the core flow is reliable.
