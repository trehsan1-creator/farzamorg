# Project checkpoint

## Checkpoint — 2026-12-03 — Sales lifecycle slice

- Version: `1.0.10`; backup tag: `backup-v1.0.9-before-v1.0.10`.
- Added synthetic lifecycle transitions in the Invoice detail drawer: pro forma → internal official invoice, delivered → accepted, and existing payment settlement remains separate.
- Added a typed local API adapter and refreshed dataset state after each transition. No database write, intermediary submission or payment claim is made.
- Verification: `npm run build` and `npm run typecheck` passed.
- UI gate: source-level RTL/CTA review completed; live browser review remains pending because the Cloud Browser origin gate blocked the local Vite URL.
- Next action: run the same user journey in the live deployment, then continue the next Sales acceptance slice only if the UI is usable.

## Checkpoint — 2026-12-03 — Release 1.0.9

- Version: `1.0.9`; backup tag: `backup-v1.0.8-before-v1.0.9`.
- Release action: version metadata bumped on `main`; no database or financial-data changes.
- Verification: pending build and deployment check.

## Checkpoint — 2026-12-03 — Bounded Agent contract routes

- Version: `1.0.7`; backup tag: `backup-v1.0.6-before-contract-routes`.
- Added bounded HTTP contract routes under `api/v1`: manifest, explicit non-connected health, and synthetic proposal preview with scoped-header/idempotency checks.
- Boundary: these routes do not persist data and are not yet a production MCP transport; Supabase auth and server-side domain service remain next.
- Verification: isolated API TypeScript validation and `npm run build` passed.


## Checkpoint — 2026-12-02 — Shared Agent proposal contract

- Version: `1.0.6`; backup tag: `backup-v1.0.5-before-agent-contract`.
- Extracted `src/data/agentContract.ts` for typed proposal status/kind/effects, deterministic idempotency keys and preview validation; Agent Center now consumes it.
- Boundary: server-side validation and approval remain required before any financial write.
- Verification: `npm run build` passed.
- Next action: add the bounded server contract/health route and synthetic round-trip tests.


## Checkpoint — 2026-12-02 — Agent Center synthetic proposal workflow

- Version: `1.0.5`; backup tag: `backup-v1.0.4-before-agent-center`.
- Added `AgentCenterPage` as the first vertical slice: proposal inbox, status filtering, extracted fields, accounting/inventory effect preview, and human approve/reject/request-information actions.
- Boundary: all records and actions are synthetic; no financial posting or database write is claimed.
- Verification: `npm run build` and `npm run typecheck` passed.
- Next action: connect this UI contract to the shared server proposal service and MCP round-trip tests.


## Checkpoint — 2026-12-02 — Quality loop and release gates

- Version: `1.0.4`; backup tag: `backup-v1.0.3-before-quality-loop`.
- Added `docs/QUALITY_LOOP.md` so every module is improved through explicit user journeys, synthetic edge cases, database reconciliation, Agent parity, UX review and rollback gates.
- No self-modifying or hidden autonomy is enabled; improvements are evidence-driven and auditable.
- Verification: frontend build remains the release gate.


## Checkpoint — 2026-12-02 — Contract and module audit gate

- Version: `1.0.3`; backup tag: `backup-v1.0.2-before-contract-audit`.
- Added `docs/CONTRACT_GAP_MATRIX.md` mapping every visible module to its actual state, acceptance gate and Agent/MCP parity requirements.
- Finding: dashboard is the only broad operational surface; invoices are partial; other routes are placeholders. MCP manifest is metadata only and must not be called a complete MCP connection.
- Next action: implement the first vertical slice (Agent Center + party/sales read contracts) only after its synthetic user path and server policy are defined.


## Checkpoint — 2026-12-02 — Mobile dashboard layout hardening

- Version: `1.0.2`; backup snapshot: `backup-v1.0.1-before-mobile-polish` plus `backups/backup-v1.0.1-before-mobile-polish.patch` for the pre-change worktree.
- Fixed narrow RTL layout overflow in the header and dashboard shell. Secondary mobile actions no longer force horizontal clipping; KPI amounts are wrap-safe.
- Verification: `npm run build` and `npm run typecheck` passed.
- Remaining: publish to `main` and verify the production mobile URL.

## Checkpoint — 2026-12-02 — Supabase browser foundation

