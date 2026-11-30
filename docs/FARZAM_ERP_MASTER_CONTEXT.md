# FARZAM ERP — Master Product Context v2

**Purpose:** Durable product and business context for the Ati Farzam ERP design and later implementation. This document captures requirements gathered in the conversation with Hadi. It distinguishes confirmed facts from assumptions and open questions.

- **Product:** Ati Farzam ERP
- **Primary language/layout:** Persian, native RTL
- **Calendar:** Jalali
- **Initial audience:** Ati Farzam's internal team
- **Long-term direction:** A polished product that may later be offered to other companies
- **Current phase:** Product definition and UI/UX design in Google Stitch. Do not start production implementation until the design is reviewed and approved.

---

## 1. Product vision

Build an agent-first, practical, modern, finance-first ERP that lets management and finance staff understand the company's financial position, record core financial workflows, follow up receivables/payables, monitor tax obligations, and produce professional reports.

This is not a generic or oversized ERP. The first release should handle the company's actual financial workflows well and remain easy to learn. Design a coherent product—not disconnected dashboard mockups—with consistent navigation, records, statuses, forms, tables, reports, and responsive behavior.

Principles:
- Finance-first, practical, and learnable.
- Professional enterprise UX without clutter.
- Persian-native RTL, not a mechanically mirrored LTR interface.
- Desktop and mobile are both first-class experiences.
- Important totals must drill down to source records.
- Data entry should be understandable to non-accountants where possible.
- Historical import and ongoing operations must both be supported.
- Financial actions must be auditable.
- Keep MVP focused; leave unrequested advanced features out.

## 2. Company and business model

Ati Farzam's business includes:
1. Selling GPS tracking devices and related equipment.
2. Selling personal and organizational subscriptions (different selling prices).
3. Contracting work for an organizational/government client, billed through progress statements (صورت‌وضعیت).
4. Purchasing equipment and subscriptions from suppliers.
5. Operating expenses, treasury, payroll, and tax obligations.

The company serves government/organizational customers and private companies. Customer type must be recorded and usable in filters/reports.

The product is for internal use first, with future productization potential. Do not over-engineer multi-tenancy in the first design unless needed.

## 3. Confirmed workflows and business rules

### 3.1 Standard sales

Typical sequence:
1. Customer request.
2. Create pro forma / quotation (پیش‌فاکتور)—this is the normal first document.
3. Customer approves the pro forma.
4. Equipment/service is generally delivered and work is performed.
5. Obtain acceptance/confirmation where applicable.
6. Create the official tax invoice in the external intermediary application.
7. Follow up collection.
8. Receive payment in one or multiple installments.

Hadi said official invoices are usually entered as “cash” in the intermediary software to avoid complications. **Do not infer that cash has actually been received.** Invoice terms/status and actual receipts must be separate. The normal sequence is delivery/work first, then collection (Hadi estimated this covers almost all cases, approximately 99.9%).

MVP design:
- Pro forma and official invoice are separate document types/stages.
- Show customer approval.
- A lightweight delivery/acceptance checkpoint is enough; do not build a full installation or field-service module now.
- Receipts are separate records linked to invoices.
- Support partial payments, remaining balance, payment history, and PDF/print preview.

### 3.2 Official invoicing / Iranian taxpayer system

The company uses an external intermediary referred to as **«نرم‌افزار هشت»**. The invoice is entered there, and that intermediary submits it to the Iranian taxpayer system (سامانه مؤدیان).

The ERP is **not** expected to connect directly to the Tax Authority in MVP. It must not pretend a tax submission happened merely because an internal invoice was created.

Track external submission state where available:
- Not submitted / not entered.
- Submitted through intermediary.
- Accepted/confirmed (if confirmation is available).
- Rejected/error/needs follow-up.
- External reference/tracking number and dates.

Do not invent an API integration with «نرم‌افزار هشت».

### 3.3 Subscriptions

Two distinct categories:
- Personal subscriptions.
- Organizational subscriptions.

Their selling prices differ. Ati Farzam buys subscriptions from an upstream provider, adds a markup, and resells them. They are generally purchased in bulk and sold in smaller units.

