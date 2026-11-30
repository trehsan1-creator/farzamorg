# FARZAM ERP — Stitch Screen Coverage Matrix

## Project

- Stitch project: `projects/7113155291806990852`
- Design system asset: `assets/d53205d5105c404abf7a79d86578a0d2`
- Current generated screen IDs: `5736754512268010177` (`DESIGN.md` document only)
- Brand assets verified: `assets/brand/LOGO AF.png`, `assets/brand/palette color.png`

## Coverage matrix

| Module | Required screen set | Status | Planned responsive variants |
|---|---|---|---|
| Login | Sign-in, invalid credentials, recovery | Pending | Desktop, mobile |
| Dashboard | KPIs, cash/bank, AR/AP, VAT, trends, insights, alerts, activity | Pending | Desktop, tablet, mobile |
| Sales | Overview, pro formas list/create/detail/convert, invoices list/builder/detail, delivery/acceptance, payments, intermediary status, A4 previews | Pending | Desktop, mobile form/PDF |
| Purchases | Overview, create/detail, supplier selection/new, receiving, bulk subscriptions, terms/settlement | Pending | Desktop, tablet, mobile |
| Customers | List, create/edit, Customer 360, statement, history, ranking | Pending | Desktop, mobile tabs |
| Suppliers | List, create/edit, Supplier 360, balances, payments/cheques, files | Pending | Desktop, mobile tabs |
| Inventory | Stock summary/list/item, categories/SKU, movements, receiving/issue/adjustment, low stock, subscriptions/allocation, serial-ready | Pending | Desktop, tablet, mobile cards |
| Contracts | Contract list/create/detail, progress statement list/create/detail, deductions/additions, release tracker | Pending | Desktop, mobile step form |
| Treasury | Bank list/detail, import/reconciliation, petty cash, receipts/payments/allocation, cheques, dues | Pending | Desktop, tablet, mobile cards |
| Expenses | List/create/detail, categories, reimbursement, evidence review, analytics | Pending | Desktop, mobile sheet |
| Fixed assets | List/create/detail, acquisition, depreciation schedule, disposal approval | Pending | Desktop, mobile detail |
| Accounting | Chart tree, journal list/manual entry/detail/preview, daily journal, GL/subledger, trial balance, statements, fiscal close | Pending | Desktop, tablet, mobile detail |
| Payroll | People, fixed monthly run/detail, payslip preview, payments, insurance | Pending | Desktop, mobile summary |
| Tax/VAT | Overview, sales/purchase tax, period reconciliation/payment, external status, books export readiness | Pending | Desktop, mobile summary |
| Reports | Management, sales/purchase/profit, aging, treasury/expense, inventory, contracts, payroll/VAT, comparisons | Pending | Desktop, mobile filters |
| Import/export | Upload/map/preview, errors/duplicates, commit result/history, Excel/PDF presets | Pending | Desktop, mobile wizard |
| Agent center | Inbox, evidence/extracted data, matched entity, proposed effects, rationale, approval, policy, health/audit, retry/result | Pending | Desktop, mobile review sheet |
| Settings | Company/brand, fiscal year, locale/units, tax, numbering, users/roles, agent permissions/health | Pending | Desktop, mobile sections |

## First reference batch

1. Dashboard management view
2. Sales invoice builder
3. Customer 360
4. Expense entry with evidence and personal reimbursement distinction
5. Agent review and approval

Each reference screen requires desktop and mobile variants before multiplying the remaining modules.

## Product decisions and contradictions resolved

- Pro forma, official invoice, receipt and progress statement are separate records and statuses.
- Invoice terms or intermediary entry never imply actual cash receipt.
- Bank-to-petty-cash transfer is an internal transfer, not an expense.
- Personal reimbursable business payment creates a payable to the person.
- Unapproved contract work is not an approved receivable.
- VAT rate and liability are configurable and provisional until finalized.
- Customer ranking separates revenue, supportable profit, collection behavior and debt.
- Agent Center represents an external agent via MCP. Telegram is not an ERP module.
- Synthetic examples only. No direct tax authority integration or payment initiation in MVP.

## Open questions

- Approved Persian font/license, legal company identifiers, Rial/Toman display, accountant-approved chart and fiscal close rules.
- Device serial/IMEI and subscription unit rules, VAT deadlines, intermediary status fields, bank statement format, payroll/insurance treatment and approval thresholds.