- Version: `1.0.1`; backup tag: `backup-v1.0.0-before-supabase-integration`.
- Added `src/lib/supabase.ts` with a browser-safe publishable-key client and read-only foundation health probe.
- `src/data/api.ts` now records Supabase connectivity and row counts on each dataset snapshot without exposing secrets.
- The UI remains on synthetic fixtures when operational tables are empty; no fabricated live financial data is shown.
- Verification: `npm run build` passed.
- Current limitation: the `farzamorg` database has foundation tables but zero operational rows; invoices/customers still require the next typed data adapters and seed/import approval.
- Next action: add typed read adapters for parties and sales documents, then replace the relevant mock selectors behind feature-gated fallback.
Phase: 1 — official design system and visual showcase in Stitch only. Status: PASS for asset inspection, design-token registration, showcase generation and final HTML verification.
Inputs: master context v2, design brief, `assets/brand/LOGO AF.png`, `assets/brand/palette color.png`, and Peyda weights 400–800.
Stitch project: `projects/3533924315719810829` (new private project). Design system: `assets/27bac6f1cafb4c2b8cf05087a7f990b0`.
Current task: design-system review gate. Scope remains design system and showcase only.
Design approval: pending. Implementation, real-data processing and production release: not authorized.
Record after each batch: timestamp, owner, screen IDs/links, state, coverage, decisions/rationale, open issues, next step.

## Historical checkpoint — 2026-11-29 16:50 Asia/Tehran

- Owner: Codex primary agent.
- State: PASS for prerequisites, design foundation and dashboard generation. Dashboard visual refinement is in progress.
- Evidence: `list_projects`, `create_project`, `upload_design_md`, `create_design_system_from_design_md`, `list_design_systems`, `get_project`, `list_screens`, `get_screen`, `download_file` and `update_screen` returned successfully. Dashboard screen `28293028e9ad451fa95081b6cfdd5d7c` exists. A transport error occurred during one generation call, then the screen appeared successfully.
- Coverage: full matrix recorded in `docs/DESIGN_SCREEN_COVERAGE.md`.
- Decisions: source brand colors sampled as `#122333`, `#FF742E`, `#E8DECD`; native RTL, Jalali labels, explicit currency, synthetic data, separate financial record types.
- Refinement evidence: latest HTML file `12296215525288157883` contains the embedded original logo from `assets/brand/LOGO AF.png`, removes direct Tax Gov API/POS claims, and labels VAT as configurable. Stitch screenshot regeneration remained stale during verification, so visual parity after the HTML patch is still open.
- Next step: review the refreshed dashboard in Stitch, then generate the remaining reference screens and responsive variants.

## Checkpoint — 2026-11-30 Asia/Tehran — Design system reset

- Previous Stitch designs were intentionally left untouched. A new private project was created for the approved design-system-only scope.
- Stitch project: `projects/3533924315719810829`.
- Design system asset: `assets/27bac6f1cafb4c2b8cf05087a7f990b0`.
- Source document: `.stitch/DESIGN.md`, uploaded as screen `660215976001568048`.
- Showcase screen: `319d628aceaa41f2a951eccd9ca9909d` (desktop design specimen). It contains the palette, Peyda hierarchy, token board, component states and expanded/collapsed/mobile navigation specimens.
- Official assets inspected from `assets/brand/` and `assets/fonts/`. The showcase HTML was patched with the exact transparent logo PNG and embedded Peyda weights 400–800. Verification confirmed no Vazirmatn stylesheet remains in the final HTML.
- Exact source palette: `#102333` (palette navy), `#122333` (logo pixel), `#FF742E`, `#E8DECD`.
- Font verification: Stitch design-system metadata reports `headlineFontFamily`, `bodyFontFamily` and `labelFontFamily` as `Peyda`. The Showcase HTML in Stitch embeds the supplied Peyda WOFF2 data and applies `font-family: Peyda`; the Stitch native font picker does not expose Peyda, so the renderer rule is now explicit in `.stitch/DESIGN.md` and must be checked on every generated screen.
- Font fix completed: the updated design system asset is `assets/9183bbd69b7246b0bd3b999b1c35de78`. It was applied to the showcase, producing refreshed screen sources `9903528e970b4dc3bb1de324c0570823` and `ee9fb635bbd84710873e7e7079cee912`. The refreshed HTML was downloaded from Stitch and verified to contain embedded `@font-face` data plus `font-family: Peyda` as the first rendered family.
- UI/UX review: the showcase was audited for Persian-first hierarchy, heading wrapping, RTL alignment, controlled table overflow, 44px touch targets, mobile drawer clarity, explicit currency context and unavailable states. The review rules were added to `.stitch/DESIGN.md`, and the local showcase source received a CSS polish layer. Stitch returned a transport error during the full visual edit, and a later direct screen update returned `invalid argument`; the active Stitch screenshot therefore still needs a successful visual sync before this review can be marked PASS.
- Continuation attempt: a first Dashboard generation request produced a new screen `874c4de806aa40e099294cacf09f6ee2`, but the result is another design-system showcase rather than an operational dashboard. A correction request also hit a Stitch transport error and the screen remained unchanged after polling. This screen is rejected for coverage. Next action is to regenerate the Dashboard once Stitch transport is healthy, then verify the title, operational modules and downloaded HTML before creating its mobile variant.
- Local visual cleanup completed: `.stitch/showcase-patched.html` now removes repeated English parentheticals from headings, balances heading wrapping, protects LTR identifiers from breaking, normalizes heading sizes and keeps section content within its grid. The file contains both `farzam-ux-polish` and `farzam-visual-cleanup` layers. Stitch's active screenshot still requires a successful sync before the same cleanup can be marked applied in the cloud screen.
- Scope checkpoint: no dashboard or operational ERP page was created in this project. Awaiting explicit design-system approval before any later screen work.