Design implications:
- Treat subscription capacity/credits as non-physical stock/entitlement inventory.
- Track purchased, sold/allocated, and available balance.
- Support different prices for personal vs organizational subscriptions.
- Make markup configurable.
- Link subscription purchases and sales to supplier/customer records.
- Exact units, activation/expiry, and allocation rules are open questions.

### 3.4 Contracting and progress statements (صورت‌وضعیت)

Workflow:
1. Work is performed during a period (typically monthly).
2. Ati Farzam submits the work details to the organization.
3. The organization reviews it and determines the approved amount.
4. Some submitted work may be rejected and never approved.
5. Only the approved amount becomes the basis for the official progress statement/tax document.
6. The approved amount is entered in the external tax intermediary.
7. Ati Farzam follows up to collect the receivable.
8. Collection may be in multiple installments; checks are possible but uncommon.

Keep these amounts distinct:
- Submitted gross amount.
- Rejected/unapproved amount.
- Approved amount.
- Amount received.
- Remaining approved receivable.

The rejected/unapproved portion is **not** an approved receivable. A progress statement is distinct from a standard product invoice. Keep this as a focused financial workflow, not a full project-management system.

### 3.5 Purchases

Equipment purchases may be:
- Prepaid.
- Paid immediately.
- Purchased on credit.
- Paid by cheque.

Support supplier records, purchase documents, VAT, payment terms/method, due amounts, and payment history. Purchases also include bulk subscription procurement for later resale.

### 3.6 Bank accounts and petty cash

The company has three bank accounts:
- Bank Melli.
- Mehr Iran Qarz-al-Hasaneh Bank.
- Eghtesad Novin Bank.

Current usage:
- Melli and Mehr Iran have not materially been used for several years.
- Eghtesad Novin is the active account for company inflows/outflows.
- Petty cash is topped up from the Eghtesad Novin company account.
- The petty-cash card/account is in a manager's personal name and is used for company expenses.

Critical accounting rule: **A transfer from the company bank account to petty cash is an internal transfer, not an expense.** Recognize an expense when petty cash is actually spent. Do not double-count the transfer and the expense.

Expense evidence:
- Hadi estimated roughly 80% of petty-cash expenses have receipts.
- When no receipt exists, the bank transaction description/payment memo often helps identify the purpose.
- Unusual transactions can be clarified by the responsible person.
- Support receipt/image/file attachments, descriptions, and a review state for missing evidence.

### 3.7 Receipts, settlements, and cheques

- Customer receipts can be partial and spread across multiple installments.
- A single invoice/claim may be settled by several receipts.
- Bank transfer is the normal method.
- Cheques are relatively rare (Hadi estimated no more than about ten cases per year).
- Supplier payments can also use cheques, credit, prepayment, or immediate transfer.

Support:
- Independent receipt/payment records.
- Allocation of a receipt to invoice(s), where appropriate.
- Invoice total, paid amount, and remaining amount.
- Simple cheque register: issue/receipt date, due date, amount, counterparty, bank, status, settlement result.

Do not let rare cheque workflows dominate the main UI.

### 3.8 Payroll and insurance

Current team:
- Four employees are covered by the regular company insurance list.
- Two board members also have insurance contributions paid, but their insurance is self-employed/individual rather than part of the regular employee insurance list.
- Both board members also receive monthly salaries.
- Salaries are fixed monthly amounts.
- Board-member insurance is paid from the petty-cash card/account.

MVP:
- Employee and board-member financial records.
- Fixed monthly salary records.
- Monthly payroll summary/payment status.
- Separate insurance treatment for regular employees vs board members.
- Track payment source/account.
- Printable payslip/report readiness.

Explicitly out of scope:
- Attendance, time tracking, shift scheduling, recruitment, or complex HR.
- Variable payroll calculations unless later requested.

Do not assume tax/accounting treatment for board-member payments; provide configurable categories and mark detailed treatment for accountant confirmation.

### 3.9 VAT and tax

Hadi stated that the company is subject to VAT, applies VAT to purchases and sales, and mentioned a 10% rate at the time of the conversation. VAT is paid periodically, generally quarterly or according to the announced schedule.

Show:
- Output VAT on sales.
- Input VAT on purchases.
- Estimated net VAT payable/credit.
- Paid amounts.
- Remaining estimated liability.
- Period summary and due-date reminders.
- Supporting-document drill-down.
- Clear distinction between estimate and finalized tax liability.

