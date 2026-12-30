# Technology Stack

This is the **documented target stack** from the project brief. Codex must inspect the repository and record actual versions and usage in `docs/AUDIT.md`. Do not claim an item is implemented merely because it appears here.

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React + Vite | Single-page application and routing |
| Styling | Tailwind CSS | Responsive design tokens and components |
| Backend | Python + FastAPI | API, validation and orchestration |
| Local LLM | LM Studio + Qwen3.5 4B (configured model ID) | Interpret offer text, flag ambiguity, propose scenarios and explain results |
| ML | scikit-learn Isolation Forest | Flag unusual simulated journeys; never determine leakage |
| Data processing | Pandas | Evaluation and structured analysis where useful |
| Database | SQLite | Offers, confirmed rule versions, runs and results |
| Validation | Pydantic | Typed, versioned schemas and API validation |
| Backend tests | Pytest | Ledger, API, AI fallback and ML tests |
| Browser tests | Playwright | End-to-end flows, responsive and accessibility checks |
| Version control | Git + GitHub | Source history and submission repository |

## Engineering constraints
- No paid APIs or paid services.
- Use the existing language (JavaScript or TypeScript) and package manager.
- LM Studio OpenAI-compatible base URL defaults to `http://localhost:1234/v1`; model ID must be discovered from `/models` or configured, never guessed.
- Store money as integer paise; avoid floating-point currency calculations.
- AI must never compute or decide financial amounts.
- A deployed website cannot access a developer's local LM Studio server. Show a truthful offline state in hosted deployments unless a real remote inference service is configured.
- Record exact installed versions from lockfiles and environment in the final report.
