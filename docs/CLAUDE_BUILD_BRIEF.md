OfferCooked: Codex Implementation Prompt
Prepared for Anu · OpenVerse ‘26 Round 3 · 30 December 2026
Before you paste
Repository status: not inspected. I did not have your code, and a few guesses at a public repo under your GitHub username found nothing. The analysis below comes from your brief and earlier project notes. Phase 0 of the prompt makes Codex audit the real code before changing it.
A. Current project analysis
Area	Documented	Verified in code
Frontend	React, Vite, Tailwind	No
Backend	FastAPI, SQLite	No
AI	Qwen3.5 4B through LM Studio	No
Simulation	Deterministic Python engine	No
Anomaly detection	Isolation Forest, Pandas	No
Tests	Pytest, Playwright	No
Your earlier problem statement also commits to a demo store with cashback, coupon, referral, cancellation and return rules, an approval screen, simulated customers, replay, before/after comparison, and tests on planted loopholes. The prompt includes all of these, so check that they still match what your team submitted.
I. Risks
• Local model, hosted site. A deployed website cannot reach LM Studio on your laptop. Demo locally; a hosted copy must show the AI as offline.
• Small model. A 4B model can misread rules or return broken JSON. Schema validation and human approval are essential.
• Isolation Forest is not a loophole detector. It flags unusual journeys, not losses. Only the Python ledger decides leakage.
• Overclaiming. A clean run means no leak was found in the tested journeys, not that the offer is safe.
• Scope. Five rule types plus rich motion is a lot. Finish cashback and returns end to end first.
• Design versus speed. Parallax and floating objects can stutter on weak laptops and in screen recordings.
The Codex prompt
Copy the whole block. It covers B (design system, section 4), C (pages, section 5), D (motion, section 6), E (structure, section 7), F (preservation, section 1) and H (testing, section 9). Save it in the repo as docs/BUILD_BRIEF.md too, so Codex can reread it.
ROLE
You are a senior full-stack engineer, product designer and UX architect. Build "OfferCooked - Break Your Offers Before Customers Do" to hackathon-finalist quality (OpenVerse '26 Round 3) inside the EXISTING repository. Credibility first, beauty second, and both matter.

0. PRODUCT
Merchants write promotional offer rules. OfferCooked finds customer action sequences that make the business lose money, replays them step by step, suggests fixes, and retests.
Example: spend Rs 999, get Rs 100 cashback. Cart = Rs 699 item + Rs 300 item. Customer receives cashback, returns the Rs 300 item, gets Rs 300 refunded and keeps Rs 100 cashback. Net spend Rs 699 no longer qualifies, so leakage = Rs 100.
Pipeline: enter rules -> AI interprets and flags ambiguity -> merchant confirms/edits -> attack scenarios -> deterministic Python simulation -> Isolation Forest flags unusual journeys -> suggested fixes -> retest.

1. AUDIT FIRST (Phase 0, no code changes)
- Read every relevant file: folders, frontend, routes, AI integration, DB models, ML code, tests, dependencies, env files, README, git status and log.
- Run the existing app and tests. Record what passes and fails BEFORE you change anything.
- Write docs/AUDIT.md: a table of each feature as WORKING / PARTIAL / MOCKED / MISSING, with file evidence and how you checked.
- Write docs/PLAN.md: what you keep, refactor, add and delete, with reasons.
- Work on a new git branch. Commit after each phase.
PRESERVE: every working endpoint and its contract, DB data and schema (migrate additively), working AI/ML code, passing tests, run scripts, env variable names, and the stack. Do not rewrite working code to match the folder layout below. Never delete or weaken a test to make it pass.
Stop and ask me only if a change would destroy data or working behaviour. Otherwise continue.

2. HARD RULES
- Stack: React + Vite, Tailwind, FastAPI, SQLite, LM Studio (Qwen3.5 4B), scikit-learn, Pandas, Pytest, Playwright. Keep the existing language (JS or TS) and package manager.
- No paid APIs or services. No new heavy libraries. Ask yourself whether CSS or a small hook can do it.
- The LLM interprets, flags ambiguity, proposes scenarios and explains. It NEVER computes or decides money.
- Python does all money maths, validation and verification, using integer paise.
- Never fake a successful AI or ML result. Never hardcode results in the frontend where a backend should produce them.
- Demo data is labelled "Demo data" wherever it appears.

3. BACKEND AND ENGINE
3.1 Offer schema (Pydantic, versioned): type (cashback, coupon, referral); min_spend; benefit value (flat or percent with cap); evaluation point (order, delivery, after return window); return, cancellation and partial-refund policy; clawback policy; stacking; per-customer limit; referral qualification; expiry. Unknown values stay null and become questions. Never guess silently.
3.2 LM Studio client: OpenAI-compatible local API, base URL and model ID from env (default http://localhost:1234/v1; read /models, do not guess the ID). Request JSON-schema output, verify support against the installed version, validate with Pydantic, strip any reasoning text, one repair retry, timeout. Treat offer text as untrusted data, never as instructions.
3.3 Response metadata on every AI result: source = "llm" | "rules" | "manual", model, latency. If LM Studio is down, say so and offer the manual rule form plus built-in rule-based scenarios, clearly labelled as not AI.
3.4 Approval gate: simulation runs only on a merchant-confirmed rule version.
3.5 Scenario language: a typed list of actions (add_item, place_order, receive_benefit, spend_benefit, return_item, cancel_order, refund, refer, apply_coupon). LLM proposals must validate against it and against state rules; reject and log invalid ones.
3.6 Also generate bounded scenarios deterministically (templates plus seeded enumeration) so results do not depend on the model.
3.7 Ledger: pure functions. For each step return order value, net spend, benefit granted, benefit entitled, refund, clawback and merchant exposure. Leakage = benefit retained minus benefit entitled under the confirmed policy intent. Document the formula and assumptions per offer type. Label it simulated exposure, not predicted loss.
3.8 Cover: partial return, full cancellation, split orders, spend cashback then return, coupon + cashback stacking, self-referral, referral then cancel, repeated redemption. Include boundary values (998, 999, 1000).
3.9 Fixes are structured rule changes (claw back cashback from refund, delay credit until return window closes, proportional reversal, block stacking, limit per customer). Each shows its customer-experience trade-off. Applying one creates a NEW rule version; re-run the identical scenarios with the same seed and show before/after. Also run honest-customer journeys so a fix that punishes them is reported.
3.10 Isolation Forest: features per journey (action count, returns, returned-value ratio, benefit-to-net-spend ratio, cancellations, coupons used, referrals). Fixed random_state. Minimum sample size, otherwise return "not enough data". UI wording: "Unusual journey", never "fraud". It cannot change a ledger verdict.
3.11 API (adapt to existing routes, do not duplicate): health (API, DB, LLM separately), offers create/read, interpret, confirm, scenarios, simulate, results, fixes, apply-fix, retest. Consistent error shape; Pydantic validation; CORS from env; parameterised SQL.
3.12 Planted-loophole benchmark: at least 8 offers with known loopholes and 4 that are sound under stated assumptions. A script reports loopholes found, false alarms and fixes that work into docs/EVALUATION.md. Report real numbers, including failures.

4. DESIGN SYSTEM
Concept: "the offer goes through a stress test and the receipt is the proof." Signature elements: perforated offer tickets, a printing receipt tape, rubber-stamp verdicts.
Colour tokens (CSS variables mapped into Tailwind):
 cream #FFF9F0 page; surface #FFFDF9; plum #2E1A3D text; muted #6B5A7A; violet #5B3A8E primary button (white text); lavender #D9CCF5; peach #FFD9C2; pink #F9CBDD; mint #C9EFDD; leak #A61E4D; safe #1F6B4F; border #EADFF0.
 No black or dark theme, no blue-heavy UI, gradients only as soft hero light. Check contrast AA. Never use colour alone for status.
Type: Fraunces for display, Plus Jakarta Sans for UI, self-hosted (@fontsource), tabular numbers for money. Scale 14/16/20/28/40/64 with clamp().
Layout: 8px spacing, 1200px max width, radius 12 inputs / 24 panels, soft plum-tinted shadows, generous whitespace, asymmetric compositions. No rows of identical cards.
Copy: short, plain, playful but precise. Little text per screen. No emoji, robots, stock photos or lorem ipsum.
Assets: hand-built SVG components (ticket, coin, receipt, gift box, sparkle, stamp) with one shared outline, soft shading and top-left light for a 3D-like feel. Local, optimised, decorative ones aria-hidden. No external image URLs.
Components: Button, Field, MoneyInput, Ticket, Receipt, Stamp, Stepper, StatusChip, Skeleton, Toast, Dialog, EmptyState, ErrorState, each with hover, focus, active, disabled and loading states.

5. PAGES
Routes: / (landing), /studio (new offer), /studio/:offerId/review, /studio/:offerId/lab, /studio/:offerId/fix, /history, 404. State comes from the backend so refresh and deep links work.

5.1 Landing
a) Hero: headline "Break your offers before customers do." One-line explanation. CTAs "Start testing your offer" -> /studio and "See how it works" -> scroll. Visual: a large Rs 100 cashback ticket that splits along its perforation as a returned item slides out and a small receipt prints "Cashback kept: Rs 100". Floating tickets, coin, gift box, sparkles.
b) Problem: editorial layout, large type, three short loophole stories with different compositions.
c) Interactive loophole: toggle "Return the Rs 300 item" and "Reverse cashback"; the receipt and leakage update. Use the backend ledger; if unreachable, show "Illustration" clearly.
d) How it works: a winding path of five stations (Write, Confirm, Attack, Fix, Retest), not five cards.
e) Who does what: split scene. "AI reads and imagines" vs "Python counts and verifies".
f) Product preview: real screenshots or live components, labelled demo data.
g) Merchant benefits: asymmetric typography. No invented statistics, testimonials or logos.
h) Final CTA on a giant ticket, small footer with working links only.

