# Stitch design brief — Phase 1 only
Read master context including section 15 and ACCOUNTING / AGENT_API for relevant flows. Design a real connected Persian finance application, not a landing page. Use original logo/color references supplied by owner; ask only if missing and essential. Light, premium, calm, high density where appropriate; navy/deep blue foundation, restrained blue/orange accents, warm neutrals, exact tokens sampled from assets and reviewed. No decorative gradients, generic template look, glass effects or giant hero. Prefer legible licensed Persian typography; consider Vazirmatn if brand font unavailable. No invented brand marks. Native RTL, logical spacing, readable Persian numeral/date formatting and explicit Rial/Toman; codes and identifiers remain readable LTR isolates.
## Design system
Create `.stitch/DESIGN.md` (or documented equivalent) with logo usage, color tokens incl. contrast/semantic states, typography scale, spacing 4/8 grid, radii, elevation, icon system, chart grammar, tables, drawers, forms, navigation, error/empty/loading/permission states, focus and keyboard patterns. Target WCAG AA, no color-only meaning. Use consistent header with global search, fiscal year, actions/notifications; sidebar on right, mobile nav compact. Dense financial tables: sticky totals, numeric alignment, filters, pagination; mobile cards or intentional table scrolling confined to container. Design desktop 1440, tablet 768/1024, mobile 390/360 reference; verify actual responsive behavior only in later implementation. Provide state variants not merely rescaled screenshots.
## Screen matrix (design all)
| Module | Required screens / workflows |
|---|---|
| Login | sign-in, invalid credentials, reset/admin-assisted recovery, no open registration |
| Dashboard | cash, bank breakdown, petty cash, revenue/COGS/profit, AR/AP, VAT, overdue, monthly/year comparison, insights and drill-down |
| Sales | overview, quotes list/create/detail/convert, invoices list/builder/detail, delivery/acceptance, payments, intermediary status, A4 PDF previews for both |
| Purchases | list/create/detail, supplier selection/new, receiving, bulk subscription, terms and settlement |
| Customers | list, create/edit, Customer 360 tabs: summary, sales/products/services, account statement, contracts, payments, timeline/visits/files, rankings |
| Suppliers | list, create/edit, Supplier 360 tabs: purchases/items, balances, payment/cheques, timeline/files |
| Inventory | stock summary/list/item, categories/SKU, movements, receiving/issue/adjustment, low stock, subscriptions/allocations, serial-ready |
| Contracts | list/create/detail, progress statement list/create/detail, deductions/additions editor, release/settlement tracker |
| Treasury | bank list/detail, import/reconciliation, petty cash register/top-up, receipts/payments and allocation, cheque lifecycle, upcoming dues |
| Expenses | list/create/detail, category management, personal reimbursement, evidence review, expense analytics |
| Fixed assets | list/create/detail, acquisition/depreciation schedule/disposal with approval |
| Accounting | chart tree (group/GL/subaccount/detail), journal list/manual entry/detail/preview, daily journal, GL/subledger, trial balance, balance sheet/P&L, fiscal years and close |
| Payroll | people, fixed monthly payroll run/detail, payslip preview, payment and insurance distinction |
| Tax | VAT overview, sale/purchase tax, period reconciliation/payment, external submission status, electronic books export readiness |
| Reports | sales/purchase/profit, AR/AP aging, bank/expense, inventory, contracts, payroll/VAT, comparisons and drill-down |
| Import/export | upload/map/preview/errors/duplicates/commit result/history, Excel/PDF presets |
| Agent center | action inbox, evidence + extracted data, proposed changes/journal preview, rationale and references, approve/reject/request clarification, policy controls, health and audit, error/retry/result |
| Settings | profile/brand, fiscal year, locale, units, tax rules, numbering, users/roles, agent permissions and integration health |
## First reference screens
Create design tokens and 5 representative screens first: dashboard, invoice builder, Customer 360, expense entry, agent review. Include desktop and mobile. Review and refine style before multiplying screens; only one approved style, no independent designs drifting from brand. Then create remaining modules in batches, maintaining stable screen IDs. Design A4 invoice/pro forma/journal layouts including long multipage examples.
## Agent rationale UX
Each pending/posted action displays input evidence, matched record, amount/source, proposed or committed financial effect, short Persian reason, rule reference/version if verified, warnings and approval status. Example: «پرداخت شخصی بابت هزینه شرکت؛ بدهی به پرداخت‌کننده ثبت می‌شود، نه برداشت از بانک شرکت.» Link to resulting journal and stock movement. Design a simple human view and expandable accounting details.
## Deliverables / acceptance
Actual Stitch project link/ID, screen inventory with actual IDs, device variants, design system file, screenshots/exports where supported, flow map and unresolved questions. Check visual alignment, RTL mixed scripts, currency and dates, contrast, mobile action visibility, all module coverage, no fake balances, no missing approval states. If MCP lacks support report limitation rather than invent output. Only design artifacts may be committed locally; implementation begins after owner explicitly approves the complete design.