- Verification note: the final HTML file is the authoritative patched showcase source. Stitch's screenshot artifact remains the generated visual snapshot because a local headless browser executable was unavailable for a second screenshot render.

## Checkpoint — 2026-11-30 Asia/Tehran — Refined dashboard moved to new project

- Owner: Codex primary agent. Scope remains Phase 1 design only; no implementation, migration, deployment or real data.
- Source reviewed: `projects/3533924315719810829/screens/402aef7bf8944301b9f368483dd87801`.
- New Stitch project: `projects/5755117050937236734` (PRIVATE), title `FARZAM ERP — Refined Dashboard & Design System`.
- New design system: `assets/23faa9632c754a028e8d45a14ec3d20f`, created from `.stitch/DESIGN_REFINED.md` and tied to the source dashboard's palette, RTL rules, component states and responsive guidance.
- New dashboard screen: `projects/5755117050937236734/screens/8ff9762ea23a4caaa63e0552db1f1469`.
- Corrections applied: five prioritized KPIs; Persian-first title and controls; explicit synthetic-data marker; explicit Rial unit and comparison basis; 8/4 trend and attention layout; source-linked recent activity; internal bank-to-petty-cash transfer labeled as not an expense; VAT labeled as provisional; contained table overflow; responsive collapsed rail/mobile bottom actions; visible focus ring; no gradients or unsupported tax/API claims.
- HTML verification: downloaded updated file `projects/5755117050937236734/files/2698362317641124489`; checks passed for `dir=rtl`, Persian title, `نمونه نمایشی`, `Peyda` family rule, VAT provisional state, internal-transfer warning and contained overflow.
- Stitch limitation: design-system metadata exposes Plus Jakarta Sans as its native font enum even though the uploaded Design MD specifies Peyda. The dashboard HTML explicitly sets `font-family: Peyda` and preloads the supplied Peyda font URL; this must be rechecked when Stitch provides native Peyda support.
- Open issue: Stitch's screenshot artifact remains generated/stale after HTML replacement; HTML is verified as the authoritative patched source. A fresh screenshot sync should be requested before final visual approval.
- Next step: review the new project/screen in Stitch; if approved, create the mobile dashboard variant, then continue the five reference screens in the same design system.

## Checkpoint — 2026-11-30 Asia/Tehran — Foundation dashboard implementation

- Scope: `farzam-erp-foundation/farzam-erp-foundation` is now the active development foundation; earlier Stitch artifacts are not part of the implementation path.
- Completed: supplied Peyda weights and logo are self-hosted under `public/`; dashboard derives bank, petty-cash, receivable, payable, VAT and period performance metrics; fiscal-year control is explicit and warns when sample data is unavailable; active-bank breakdown added; external tax wording is provisional/intermediary-aware; sidebar collapse and mobile drawer layering/scroll behavior corrected for RTL/LTR.
- Verification: `npm run build` passed after TypeScript correction. No real backend, production deployment, migration or external tax integration was added.
- Open boundary: fiscal year 1403 remains unavailable in the synthetic dataset; switching to it intentionally warns instead of fabricating figures. Route destinations outside dashboard remain foundation placeholders.
- Next action: owner review of the running dashboard; only after acceptance continue with the next module.

