# OfferCooked — Codex Starter Pack

**OpenVerse '26 · Round 3 · Prepared 30 December 2026**

This pack organizes the product brief and engineering requirements for Codex. It is **not** a replacement for your existing repository and it does not claim that any feature is already implemented.

## Start here
1. Open your existing OfferCooked repository in Codex.
2. Add this pack's `docs/` and `config/` contents to the repository (do not overwrite existing files without reviewing them).
3. Ask Codex to execute `docs/CODEX_START_HERE.md`.
4. Codex must audit the real repository first and write `docs/AUDIT.md` before making code changes.
5. Keep existing working functionality, API contracts, database data and tests.

## Important
- The detailed prompt supplied by Claude is preserved in `docs/CLAUDE_BUILD_BRIEF.md`.
- The project structure in `project_structure/` is a proposed map only. It contains no implementation code. Codex must adapt it to the audited repository and must not blindly create duplicate folders.
- Keep the AI model local through LM Studio. A hosted deployment cannot access your laptop's LM Studio instance; the deployed app must clearly show AI offline unless a real hosted inference endpoint is deliberately configured.
- Only list technologies and features in the final report that were actually used and verified.
