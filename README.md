# OfferCooked

**Break your offers before customers do.** Test a cashback rule before launch, replay a refund and check whether a policy change protects the margin without withholding earned rewards.

![OfferCooked landing page](docs/screens/landing.png)

## Local setup

From the repository root in Windows PowerShell with Python 3.14 and Node 20.11 or compatible versions, run

```powershell
py -3.14 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci
npx.cmd playwright install chromium
.venv\Scripts\python.exe -m uvicorn backend.main:app
```

In a second terminal run `npm.cmd run dev` and open [the studio](http://localhost:5173). FastAPI serves [OpenAPI docs](http://127.0.0.1:8000/docs). Vite proxies /api to port 8000. SQLite creates offercooked.db on first use. On Unix use python3.14 and .venv/bin/python, and omit .cmd.

## Two-minute demo

1. Click **New offer** and **Load demo offer**. Review the two policies and confirm.
2. In **Attack lab**, restart the partial return. The ₹699 shirt and ₹300 cap meet the ₹999 threshold. Returning the cap leaves ₹699 and ₹100 of unearned credit.
3. Choose **Fix & retest** and confirm reversal. Compare the same receipt with ₹0 remaining exposure. Try delayed credit and inspect the honest customer check.
4. Reopen either version from **History**.

## Optional local AI

Copy config/.env.example to .env in the root. Start the LM Studio OpenAI-compatible server with a chat model loaded. The API queries http://localhost:1234/v1/models and selects the first non-embedding ID unless LM_STUDIO_MODEL selects an exact returned ID. Configure LM_STUDIO_BASE_URL and LM_STUDIO_TIMEOUT_SECONDS if needed. Reload the studio, opt into interpretation and check the draft. Keep manual mode for offline demos. No key is required by the default local setup. Keep private data out of test descriptions.

## Checks

Stop both servers to free ports 8000 and 4173 for Playwright. Run from the project root.

```powershell
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe evaluate.py
npm.cmd run build
npm.cmd test
```

Playwright serves the production preview with an isolated database and unavailable model endpoint. For interactive production preview, run the API alongside `npm.cmd run preview`. See [screens](docs/screens), [verification](docs/VERIFICATION.md) and [benchmark](docs/EVALUATION.md).

## Architecture and limits

React, Vite and Tailwind render the studio. FastAPI and Pydantic validate offers. The Python ledger calculates exposure in integer paise, SQLite persists rule versions and replays, and scikit-learn scores Pandas journey features separately. This local single-user prototype supports flat cashback on a single order. The [runbook](docs/RUNBOOK.md) explains endpoints, recovery assumptions, AI limitations and scoring. The starter brief describes additional goals beyond this release.

## OpenVerse hosting

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the Free Render Blueprint, Turso libSQL setup and required live persistence checks. Hosted history is shared. Use sample offers only.
