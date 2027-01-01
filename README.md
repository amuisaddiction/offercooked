# OfferCooked

**[Try the live demo](https://offercooked.onrender.com)** · [Verification results](docs/VERIFICATION.md) · [Technology stack](docs/TECH_STACK.md)

**Break your offers before customers do.** Test a cashback rule before launch, replay a refund and check whether a policy change protects the margin without withholding earned rewards.

The hosted demo uses manual entry. Anyone with the link can view saved offers and add versions. Use sample data only.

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

Start LM Studio's OpenAI-compatible server with a chat model loaded. The backend selects the first non-embedding ID unless you specify an exact ID returned by [the models endpoint](http://127.0.0.1:1234/v1/models). The default local setup requires no API key.

To reproduce the verified setup, copy `config/.env.example` to `.env` in the repository root if you don't already have one. Set these local values after confirming the model ID.

```dotenv
LM_STUDIO_BASE_URL=http://127.0.0.1:1234/v1
LM_STUDIO_MODEL=qwen/qwen3-4b-2507
LM_STUDIO_TIMEOUT_SECONDS=120
```

Restart FastAPI, reload the studio, enter an offer name and description, select **Interpret with** the listed model and click **Interpret & review**. Check the amounts and policies before confirming. Manual entry remains available if inference fails.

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

React, Vite and Tailwind render the studio. FastAPI and Pydantic validate offers. SQLite stores versions and replays locally, and Turso libSQL stores them on Render. The Python ledger calculates simulated exposure in integer paise. Isolation Forest flags unusual journeys separately.

Each journey covers one order with flat cashback. Reversal assumes full recovery, even when the shopper has spent the cashback. The [runbook](docs/RUNBOOK.md) explains the excluded-item test, AI limitations and scoring. The starter brief describes additional goals beyond this release.

## OpenVerse hosting

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the Free Render Blueprint, Turso libSQL setup and required live persistence checks. Hosted history is shared. Use sample offers only.
