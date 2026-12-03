# Changelog — Audit & Transformation from `new_5_fixed.html`

## 1.0.10 — 2026-12-03

### Sales lifecycle
- Added a synthetic, read-only-safe lifecycle adapter for invoice stage changes.
- Sales pro formas can be converted to internal official invoices, and delivered documents can be marked as accepted.
- Payment status remains separate from delivery and intermediary submission; no external submission is implied.
- Added explicit local-only toast copy for lifecycle transitions.

### Verification
- `npm run build` passed.
- `npm run typecheck` passed.
- Browser UI review remains pending because the Cloud Browser origin gate did not allow the local Vite URL.

This document records every architectural, data, accessibility, Persian/bidi, performance, and security flaw identified in the original single-file dashboard (`new_5_fixed.html`), how each was resolved in the new foundation, and key architectural assumptions.

---

## 1. Flaws Found & Fixed

### A. Data Contradictions & Hardcoded Numbers
1. **7-Day Cheque Maturity Contradiction**: KPI Card 4 reported 7-day due payables as `۵٬۱۲۰٬۰۰۰٬۰۰۰ ریال`, while AI Insight #2 on the exact same screen reported `۱۲٬۱۰۰٬۰۰۰٬۰۰۰ ریال`.
   - **Fix**: Both widgets now read `metrics.payablesDue7DaysIrr` derived from `dataset.payableCheques` via `deriveDashboardMetrics()`.
2. **Petty Cash Utilization Rounding Mismatch**: `3,150,000,000 / 4,000,000,000 = 78.75%`, yet the card hardcoded `۷۸٪`.
   - **Fix**: Calculated dynamically from `pettyCash` accounts and formatted with `formatPercent(..., 1)` (`۷۸٫۸٪`).
3. **Static Chart Summary Strip**: Switching periods (`بهار`, `تابستان`, `پاییز`, `زمستان`) redrew the SVG bars but left `avg-sales` (`۳۴٬۲۰۰٬۰۰۰٬۰۰۰`) and `cover-ratio` (`۲٫۴×`) frozen on the 9-month hardcoded slice.
   - **Fix**: `deriveChartSummary(filteredPoints)` dynamically recomputes average monthly revenue and expense coverage ratio whenever the period changes.
4. **Detached VAT & Aging Figures**: VAT output (`۷٫۱۵ میلیارد`) and aging buckets were hardcoded independently of invoices, and the top overdue customer (`گروه بازرگانی سپهر پارس`) existed nowhere else.
   - **Fix**: All receivables, aging buckets (`0-30`, `31-60`, `61-90`, `90+`), top overdue customer, and input/output/net VAT are now derived directly from `dataset.invoices`.
5. **Misleading Table Totals & Record Count**: Footer hardcoded `از مجموع ۱٬۲۴۰ رکورد` for 5 DOM rows and summed inflows + outflows together into one ambiguous number (`۲۴٬۷۰۵٬۰۰۰٬۰۰۰`).
   - **Fix**: Footer separates inflows (`ورودی`) vs outflows (`خروجی`) and displays exact live filtered vs total record counts.
6. **Floating-Point Money in Chart**: Monthly series used floats (`42.8`, `18.25`) instead of integer Rials.
   - **Fix**: All monetary data is stored as exact integer Rials (`BIGINT`-safe) and converted at display time for Rial/Toman toggling.

### B. Architecture, Styling & Dark Mode
7. **Tailwind CDN + v3/v4 Class Mismatch**: Loaded `cdn.tailwindcss.com` (v3.4 runtime JIT, unsuitable for production) while using v4-only classes (`shadow-xs`, `rounded-xs`) that silently failed to render.
   - **Fix**: Replaced with **Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite`)** and a complete CSS custom-property token layer (`src/styles/tokens.css`).
8. **Missing Dark Mode**: `darkMode: "class"` was configured with zero dark styles.
   - **Fix**: Full dark mode via `[data-theme="dark"]` / `.dark` semantic tokens across every surface, border, chart, badge, and overlay.
9. **Physical CSS Properties Breaking LTR**: Used `right-0`, `pr-[272px]`, `border-l`, `border-r-4`, `text-right`, `text-left`.
   - **Fix**: Converted layout and components to CSS Logical Properties (`inset-inline-start`, `padding-inline-start`, `border-inline-start`, `text-start`, `text-end`) with a live RTL/LTR toggle.

### C. Accessibility (WCAG 2.2 AA)
10. **Broken Orange Contrast Override**: `#FF742E` on white fails AA (2.78:1). The original file patched this with `html body .text-brand-orange{color:#B7440A}`, which accidentally turned orange accents dark brown on the `#102333` navy sidebar (2.3:1 contrast!).
    - **Fix**: Separated `--brand-orange` (decorative/dark-surface accent), `--text-accent` (`#B54308` light / `#FF8C4D` dark), and `--accent-cta-bg` (`#C84B0B` light / `#E05914` dark, ≥4.6:1 with white text).
11. **Non-Keyboard-Accessible Profile Pill**: Used `<div role="button" tabindex="0">` with no `Enter`/`Space` handler.
    - **Fix**: Replaced with semantic native `<button>` and `<select>` controls.
12. **Missing Focus Traps & ARIA Live Regions**: Overlays lacked focus traps and dynamic updates were silent to screen readers.
    - **Fix**: Added `trapFocus()` to `Modal`, `Drawer`, `CommandPalette`, and mobile `Sidebar`, plus a global `aria-live="polite"` announcer and `ToastContainer`.