## Checkpoint — 2026-11-30 Asia/Tehran — Implementation authorization and Sales hardening

- Owner authorization: local frontend implementation is approved for the foundation project. Backend/database, external integrations, deployment and real financial data remain gated.
- Agent roles: `.codex/agents` is the canonical role directory; frontend engineer is active for assigned local UI slices, QA is read-only review for implementation artifacts, backend remains dormant until its phase, and finance/UX reviewers remain read-only. No `.agent` directory exists.
- Completed in this batch: invoice creation no longer marks external intermediary submission or payment; invoice UI labels intermediary state separately and VAT text no longer hard-codes a permanent 10% claim. Build passed.
- Next implementation order: (1) finish Sales/Invoice Builder with pro forma vs official invoice stages, delivery/acceptance, payment allocation and PDF preview; (2) Customer 360; (3) Expense Entry and evidence/reimbursement states; (4) Agent Review; then Treasury/Accounting foundations before any backend posting work.
- Gate: do not start Supabase/Auth/RLS or real posting until the frontend slices and accounting contracts are reviewed and the backend phase is explicitly approved.

## Checkpoint — 2026-11-30 Asia/Tehran — Sales document stages

- Completed: Invoice Builder now distinguishes `proforma` and `official` document stages, exposes separate tabs, carries delivery status, and shows intermediary submission status independently. New internal invoices default to `not_submitted` and never imply payment or external acceptance.
- Verification: `npm run build` passed.
- Remaining Sales work: conversion workflow, delivery/acceptance action, payment allocation records, external-status history, and dedicated A4 invoice/pro forma previews.
- Next action: add explicit conversion and acceptance transitions while retaining synthetic fixtures and no external writes.

## Checkpoint — 2026-11-30 Asia/Tehran — New Supabase foundation

- Owner selected `farzamorg` as the new Supabase base. Project ref: `skjzmvdnpuqjdgkeykpr`, region `eu-west-2`, status `ACTIVE_HEALTHY`.
- Applied migrations: `core_foundation`, `core_indexes_and_read_policies`.
- Created: company/profile, fiscal years/periods, accounts, parties, source events, vouchers/lines, audit events, agent proposals/approvals, private bootstrap tokens and MCP credentials. All exposed tables have RLS; server-only writes remain outside the browser.
- Verification: table inventory and security/performance advisors ran successfully. No unindexed foreign-key findings remain. Remaining INFO findings are expected unused-index notices on an empty database and no-policy notices for private server-only tables.
- Previous `farzam-erp-mvp` was not modified.
- Next action: implement server-only bootstrap endpoint and shared `/api/v1` domain contracts, then connect Vercel to `trehsan1-creator/farzamorg`.

## Checkpoint — 2026-11-30 Asia/Tehran — Bootstrap endpoint

- Applied migration `bootstrap_token_consume_function` to `farzamorg`. The function is server-role-only, atomically consumes a SHA-256 token hash, and cannot be called by browser roles.
- Added `api/setup/bootstrap.ts`: validates setup input, closes setup when an active admin exists, creates the first Auth user/company/profile, cleans up on failure, and returns no secrets.
- Added `.env.example` with server-only and browser-safe Supabase variables. No credentials were committed.
- Verification: standalone TypeScript check and `npm run build` passed.

## Checkpoint — 2026-11-30 Asia/Tehran — Shared API/MCP contract

- Added machine-readable `/api/v1/agent/manifest` and `/api/v1/health` endpoints.
- The manifest is an allowlist of bounded read/proposal tools and explicitly records forbidden capabilities; it performs no database writes and contains no credentials.
- UI and future MCP adapters now share operation names, statuses, idempotency requirements and typed Rial amount conventions.
- Next gate: smoke-test these routes, then connect the repository to Vercel with server-only environment variables.

## Checkpoint — 2026-11-30 Asia/Tehran — Vercel repository connection

- Created Vercel project `farzamorg` linked to `trehsan1-creator/farzamorg`, rooted at `farzam-erp-foundation/farzam-erp-foundation`.
- Production deployment for commit `60fcf05` is `READY`; the project has `farzamorg.vercel.app` aliases.
- Added `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and server-side `SUPABASE_URL` to Vercel. The service-role secret was not retrieved or committed; bootstrap remains intentionally unavailable until that secret is entered as an encrypted Vercel variable.
- GitHub visibility is still public and must be changed to private by the owner before real data or credentials are used.