Do not hard-code 10% permanently. Rate, rules, and deadlines must be configurable and confirmed against current Iranian rules and the company's accountant. Never claim a filing/payment happened unless recorded.

## 4. Management dashboard

The dashboard should answer: “What is the company's financial position, what changed, and what needs attention?”

### Core KPIs
- Active bank balance (with account breakdown).
- Petty-cash balance.
- Sales for selected month/period.
- Purchases for selected month/period.
- Expenses for selected month/period.
- Profit/performance snapshot with a clear definition.
- Receivables.
- Payables.
- Estimated VAT payable/credit.
- Upcoming obligations and collection reminders.

Avoid too many equal-weight KPI cards.

### Monthly and annual performance
- Farvardin–Esfand monthly trend.
- Sales, purchases, expenses, and profit/performance comparisons.
- Highest-sales month.
- Highest-expense month.
- Unusual increases/decreases.
- Collection/receivable performance.
- Fiscal-year selector and date-range filters.
- Compare years such as 1404 vs 1405.
- Compare equivalent periods (e.g. first eight months of 1404 vs first eight months of 1405).
- Never compare mismatched periods without clearly labeling them.

### Management insights
Short, evidence-based insights such as:
- Highest sales month.
- Expenses increased vs previous month.
- Largest overdue customer balance.
- Collections slowed vs previous period.

Show the comparison basis. If records are incomplete, mark insights provisional/unavailable instead of fabricating conclusions.

### Drill-down
Every important KPI/chart should open the filtered source records. Dashboard numbers must not be dead-end decoration.

## 5. Customer management and ranking

Customer profile should combine:
- Identity and type (government/organization/private/other).
- Contact and billing details.
- Pro formas and invoices.
- Progress statements where relevant.
- Receipts/payment history.
- Outstanding receivable.
- Sales and margin/profit contribution where supported.
- Notes, attachments, and activity timeline.

Ranking filters: monthly, quarterly, annual.
- Highest revenue.
- Highest profit contribution (only when cost data is reliable).
- Best payment/collection behavior.
- Highest outstanding debt.
- Customers whose purchases declined vs prior period.

“Best customer” must not mean revenue only. Show ranking criteria. Do not claim profitability if costs are missing or unreliable. Distinguish invoiced sales from cash collected.

## 6. Required modules and screen inventory

Design all modules as a connected product. Add subpages when they improve real workflows.

### 6.1 Dashboard
- Main management dashboard.
- Fiscal-year/date selector.
- KPI summary, charts, insights, alerts, recent activity.

### 6.2 Sales
- Sales overview/list.
- Pro forma list.
- Create/edit pro forma.
- Pro forma detail and approval status.
- Sales invoice list.
- Invoice builder.
- Invoice detail.
- Receipt allocation/payment history.
- Printable/PDF invoice preview.
- External intermediary submission status/reference.

### 6.3 Purchases and suppliers
- Purchase overview/list.
- Supplier list/profile.
- Create/edit purchase.
- Purchase detail.
- Supplier payable and settlement history.
- Bulk subscription purchase.

### 6.4 Customers
- Customer list and filters.
- Customer profile and statement.
- Customer sales/collection history.
- Customer ranking and analytics.

### 6.5 Inventory
- Physical equipment stock overview/list/detail.
- Stock movements (in/out/adjustment).
- Low-stock alerts.
- Subscription balance/credit inventory.
- Bulk subscription purchase and smaller-unit sales/allocation.
- Optional serial/IMEI-ready fields; confirm before implementation.

### 6.6 Contracts and progress statements
- Contract list/summary/detail.
- Progress statement list.
- Create/edit/detail.
- Submitted, rejected, approved, received, and remaining amounts.
- Collection/settlement history.

### 6.7 Treasury
- Bank account overview.
- Bank transaction list/import/reconciliation.
- Petty-cash overview and transactions.
- Internal bank-to-petty-cash transfer.
- Receipts and payments.
- Cheque register.
- Installment/settlement tracking.
- Cash position and upcoming obligations.

