# Codex — Start Here

You are working on OfferCooked for OpenVerse '26 Round 3.

## First task: audit only
Read:
- `docs/CLAUDE_BUILD_BRIEF.md`
- `docs/PRODUCT_SPEC.md`
- `docs/TECH_STACK.md`
- `docs/ARCHITECTURE.md`
- `docs/API_CONTRACT.md`
- `docs/TEST_PLAN.md`
- `docs/DEMO_SCRIPT.md`
- `docs/SUBMISSION_CHECKLIST.md`
- the entire existing repository, including git status/history, frontend, backend, tests, environment files and README.

Do not modify application code during the audit. Run existing checks where possible. Create:
- `docs/AUDIT.md` — feature-by-feature WORKING / PARTIAL / MOCKED / MISSING, with file evidence and test evidence.
- `docs/PLAN.md` — keep/refactor/add/remove plan with reasons.
- `docs/BASELINE.md` — exact commands run and actual pass/fail output.

Then report the audit and proposed phases. Continue without waiting for approval unless a change risks destroying data or breaking working behaviour. Never invent a repository fact.

## Implementation priorities
1. Cashback + partial return end-to-end.
2. Confirmed rule version and deterministic paise-based ledger.
3. Scenario generation, validation and replay.
4. AI interpretation through LM Studio with honest offline/manual fallback.
5. Fix application and identical-seed retest.
6. Beautiful responsive UI and landing page.
7. Additional offer types, anomaly detection and benchmark.
8. Accessibility, performance, documentation and deployment verification.

Follow the full requirements in `docs/CLAUDE_BUILD_BRIEF.md`. Preserve the existing stack, package manager, working code and API contracts. Do not overwrite the project with this starter pack.