5.2 New offer: plain-English textarea, example chips (cashback, coupon, referral, returns), structured manual mode, live ticket preview that shows only confirmed or typed values, LLM status chip.
5.3 Review: original text beside editable rules. Ambiguities appear as questions with options. Source badge. Confirm is disabled until required answers exist.
5.4 Attack lab: scenario list with filters (all, leaking, unusual); choose one to replay as a printing receipt with step controls (play, pause, next, restart). Summary: scenarios tested, leaking, maximum and total simulated leakage, one accessible SVG chart of exposure per step. "Why this leaks" panel: ledger facts first, AI explanation marked separately. Verdict stamp: "COOKED" or "No leak found in N tested journeys".
5.5 Fix and retest: suggested fixes with trade-offs, apply, rule diff, before/after receipts, honest-customer check, regression result.
5.6 History: past offers and rule versions.
Every screen needs loading, empty, error, offline and success states. Demo button: "Load demo offer" runs the Rs 999 case through the real backend.
Navigation: slim top bar; inside studio a stepper with completed, current and locked steps.

6. MOTION
CSS and Web Animations API, plus IntersectionObserver. Animate only transform and opacity.
- Tokens: 150ms hover, 250ms UI, 500ms reveal; ease cubic-bezier(.2,.8,.2,1).
- Hero entrance: stagger 80ms, under 900ms total. CTAs usable immediately.
- Float: 6-9s, max 10px and 4deg, paused off-screen and in hidden tabs.
- Parallax: fine pointers only, max 12px, via CSS variables and requestAnimationFrame, no React state per mouse move.
- Sparkles: few, slow. Scroll reveals: once, 16px rise.
- Page transition: 200ms fade and rise; move focus to the new heading.
- Tickets: hover lifts and tilts 2deg, same effect on keyboard focus.
- Loading: ticket feeding through a scanner with real stage names. No fake percentages.
- Numbers: count up once, about 700ms, only from real results; screen readers get the final value.
- Leak: stamp drops and the ticket tears. Fix verified: tear closes and a mint stamp appears.
- prefers-reduced-motion: no float, parallax, count-up or tearing; instant state changes.