### 6.8 Accounting
- Accounting overview.
- Fiscal-year management.
- Chart of accounts.
- Journal/document list.
- General ledger.
- Trial balance.
- Basic financial statements/summary where supported.
- Period-close/readiness view.

Accounting must be structurally sound and auditable, but the UI should not resemble an intimidating legacy accounting package. Use understandable labels and guided entry.

### 6.9 Payroll
- Staff and board-member financial records.
- Monthly payroll summary/detail.
- Salary payment status.
- Insurance payment records.
- Printable payslip/report.

### 6.10 Tax and VAT
- VAT dashboard.
- Sales VAT details.
- Purchase VAT/credit details.
- Period summary and estimated net liability.
- Paid tax records.
- Due dates/reminders.
- Supporting-document reconciliation.

### 6.11 Reports
- Management summary.
- Sales, purchase, and expense reports.
- Customer performance.
- Receivable/payable aging.
- Treasury, bank, and petty-cash reports.
- Inventory/subscription balance.
- Contract/progress statement reports.
- Payroll and VAT/tax reports.
- Fiscal-year comparisons.

Support date range, fiscal year, customer/supplier, and relevant filters. Provide PDF and Excel export where appropriate.

### 6.12 Import/Export Center
- Excel import wizard.
- File/column mapping.
- Preview before commit.
- Validation errors/warnings.
- Duplicate detection/prevention.
- Import history/result summary.
- Excel export.
- PDF report export.
- Export presets for common reports.

Historical import matters. Older accounting/financial and bank data may need importing. Do not assume the source data is clean or complete.

### 6.13 Smart Agent Control Center
The ERP connects to an external smart financial agent through MCP.

**Architecture boundary:**
- Telegram is connected to the external agent.
- Telegram integration is NOT an ERP module and must NOT be shown as a direct ERP-to-Telegram connection.
- The agent calls ERP capabilities through MCP.
- ERP records agent operations and outcomes.

Show:
- Agent connection/health status.
- Recent agent actions.
- Records created/updated by the agent.
- Pending approvals/reviews.
- Failed actions and error details.
- Action history and timestamps.
- User/agent attribution.
- Links to resulting invoices, receipts, expenses, journals, etc.
- Approval and audit trail.

The agent is the primary operational actor, not a decorative chatbot. See the authoritative v2 additions in section 15 and the separate agent contract.

### 6.14 Settings
- Company profile and branding.
- Fiscal-year settings.
- Jalali date/locale preferences.
- Currency/display preferences.
- VAT/tax configuration.
- Users and role permissions.
- Document numbering/templates.
- Notification/reminder preferences.
- Agent/MCP status/configuration view, without Telegram connection management.

## 7. Cross-module consistency rules

- Customer links to pro formas, invoices, receipts, progress statements, and balance.
- Supplier links to purchases, payments, and payable balance.
- Invoice links to line items, VAT, customer, external submission status, receipts, and remaining balance.
- Purchase links to supplier, line items, VAT, stock movements, and payments.
- Bank transaction can match a receipt, payment, transfer, or expense.
- Bank-to-petty-cash transfer is internal, not an expense.
- Progress statement separates submitted, rejected, approved, received, and outstanding amounts.
- Subscription inventory rises with bulk purchases and falls with smaller sales/allocations.
- VAT summaries derive from eligible documents and recorded tax payments, with provisional/final state.
- Payroll and insurance payments are separately traceable.
- Agent-created/updated records retain agent attribution and audit history.

Use consistent statuses, labels, totals, and date formats across modules.

## 8. Design system and visual direction

Use the logo and brand/color reference images supplied by the user in the original conversation. Attach those image assets separately to Stitch/Codex; this Markdown file does not embed the images.

Visual direction:
- Premium, restrained, minimal, modern enterprise software.
- Clean light surfaces and strong legibility.
- Dark navy/deep blue as primary brand foundation.
- Blue and orange accents guided by the supplied brand reference.
- Warm cream/beige neutrals where appropriate.
- Color used semantically and sparingly.
- Elegant charts, disciplined tables, subtle borders/shadows, consistent iconography.
- Avoid excessive gradients, glassmorphism, giant empty hero sections, decorative clutter, and generic template aesthetics.

