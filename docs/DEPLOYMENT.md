# OfferCooked at OpenVerse

**[Verified public demo](https://offercooked.onrender.com)** · Deployed commit [`ea0fc5b`](https://github.com/amuisaddiction/offercooked/commit/ea0fc5b25a71047bfd6f00f7b5afd9132d087e2a)

Render intentionally disables AI inference. The studio uses manual entry and `/api/health` reports `model: null`. The deterministic ledger and anomaly scoring remain available. See the [verification record](VERIFICATION.md) for the public checks and separate local Qwen test.

**Use only synthetic offers.** Anyone with the URL can read every draft and append versions. There is no account isolation, rate limiting or private merchant workspace. Use a dedicated demo database, keep a local backup demo and avoid real customer details.

## Recommended topology

One [Render Free Web Service](https://render.com/docs/free) builds the React app and runs FastAPI in Docker. FastAPI serves dist, client routes and /api on the same HTTPS origin. [Turso Free](https://turso.tech/pricing) hosts a separate persistent libSQL database. This is the explicit hosted storage change. Local development retains Python sqlite3, the existing schema, Vite proxy and optional LM Studio. No local rows are uploaded. The hosted app intentionally uses manual mode because it cannot reach a laptop's localhost.

Render's free filesystem loses SQLite writes on sleep, restart or deploy. Free Render Postgres expires after 30 days. Leave both out. Render can sleep after 15 idle minutes, so open the demo before judging. Turso lists 5 GB free storage at review time. Free quotas and provider policies can change. Check both dashboards and stay on Free. Stop if asked to buy, add a paid resource or enable overages.

An alternative is [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/) for the static UI with the same Render API and Turso store. It keeps the landing page available during API cold starts but adds a second deployment and CORS configuration. The interactive example still needs the API. The single service is simpler for judging.

## 1. Prepare persistent storage

1. Open [Turso](https://app.turso.tech/), sign in and select a **Free** organization. Open **Databases** and choose **Create Database**. Use the name **offercooked-demo**, select **libSQL** if offered and pick a region close to your Render service. Create it without importing a local file.
2. Open that database, copy its database URL, then use the database's **Tokens** or **Create Token** control to generate a read/write database token. Use an expiration that covers judging. Set a reminder to rotate it before expiry. Keep the token in a password manager until entering it directly into Render. Do not use an organization or platform API token. Do not paste the token into chat, GitHub, terminal commands, screenshots or frontend settings.
3. If dashboard labels differ, the equivalent [official CLI](https://docs.turso.tech/quickstart) sequence below is an alternative. On Windows use [WSL installation instructions](https://docs.turso.tech/cli/installation). Run in a private terminal without screen recording. Skip create if the database already exists. The last command prints the secret.

```sh
turso auth login
turso db create offercooked-demo
turso db show offercooked-demo --http-url
turso db tokens create offercooked-demo --expiration 30d
```

Use the default libSQL engine. The adapter accepts https or libsql URLs on *.turso.io and uses [bound statements over HTTPS](https://docs.turso.tech/sdk/http/reference). Schema initialization is automatic. Each append checks the expected version count in the UPDATE itself. A conflicting save returns 409. Storage failures return 503 with no local fallback. Check history before repeating a failed write in case the reply was lost. Back up important runs separately. Free storage isn't a substitute for backups.

## 2. Configure the web service

Ensure the GitHub branch you select contains render.yaml, Dockerfile, backend/site.py and backend/storage.py at the listed paths. Select the repository root, with no starter-folder prefix.

1. Open [Render Dashboard](https://dashboard.render.com/), sign in and use a free workspace. Click **New → Blueprint**. If prompted, authorize GitHub access for **Only select repositories → amuisaddiction/offercooked**. Click **Connect** beside that repository.
2. Name the Blueprint **offercooked-openverse**, select the branch containing this deployment configuration and leave the Blueprint path as **render.yaml**. Review the [Blueprint flow](https://render.com/docs/infrastructure-as-code).
3. Enter the two prompted values below. The file declares them with sync disabled. Store secrets only in the host's environment settings. Review the plan before continuing. There should be exactly one **Free** Docker web service, no disk and no Render database.
4. Click **Deploy Blueprint**. Open the web service and check **Events** and **Logs**. Wait for the build to complete. Copy the actual HTTPS service URL from the dashboard. Do not submit it until the checks below pass.
5. Automatic application deploys are disabled. For subsequent releases use **Manual Deploy → Deploy latest commit**. For secret rotation use the service's **Environment** settings and redeploy. Keep the same database URL across deploys.

| Name | Where | Value |
|---|---|---|
| APP_ENV | Render, set by Blueprint and Dockerfile | production |
| TURSO_DATABASE_URL | Render, prompted | Database URL from step 1, no token or query string |
| TURSO_AUTH_TOKEN | Render, prompted | Database-scoped read/write secret |
| PORT | Render, supplied automatically | Leave unchanged |
| VITE_API_ORIGIN | Optional frontend build only | Unset for single origin |
| CORS_ORIGINS | Optional backend only | Unset for single origin |
| DATABASE_URL | Local only | Defaults to sqlite:///./offercooked.db |
| LM_STUDIO_* | Local only | Leave absent on Render |

For split hosting only, set VITE_API_ORIGIN to the actual Render HTTPS origin without /api on the Pages build. Run npm run build with output directory dist. Set CORS_ORIGINS on Render to the exact Pages HTTPS origin without a path. Separate multiple trusted origins by commas. Rebuild the frontend after changing Vite values. VITE_ values are public. CORS is a browser policy and provides no authentication.

## 3. Build and startup

Render uses the Dockerfile. Leave build and start overrides blank. The Node 22 build stage runs the first two commands. The Python 3.14 runtime stage uses the last two. One worker and capped numerical threads limit memory use on free compute.

```sh
npm ci --no-audit --no-fund
npm run build
pip install --no-cache-dir --only-binary=:all: -r requirements.txt
python -m uvicorn backend.site:app --host 0.0.0.0 --port "${PORT:-8000}" --workers 1
```

To check the image locally with Docker, use the following from the repository root. With no credentials the landing page and example work, readiness returns 503 and saving is blocked. Use the [README](../README.md) for normal local development with SQLite.

```sh
docker build -t offercooked-demo .
docker run --rm -p 127.0.0.1:8000:8000 offercooked-demo
```

## 4. Verify before sharing

In PowerShell enter the actual URL at the prompt.

```powershell
$base = (Read-Host "Render HTTPS URL").TrimEnd('/')
Invoke-RestMethod "$base/api/live"
Invoke-RestMethod "$base/api/ready"
Invoke-RestMethod "$base/api/health"
Invoke-RestMethod "$base/api/example?returned=true&reverse=true"
```

- Liveness must return HTTP 200. Render probes this route without consuming database quota. Readiness must return HTTP 200 with database true. A 503 means check database URL, token, permissions, quotas and service availability. Health should show api and database true and model null. The reversed example should show exposure 0.
- Open the site in a private browser. Load a demo offer, confirm, verify ₹100 leakage on partial return and apply reversal. Confirm the same receipt now shows ₹0. Record the offer ID and reload the lab deep link. Verify both versions in History.
- Restart the service from the Render dashboard or redeploy the same commit. Reopen the same offer in a fresh session and verify both versions. If any step fails, do not submit that URL. A passing liveness check alone does not verify persistence.
- Check the phone layout and browser console. Confirm no requests target localhost and no database credential appears in the browser. Keep the dashboard private. If a token is exposed, revoke it and replace it in Render immediately.
- If a build fails, keep the previous working release and database. Revert the code change or redeploy a known-good commit that supports the same storage. Never switch to ephemeral SQLite as a workaround.