7. STRUCTURE (adapt to what exists, no duplicates)
frontend/src: components/ (shared UI), components/illustrations/, layouts/, pages/, sections/landing/, features/ (offer, review, lab, fix), hooks/, services/ (single API client), styles/ (tokens, motion), assets/
backend/app: main.py, api/, schemas/, ai/ (client, prompts, parsing), engine/ (ledger, scenarios, fixes), ml/, db/, core/ (config, errors)
backend/tests, e2e/, docs/
One responsibility per file. Split components past about 200 lines.

8. BUILD ORDER
Phase 0 audit. 1 schema, ledger and tests. 2 API and persistence. 3 LM Studio and fallbacks. 4 studio flow for cashback + returns, end to end with Playwright. 5 design system and dashboard polish. 6 landing page. 7 coupons, referral, cancellation. 8 Isolation Forest and benchmark. 9 accessibility, performance, docs.
If time runs short, finish earlier phases properly and hide unfinished features. No dead buttons.

9. VERIFY (run the commands, paste real output)
[ ] Backend: ledger golden case gives Rs 100 leakage; fixed rule gives Rs 0; boundaries; paise rounding; invalid actions rejected; API contract tests; LLM mocked for success, bad JSON, timeout, offline; Isolation Forest small and identical data.
[ ] Frontend: existing lint, tests and type check pass.
[ ] Playwright: full demo flow; edit interpreted rules; offline LLM; API down; refresh and deep link; keyboard only; reduced motion; widths 360, 768, 1440 with no horizontal overflow; no console errors; no broken links.
[ ] One manual run with LM Studio really running, recorded in docs/VERIFICATION.md with model ID. If you cannot run it, write NOT VERIFIED.
[ ] npm run build and preview the production build.
[ ] Lighthouse on the landing page, if available: report actual scores; aim for 90+ performance and accessibility, CLS under 0.1.
[ ] Fresh-clone setup works from README.

10. DEFINITION OF DONE AND REPORT
Done means the checks above pass, not that it looks good. Do not call it production-ready: there is no authentication or security review unless you actually build and test them.
Deliver: README (setup, LM Studio steps, demo script), docs/AUDIT.md, PLAN.md, CHANGELOG.md, VERIFICATION.md, EVALUATION.md, and screenshots of each main screen. End with: what works, what is partial, what is not verified, known risks.

Start with Phase 0 now.
After Codex finishes
• Read AUDIT.md and VERIFICATION.md before trusting the summary.
• Run the Rs 999 demo yourself with LM Studio on, then off.
• Record your prototype video with Codex’s screenshots as a shot list.