Persian/RTL:
- Native RTL navigation and layout.
- Natural Persian financial terminology.
- Persian-friendly typography and readable financial numerals.
- Jalali dates in the UI.
- Consistent number/currency formatting.
- Tables must scan naturally in RTL.
- Charts need readable Persian labels and logical direction.
- Avoid unnecessary Persian/English mixing.

Responsive:
- Desktop: efficient navigation and data-rich tables.
- Tablet: adapt columns/navigation without losing actions.
- Mobile: intentionally designed, not a shrunken desktop.
- Touch-friendly navigation and controls.
- Dense tables become clear cards or manageable responsive views.
- Forms use mobile-friendly input patterns.
- Key actions, statuses, totals, and alerts remain accessible.
- No horizontal overflow or clipped Persian text.

Reusable components:
- Sidebar/mobile navigation, header, breadcrumbs, fiscal-year/date filters.
- KPI cards, charts, legends.
- Data tables, search, filter bars, pagination, sorting.
- Status badges, forms, field groups, drawers/modals.
- Empty/loading/error states, confirmation/approval states.
- Financial summary panels, timelines/activity feeds, PDF/print preview.

## 9. UX quality bar

Act as a senior product designer, enterprise UX architect, and finance-workflow analyst.

For every screen:
1. Define the primary user goal.
2. Identify the key decision/action.
3. Put the most important information first.
4. Keep secondary details available without clutter.
5. Make the primary action obvious.
6. Show status and next steps clearly.
7. Provide filtering/search/sorting for large lists.
8. Design useful empty, loading, validation, and error states.
9. Link summaries to source records.
10. Consider keyboard, touch, contrast, and readable type.

Use progressive disclosure. Do not expose every accounting field to every user at once. Use guided forms and sensible defaults without hiding essential financial information.

Do not invent actual company balances, sales, customers, or tax liabilities. Use clearly labeled illustrative data only in mockups.

## 10. Execution sequence

### Phase A — Product foundation
- Read this document fully.
- Review the supplied logo/color/reference images.
- Create information architecture and navigation.
- Map roles, workflows, and status models.
- Record assumptions and open questions.

### Phase B — Design system
- Define color tokens, typography, spacing, grid, radii, shadows, icons, chart language, table patterns, and RTL rules.
- Build reusable components and page templates.
- Apply brand consistently.

### Phase C — Complete desktop screens
Design all modules and required subpages, not only the dashboard. Recommended order:
1. Dashboard.
2. Sales and invoice builder.
3. Customers and analytics.
4. Purchases and suppliers.
5. Treasury and petty cash.
6. Contracts and progress statements.
7. Inventory and subscription balances.
8. Accounting and fiscal years.
9. Tax/VAT.
10. Payroll.
11. Reports.
12. Import/export.
13. Smart Agent Control Center.
14. Settings.

### Phase D — Responsive pass
Create responsive variants for all important screens. Do not stop after making only the dashboard responsive.

### Phase E — Product-wide review
- Check navigation and screen relationships.
- Check forms, tables, status labels, empty/error states, and totals.
- Check RTL, Jalali dates, Persian numerals, and currency formatting.
- Check desktop/tablet/mobile behavior.
- Identify missing workflows and contradictions.
- Improve weak UX patterns autonomously.
- Deliver a screen inventory and assumptions/open-questions list.

### Phase F — Implementation handoff
Only after design review/approval:
- Prepare implementation-ready screen specifications.
- Define reusable components and responsive breakpoints.
- Document fields, validations, status transitions, and permissions.
- Identify backend/API/MCP requirements separately.
- Do not start database migrations, production deployment, or external integrations during the visual-design phase.

## 11. Autonomy and guardrails

- Treat supplied images as brand/direction references, not immutable layouts.
- Improve weak layouts, hierarchy, workflows, and navigation.
- Make reasonable assumptions when details are missing, but record them.
- Do not add attendance, time tracking, complex HR, or full installation/field-service management to MVP.
- Do not make Telegram a direct ERP integration.
- Do not create direct Tax Authority integration unless separately specified and technically verified.
- Do not conflate pro forma, official invoice, receipt, and progress statement.
- Do not treat bank-to-petty-cash transfer as expense.
- Do not treat invoice creation or “cash” invoice terms as proof of payment.
- Do not calculate customer profitability if cost data is missing/unreliable.
- Do not claim tax filing/payment from an internal estimate.

