# Verification record

Windows, Python 3.14.6, Node 20.11.0, npm 10.2.4. Exact runtime dependency versions in requirements.txt and package-lock.json.

| Check | Observed |
|---|---|
| python -m pytest -q | 22 passed, 1 warning in 3.70s |
| python evaluate.py | Detected 8/8. False alarms 0/4. Resolved 8/8. |
| npm run build | Vite 6.4.6 built 26 modules in 3.21s, JS 53.11 kB gzip |
| npm test -- --reporter=line | 5 passed (24.2s), Chromium against production preview |
| ruff check backend test_backend.py evaluate.py | All checks passed! |

The FastAPI TestClient issued a Starlette deprecation warning for httpx. The SQLite test uses a temporary database. Browser tests use a separate ignored database. Captured [screenshots](screens) at 1440px.

- Verified ₹999 → ₹699, ₹100 exposed → ₹0 after reversal, history navigation, refresh, review edits, filters, manual decimal validation and unavailable API feedback.
- Demo flow at 360, 768 and 1440 pixels with reduced motion, checking page width and browser errors. Keyboard submission covered, full keyboard-only audit outstanding.
- Real LM Studio NOT VERIFIED. localhost:1234/v1/models refused connection. Adapter tests use mocked success, invalid responses, timeout and offline cases. Browser suite runs offline from AI.
- No Lighthouse, independent fresh clone, cross-browser checks, hosted deployment or security review. No pre-existing frontend lint or typecheck script. Tests measure synthetic examples only.

Initial checks caught duplicate SQLite record IDs on reread, font import and Windows launch paths, and a test racing draft navigation. Fixed and reran. Windows sandbox blocked temp directory access for one rerun. Final checks ran with host access.

## Deployment preparation checks

- python -m pytest -q produced 26 passed, 1 warning in 14.90s. Includes simulated Turso HTTP with SQLite execution, production storage failure, redaction and CORS.
- npm run build succeeded in 5.90s. npm test -- --reporter=line produced 5 passed (47.6s) against Vite preview and the local API.
- Local FastAPI TestClient with APP_ENV=production served the six main SPA routes and both JS/CSS bundles. Missing storage credentials returned 503 for readiness while liveness stayed available.
- Linux x86-64 Python 3.14 wheel resolution passed a pip dry run. Docker was unavailable. The container build, Render resources, real Turso requests, persistence across service restarts and public URL remain unverified. Follow DEPLOYMENT.md before submission.
