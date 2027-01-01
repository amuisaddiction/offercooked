# Technology Stack

The [verified release](VERIFICATION.md) uses the following components. Dependency versions are recorded in [requirements.txt](../requirements.txt) and [package-lock.json](../package-lock.json).

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React + Vite | Single-page application and routing |
| Styling | Tailwind CSS | Responsive design tokens and components |
| Backend | Python + FastAPI | API, validation and orchestration |
| Optional local AI | LM Studio + `qwen/qwen3-4b-2507` | Draft rules from offer text, flag missing terms and suggest improvements for merchant review |
| Simulation | Python | Generate seeded journeys, replay actions and calculate entitlement, recovery and exposure in integer paise |
| Data processing | pandas | Build per-journey features such as return count and refund fraction |
| Anomaly scoring | scikit-learn Isolation Forest | Flag unusual simulated journeys for review. These flags establish neither fraud nor financial loss. |
| Storage | SQLite locally, Turso libSQL on Render | Persist offers, confirmed rule versions, action sequences and results |
| Validation | Pydantic | Typed, versioned schemas and API validation |
| Backend tests | Pytest | Ledger, API, AI fallback and ML tests |
| Browser tests | Playwright | Chromium workflows, responsive layouts, keyboard submission and reduced-motion checks |
| Version control | Git + GitHub | Source history and submission repository |

## How a run works

1. The local backend discovers models through LM Studio's OpenAI-compatible `/v1/models` endpoint. Pydantic validates the model's draft. Render intentionally disables inference and uses manual entry.
2. The merchant confirms the rules. Python generates the test cases independently of any AI suggestions. A fix replays the same actions under a new rule version.
3. The ledger calculates exposure as `max(0, granted − recovered − entitled)`. Isolation Forest scores the resulting journeys separately and cannot change that amount.

The [local setup](../README.md#local-setup) uses npm and Python. The [hosted demo](DEPLOYMENT.md) uses free service tiers and requires no paid AI API.