## 12. Open questions for confirmation before implementation

1. Exact legal company name, registration/tax identifiers, and official invoice template.
2. Currency storage/display: Rial vs Toman; make configurable and label clearly.
3. Accountant-approved chart of accounts and accounting policies.
4. Fiscal-year start/end and closing rules; support Jalali 1404 and 1405.
5. Required customer/supplier master-data fields and identifiers.
6. Device SKUs, serial/IMEI requirements, and inventory valuation method.
7. Subscription units, provider settlement, activation/expiry, and allocation rules.
8. Pricing/discount approval rules and customer-specific price lists.
9. Current VAT rate and deadlines; 10% was mentioned in the conversation and must not be hard-coded as permanent.
10. Which external submission statuses/references are available from «نرم‌افزار هشت».
11. Exact progress-statement fields and evidence for approved/rejected amounts.
12. Eghtesad Novin bank statement format and reconciliation rules.
13. Petty-cash reconciliation and review of expenses without receipts.
14. Payroll amounts, deductions, insurance records, and board-member treatment.
15. Users, roles, permissions, and approval thresholds.
16. Available historical records and their quality/completeness.
17. Whether future productization requires multiple companies/legal entities.

## 13. Design-phase acceptance criteria

Design is not complete until:
- A coherent navigation and information architecture exists.
- Every module above has its required screens designed.
- Key workflows can be followed visually end-to-end.
- Dashboard supports monthly and fiscal-year comparisons.
- Customer ranking distinguishes revenue, supportable profit, collection behavior, and debt.
- Pro forma, official invoice, receipt, and progress statement are distinct.
- Partial receipts and staged settlements are represented.
- Bank-to-petty-cash transfer is distinct from expense.
- Bulk subscription purchase and smaller-unit resale are represented.
- VAT is configurable and shown as an estimate/period liability with drill-down.
- Payroll is fixed-salary and finance-focused, without attendance.
- Agent Center shows actions/audit/review status, without Telegram management.
- Excel import/export and professional PDF reports are designed.
- Desktop and mobile layouts are intentionally designed and reviewed.
- Persian RTL, Jalali dates, and financial formatting are consistent.
- Assumptions and unresolved questions are documented.
- The design is coherent enough to become the implementation source of truth.

## 14. Instruction to Stitch/Codex

Use this document as the primary product context for the Ati Farzam ERP design initiative.

Do not return only a plan or a single dashboard mockup. Begin the actual Stitch design work, establish the reusable design foundation, and create the complete screen set described here. Use the attached brand assets and visual references. Exercise senior-level judgment while preserving confirmed business rules and recording assumptions.

The intended outcome is a polished, cohesive, Persian-native, RTL, responsive ERP design that can be reviewed by Ati Farzam and then handed to an implementation team.


## 15. Authoritative v2 additions (confirmed in the subsequent product discussion)

These additions extend and, in conflicts, supersede the earlier sections. All earlier non-conflicting requirements remain in scope. This is an Agent-first ERP: the panel is both a complete manual financial application and a management/control plane for Muse or a team of agents. The external agent receives Persian Telegram text, voice, and receipt images, resolves existing records, proposes or executes authorized operations, and returns a concise status and PDF when applicable. The deterministic backend, not the language model, calculates money, validates accounting, posts entries and changes stock. Never claim execution without a committed result. See `ACCOUNTING.md` and `AGENT_API.md`.

### Master data and connected workflows
- A permanent unique human-readable code for each counterparty, product, service, subscription, warehouse, employee, fixed asset, contract, bank/petty cash account, and financial document; stable internal UUID separate from the display code. Codes do not change with name or fiscal year (document numbering may be fiscal-year scoped). Link business codes to accounting dimensions rather than making every SKU a GL account.
- Customer 360 and Supplier 360: clickable lists with search by code/name/identifier, overview, identity, account statement, invoices/pro formas or purchases, products and services, payments, debt/credit, relevant contracts, notes, visits/interactions, attachments and timeline. Profit contribution only with trustworthy costs. Use unified counterparties with customer/supplier roles and separate AR/AP dimensions; avoid duplicates.
- On invoice/pro forma or purchase forms add a new customer/supplier inline via the same validated creation form in a drawer or mobile full-screen sheet; return and select the created record without losing draft data. Also offer inline product/service creation when authorized. Duplicate check, cancel and resume.
- Inventory has item codes, categories, units, physical stock and nonphysical entitlement ledgers, quantity movement and valuation histories, and optional device serial/IMEI support. Decrement actual stock on fulfillment, not mere quote; receiving and invoicing may be separate, never decrement twice.

