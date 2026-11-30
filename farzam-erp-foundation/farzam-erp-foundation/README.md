# FARZAM ERP — Production Front-End Foundation

Flagship Persian (RTL-first, LTR-ready) enterprise ERP front-end foundation built with **Vite 6**, **React 19**, **TypeScript 5 (strict)**, and **Tailwind CSS v4**. Designed as a zero-rework base for all Farzam ERP modules (Sales, Purchasing, Treasury, Accounting, Tax/Moadian, Reports, AI Agent, and Settings).

---

## 1. Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Drop self-hosted Peyda WOFF2 files into public/fonts/
#    See public/fonts/README.md for exact filenames.

# 3. Start local development server
npm run dev

# 4. Type-check & build for production
npm run build
npm run preview
```

### Connecting a Real Backend (Supabase / REST API)
Set `VITE_API_BASE_URL` in `.env.local`:
```env
VITE_API_BASE_URL=https://api.farzam-erp.example/v1
```
When unset, `src/data/api.ts` transparently serves the typed mock-API backed by `src/data/dataset.json` with realistic latency and abort support.

---

## 2. Architecture Overview

```text
src/
├── styles/
│   ├── tokens.css        # Single source of CSS custom properties (light + dark mode, WCAG AA)
│   └── main.css          # Tailwind v4 @theme bridge, logical RTL/LTR shell, mobile table-to-card
├── types/
│   └── erp.ts            # Strict domain models (integer Rials, roles, routes, invoices, docs)
├── utils/
│   ├── persian.ts        # Normalization (ي/ی, ك/ک, ZWNJ, digits), fa-IR collation, fuzzy search
│   ├── jalali.ts         # Zero-dependency Jalali calendar math & leap-year accuracy
│   ├── currency.ts       # Integer Rial <-> Toman display formatter (٬ ٫ separators)
│   ├── export.ts         # UTF-8 BOM CSV & RTL SpreadsheetML Excel export (formula-safe)
│   ├── sanitize.ts       # DOMParser allowlist HTML sanitizer (XSS/CSP safe)
│   └── a11y.ts           # Focus trap helper for Modal, Drawer, CommandPalette, Mobile Sidebar
├── data/
│   ├── dataset.json      # Raw operational records (zero pre-baked contradictory totals)
│   ├── selectors.ts      # Pure derived financial calculations (KPIs, aging, VAT, chart summary)
│   └── api.ts            # Typed fetch wrapper with mock fallback
├── config/
│   └── navigation.ts     # Sidebar tree, role-based visibility (RBAC), and route metadata
├── context/
│   └── AppContext.tsx    # Theme, RTL/LTR dir, Rial/Toman unit, Role, Branch, Hash router, Toasts
├── components/           # 19 reusable primitives (AppShell, DataTable, ChartCard, Modal, Drawer...)
└── pages/
    ├── DashboardPage.tsx
    ├── InvoicesPage.tsx  # Reference Pattern Module (Tabs + DataTable + Detail Drawer + Create Modal)
    ├── StyleGuidePage.tsx
    └── ModulePlaceholderPage.tsx
```

---

## 3. Engineering Conventions

1. **Integer Rials Everywhere**: Store and compute all monetary figures as integer Iranian Rials (`number` / SQL `BIGINT`) with zero floating-point arithmetic. Format to Rial or Toman exclusively at the view boundary via `formatCurrencyValue()`.
2. **Single Source of Truth**: Never hardcode totals, percentages, aging buckets, VAT balances, or chart summaries in JSX. Always derive them through pure selectors in `src/data/selectors.ts`.
3. **Logical CSS Only**: Use `inset-inline-start`, `ps-*`, `pe-*`, `text-start`, `text-end`, `border-inline-start` instead of `left`/`right` so switching `dir="rtl"` ↔ `dir="ltr"` works with zero layout breakage.
4. **WCAG 2.2 AA Contrast**: Never use raw `#FF742E` as text on light backgrounds (2.78:1 fails AA). Use `var(--text-accent)` (`#B54308` light / `#FF8C4D` dark) for text and `var(--accent-cta-bg)` for primary buttons with white text.
5. **Bidi Isolation**: Always wrap Latin codes (`SLS-1404-1081`), Jalali dates (`1404/09/18`), and numeric totals in `<bdi>` with `.num-tabular`.
6. **CSP & Security**: Zero inline event handlers (`onclick`, `onerror`), zero `eval`, zero external icon-font CDN dependencies (use `<Icon name="..." />` inline SVG sprite), and sanitize any external HTML via `sanitizeHtml()`.

---

## 4. How to Add a New Module / Page in 5 Steps

Use `src/pages/InvoicesPage.tsx` as the reference implementation.

1. **Define Domain Types (`src/types/erp.ts`)**: Add the module's entity interface (using `*Irr: number` for monetary fields and `*Jalali: string` for dates) and add the route slug to `RouteId` if it is not already registered.
2. **Add API & Selectors (`src/data/api.ts`, `src/data/selectors.ts`)**: Add typed fetch methods (`getX`, `createX`, `updateX`) to `erpApi` and any derived metrics/aggregations to `selectors.ts`.
3. **Configure Navigation & RBAC (`src/config/navigation.ts`)**: Register or update the item in `NAV_SECTIONS` with its `icon`, Persian/English labels, description, and allowed `roles`.
4. **Build the Page (`src/pages/<Module>Page.tsx`)**: Compose `<Tabs>`, `<DataTable>` (with `searchText`, `filterOptions`, `bulkActions`, and `exportValue`), `<Drawer>` for record details, and `<Modal>` + `<JalaliDatePicker>` for creation/editing.
5. **Wire the Route (`src/App.tsx`)**: Replace the `<ModulePlaceholderPage>` fallback for your `routeId` with `<YourModulePage ... />`. Command Palette (`Ctrl+K`), Sidebar navigation, Dark Mode, RTL/LTR, and Rial/Toman toggling work automatically.
