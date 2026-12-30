# Architecture

```text
Browser (React + Vite + Tailwind)
          |
          v
       FastAPI
          |
          +------ Offer/rule schemas (Pydantic)
          |
          +------ AI adapter ---- LM Studio local OpenAI-compatible API
          |           |
          |           +-- structured extraction / ambiguity / scenario proposals
          |
          +------ Scenario validator + deterministic scenario generator
          |
          +------ Deterministic ledger / fix engine (integer paise)
          |
          +------ Isolation Forest (unusual-journey flag only)
          |
          +------ SQLite persistence
```

## Trust boundaries
- User-entered offer text is untrusted data, never system instructions.
- LLM output is untrusted until schema-validated and checked against current state.
- Merchant confirmation is required before simulation.
- Only the deterministic ledger determines entitlement, refund, clawback and simulated exposure.
- ML anomaly output cannot override a ledger verdict.
- Every AI result should carry source (`llm`, `rules` or `manual`), model and latency metadata.

## Deployment note
LM Studio running on a local machine is not reachable by a public hosted frontend/backend by default. Local demo mode can use LM Studio. Hosted mode must show AI unavailable and provide an explicitly labelled rule-based/manual path unless a real inference service is configured.

## Hosted demo configuration

The production Docker image serves Vite output from backend.site alongside the API. APP_ENV=production or RENDER=true selects remote Turso libSQL over HTTPS and disables local inference. Missing credentials fail closed. Local development keeps SQLite. Both adapters use a conditional update on the current version count to prevent lost updates. See [deployment steps](DEPLOYMENT.md).