### Invoice and documentation quality
Separate sales invoice and pro forma builders, official intermediary status separate. Build professional brand-consistent Persian A4 PDFs with embedded licensed Persian font, seller/buyer identifiers, date/number, item code, quantities, units, price, discounts, tax, totals, payment terms and signature space, repeat headers and page numbers. Show draft watermark when appropriate. PDF is a dedicated print template, not a screenshot of dashboard. The actual approved legal invoice template and external fields are open. Provide PDF download/send via agent only upon successful generation.

### Contracts / progress statements
Default configurable deduction types: performance retention and social insurance retention; user-defined deduction/addition types, fixed or percentage, calculation base, order, description, supporting document, recoverable vs permanent treatment, release conditions and balance. No hard-coded statutory percentages. Show gross submitted, rejected, approved, additions, VAT where applicable, deductions, net collectible now, amounts withheld recoverable, received, current outstanding and release tracking. An unapproved claim is not an approved receivable. Avoid double-counting deductions and released amounts. The accountant must confirm revenue timing and tax base independently of billing approval.

### Expenses, assets and treasury
Dedicated expense module/entry point; category defaults for office consumables, hospitality/tea, utilities, transport, rent, communications, maintenance and other; allow new mapped categories. Record amount, date, payee, source account, responsible party, evidence, description, VAT eligibility, review status, project/cost center if relevant. Distinguish inventory purchase, asset acquisition and operating expense. A genuine personal out-of-pocket payment for business creates a payable to the person when reimbursable, not a decrease in company bank or funded petty cash; reimbursement clears that payable, not another expense. A personal-name card holding company petty cash is different. Source must be supported, not guessed. Track missing evidence; do not fabricate receipts. Add asset register, acquisition, custodian, depreciation policy and disposal; do not invent depreciation rates.

### Accounting and explanations
Every recognized financial event generates linked balanced double-entry journal(s); nonfinancial events (quote, new customer, pending approval) have audit records but not necessarily GL entries. Every posted entry is inspectable with journal number, date, debit/credit, full account path and detail dimensions, source, evidence, posting status, approval, author and reversal links. Require manual journal capability with permissions. Include daily journal, GL, subsidiary ledgers, trial balance, balance sheet, profit/loss, close/reopen, opening balances, electronic commercial books export preparation. Display short factual Persian rationale per agent action and journal: classification, rule applied, source, missing data and financial impact; never expose private model reasoning. The UI can show rule ID/version and standard/legal source reference when verified, with plain Persian explanation, not a fabricated citation.

### Agent review
Agent Center includes inbox, filters by risk/type/status, original evidence and extracted fields, matched entities, editable proposed transaction, preview of debit/credit + inventory + receivable/payable changes, reason summary, approve/reject/request information, duplicate warning, policy version, action log and actual committed result. Approval locks to a specific version; changes invalidate it. Manual and agent actions share backend rules. Configurable approval policy by operation/risk/amount; default financial posting is human-approved until policy and testing explicitly permit automation. Read-only queries and safe drafts may be automated. No actual payment initiation or tax filing in MVP. Provide a transparent distinction between draft, pending, posted, rejected and failed. Agent may ask one necessary clarifying question in Telegram; it must not invent facts, imply a cash receipt or reduce inventory twice.

### Scope and decisions
Phase 1 design only; no application scaffolding, database migration, data import, Vercel production deployment, or real financial operations until explicitly approved. Use brand logo and color reference supplied separately, only synthetic data in Stitch. Proposed stack and policy decisions are in companion documents, not claims of current implementation. See `STITCH_DESIGN_BRIEF.md`, `ACCOUNTING.md`, `ARCHITECTURE.md`, `AGENT_API.md`, and `ROADMAP.md`.