### D. Persian / Jalali & Bidi Correctness
13. **Broken Persian Search & Normalization**: `r.textContent.includes(t)` failed on Arabic `ي`/`ك`, ZWNJ (`\u200C`), and English vs Persian digits.
    - **Fix**: Built `normalizePersian()`, `comparePersian()` (`Intl.Collator('fa-IR')`), and `fuzzyScorePersian()`.
14. **Single-Dot Decimal Replacement**: `fa()` used `.replace('.', '٫')` instead of global regex.
    - **Fix**: Fixed globally in `toPersianDigits()` and wrapped dates/codes/amounts in `<bdi>` with `num-tabular`.
15. **Static Date Range**: No Jalali calendar picker existed.
    - **Fix**: Built zero-dependency `JalaliDatePicker` with accurate 33-year Iranian leap-year math.

### E. Security, Performance & Features
16. **CSP Violations & Fragile External Assets**: Inline `onerror="..."` handler, external expiring Google logo URL, external Material Symbols ligature font, and `innerHTML` SVG string concatenation.
    - **Fix**: Zero inline handlers, self-hosted `/brand/farzam-mark.svg`, inline SVG `<IconSprite>` (zero icon-font FOUT), React virtual DOM rendering + `sanitizeHtml()`, and `React.lazy()` chart code-splitting.
17. **Dead Navigation & Static Controls**: All 13 sidebar links were `href="#"`, `Ctrl+K` only focused a plain input, and the "Excel Export" button exported `.csv` only.
    - **Fix**: Implemented hash router, role-based nav visibility, full `Ctrl+K` Command Palette, Notifications Drawer, full enterprise `DataTable` (sort, paginate, column toggle, selection, bulk actions, CSV + real RTL Excel XML export), Living Style Guide, and Reference `InvoicesPage`.

---

## 2. Assumptions Made
- **VAT Rate**: Set to **10%** across taxable invoices per Iran's 1403–1404 Value Added Tax law.
- **Fiscal Year**: Defaults to **1404** (`1404/01/01` – `1404/12/29`, non-leap year) with current reporting date `1404/09/18` matching the original file.
- **Self-Hosted Fonts**: Because `Peyda` is a licensed commercial typeface, WOFF2 binaries are not bundled in the repository; `public/fonts/README.md` documents the exact drop-in paths, and the CSS stack gracefully falls back to `Vazirmatn` / `IRANSansX` / `Tahoma` / system sans-serif.
- **Routing**: Hash-based routing (`#/dashboard`, `#/invoices`, `#/style-guide`, etc.) was chosen so the built app works cleanly on static hosts (GitHub Pages, Vercel, or subpath deployments) with zero server rewrite rules, while remaining trivial to swap to React Router v7 if desired.
## 1.0.7 — Bounded Agent contract routes

- Added bounded HTTP contract routes for agent manifest, explicit health state and synthetic proposal preview.
- Proposal route requires a scoped contract header and idempotency key; it never writes to the database.
- API files pass isolated TypeScript validation; frontend build passes.
- Backup tag: `backup-v1.0.6-before-contract-routes`.

## 1.0.6 — Shared Agent proposal contract

- Extracted typed Agent proposal status/kind/fields/effects, idempotency key creation and preview validation into `src/data/agentContract.ts`.
- Agent Center now consumes the shared contract shape instead of page-local types.
- Server-side validation remains authoritative; this is a contract foundation, not a financial write path.
- Verification: `npm run build` passed.
- Backup tag: `backup-v1.0.5-before-agent-contract`.

## 1.0.5 — Agent Center synthetic proposal workflow

- Added the first Agent Center vertical slice with a Persian proposal inbox, status filters, extracted fields, effect preview and human review actions.
- Marked all data and approval actions as synthetic until the shared backend/MCP service is connected.
- Verification: `npm run build` and `npm run typecheck` passed.
- Backup tag: `backup-v1.0.4-before-agent-center`.

## 1.0.4 — Quality loop and release gates

- Added `docs/QUALITY_LOOP.md` with the repeatable define/build/exercise/inspect/reconcile/review/release/learn cycle.
- Added explicit stop conditions for accounting invariants, approval bypasses, stale results and unsupported UI claims.
- Backup tag: `backup-v1.0.3-before-quality-loop`.

## 1.0.3 — Contract and module audit gate

- Added `docs/CONTRACT_GAP_MATRIX.md` to distinguish usable workflows from placeholder routes and define the Agent/MCP acceptance gate.
- Documented current implementation gaps without claiming MCP transport or production write paths are complete.
- Backup tag: `backup-v1.0.2-before-contract-audit`.

## 1.0.2 — Mobile dashboard layout hardening

- Prevented the mobile header action cluster from exceeding the viewport by hiding secondary currency and quick-create controls at narrow widths.
- Added width containment for the shell, header and dashboard control strip so RTL content cannot shift the page horizontally.
- Kept KPI values wrap-safe on small screens.
- Verification: `npm run build` and `npm run typecheck` passed.

## 1.0.1 — Supabase foundation connection

- Added a browser-safe Supabase client using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Added a read-only foundation health probe for companies, fiscal years, accounts, parties and vouchers.
- Kept synthetic fixtures as an explicit fallback while the new `farzamorg` database is empty.
- Verified production build with `npm run build`.

## 1.0.8 — Server-side proposal persistence slice

- Added a server-only Supabase client that never exposes the service-role key to the browser.
- Replaced the synthetic proposal response with a guarded persistence path: scoped contract header, UUID company validation, idempotency replay, and `PENDING_APPROVAL` insertion into `agent_proposals`.
- Missing server credentials now return an explicit `503 SERVER_NOT_CONFIGURED`; no synthetic success is emitted.
- Backup tag: `backup-v1.0.7-before-approval-slice`.
- Verification: TypeScript/build pending.
