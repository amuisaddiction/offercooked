# Verification record

Verified release [`ea0fc5b`](https://github.com/amuisaddiction/offercooked/commit/ea0fc5b25a71047bfd6f00f7b5afd9132d087e2a). The local checks ran on Windows with Python 3.14.6, Node 20.11.0 and npm 10.2.4. Dependency versions are in requirements.txt and package-lock.json.

## Automated checks

| Check | Observed |
|---|---|
| `python -m pytest -q` | 27 passed, 0 failed, 1 warning |
| `python evaluate.py` | [Synthetic benchmark](EVALUATION.md) detected 8/8 planted cases, recorded 0/4 false alarms and resolved 8/8 cases. |
| `npm run build` | Vite 6.4.6 built 26 modules successfully |
| `npm test -- --reporter=line` | 5 Playwright tests passed, 0 failed in Chromium against the production preview |
| `ruff check backend test_backend.py test_deployment.py evaluate.py` | All checks passed |

The FastAPI TestClient issued a Starlette deprecation warning for httpx. The SQLite test uses a temporary database. Browser tests use a separate ignored database. Captured [screenshots](screens) at 1440px.

- Verified ₹999 → ₹699, ₹100 exposed → ₹0 after reversal, history navigation, refresh, review edits, filters, manual decimal validation and unavailable API feedback.
- Demo flow at 360, 768 and 1440 pixels with reduced motion, checking page width and browser errors. Keyboard submission covered, full keyboard-only audit outstanding.
- Adapter tests mock success, invalid responses, timeout and offline cases. The regression test checks that four AI suggestions leave the 26 journeys and ₹1,300 total unchanged. The five Playwright tests use manual mode.
- Deployment tests cover simulated Turso HTTP, storage failures, error redaction and CORS. Local production-mode checks served six app routes and both JS/CSS bundles. Missing storage credentials returned 503 for readiness while liveness stayed available.

Initial checks caught duplicate SQLite record IDs on reread, font import and Windows launch paths, and a test racing draft navigation. Fixed and reran. Windows sandbox blocked temp directory access for one rerun. Final checks ran with host access.

## Real local Qwen inference

A separate browser test used LM Studio at `http://127.0.0.1:1234/v1` with this offer.

> Spend ₹999 or more on any product and receive ₹100 cashback immediately. Customers retain cashback after partial returns, full returns and cancellations.

The first attempt returned rupees in paise fields and omitted the return policy. After the prompt clarified both points, the verified run returned `source: "llm"`, `model: "qwen/qwen3-4b-2507"` and `latency_ms: 23386`. The draft contained a minimum of 99,900 paise, a reward of 10,000 paise, an empty excluded-item label and `keep` for both the shared return policy and cancellation.

The browser confirmed the unedited draft. The ledger produced 26 unique journeys and ₹1,300 total simulated exposure. Reversal replayed identical actions with seed 26 and reduced exposure to ₹0. The recovery disclaimer was visible. This verifies one offer. Other wording still requires merchant review.

## Render audit · 1 January 2027

Render reported a successful deployment of `ea0fc5b` through GitHub. The [public demo](https://offercooked.onrender.com) used manual entry with AI intentionally disabled. Health, readiness and liveness returned HTTP 200. Health reported `api: true`, `database: true` and `model: null`.

The public example showed ₹100 exposure after a ₹300 return and ₹0 with reversal. The read-only audit retrieved both versions of a synthetic offer saved before redeployment. Their 26 action sequences matched, with 13 leaking journeys before reversal and zero after. The browser replayed the saved receipt and displayed the full-recovery assumption. No console errors or failed requests appeared across 47 browser responses.

The audit did not create a new hosted offer or trigger a fresh retest. Persistence across redeployment was observed. A separate forced restart, cross-browser coverage, Lighthouse scores and a security review remain unverified. See [deployment checks](DEPLOYMENT.md#4-verify-before-sharing).
