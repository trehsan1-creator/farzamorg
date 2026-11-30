# Architecture decision record — proposed MVP
## Decisions and rationale
A modular monolith is faster and safer than microservices for one company and a small team. Use Next.js App Router / TypeScript strict on Vercel (Node runtime for server routes), React, Tailwind CSS, shadcn/ui or accessible primitives, TanStack Table, React Hook Form + Zod, Recharts or equivalent, pnpm lockfile. Choose current mutually compatible stable versions and pin after checking docs; no extra framework solely for fashion. Next.js route handlers provide versioned REST API and MCP transport adapter; shared server-only domain functions enforce policy. Supabase PostgreSQL is authoritative, Supabase Auth handles sessions and invitations, private Storage for evidence/PDF. Use SQL migrations + generated types and transaction-oriented SQL/RPC for multi-record posts. No client writes to financial ledger, no separate agent DB, no ORM needed initially. GitHub private repo, reviewed branches, Vercel preview and production separately, separate test/prod Supabase. No live data in Stitch or preview. Confirm lawful data residency/processing and vendor access before production; if required, use local infrastructure instead.
```mermaid
flowchart TD
  H[Human / Persian RTL web] --> W[Next.js UI and server routes]
  T[Telegram] <--> M[Muse external agent]
  M <--> A[Authenticated MCP adapter]
  A --> D[Shared domain service and approval policy]
  W --> D
  D --> P[Postgres atomic posting / RLS]
  D --> S[Private storage / PDF]
  P --> R[Ledger and read models]
  R --> W
  R --> A
```
Agent runtime stays outside Vercel; HTTP bounded calls, no long-running agent loops in serverless requests. For later async PDF/import jobs use persisted job/outbox + bounded worker, retries, dead-letter state; choose worker only if measured need. Use Streamable HTTP MCP SDK/version validated against Muse, adapter only. UI calls server routes or server actions backed by same service; do not duplicate accounting logic. Service credentials stored in secret manager, not repo, no public service role. External agent uses scoped identity/token (OAuth if compatible, otherwise revocable high-entropy hashed token, expiry and rotation); user identity propagated through trusted binding, not self-asserted. API rates and limits enforced.
## Data model (logical, not executed migrations)
All business records UUID PK, company_id (single company MVP), created_at/updated_at where mutable, creator/actor; finance records date, fiscal_year_id, source linkage, immutable version. FKs include company consistency; indexes on dates, statuses, normalized search, external references; unique business codes within company.
| Domain | Tables and core relationships |
|---|---|
| Identity | companies, profiles, memberships, roles/permissions, agent_principals, scoped credentials (hashed), agent_user_bindings |
| Setup | fiscal_years, accounting_periods, sequences, policy_versions, tax_rules, currencies/display config, cost_centers |
| Master | parties, party_roles, contacts, party_aliases, items, item_categories, units, warehouses, bank_accounts, petty_cash_funds, employees, fixed_assets |
| Sales | quotes + lines, sales_invoices + lines, fulfillment + lines, invoice_external_submissions |
| Purchase | purchase_orders (if needed), purchase_bills + lines, goods_receipts + lines |
| Stock | stock_movements, stock_cost_snapshots, stock_balance read model, serials, subscription_batches/allocations |
| Contracts | contracts, progress_statements + lines, deduction_types, statement_adjustments, retention_balances/releases |
| Treasury | receipts, payments, allocation records (FK target type via validated subtype), bank_transactions, reconciliations, transfers, cheques + events |
| Expense | expenses, expense_categories, reimbursements and allocations, evidence links |
| Accounting | accounts (parent/level/posting), journal_entries, journal_lines, journal_line_dimensions, posting_rules, source_events, closing_runs, opening_balance references |
| Assets/payroll | asset_events/depreciation_runs, payroll_runs + lines, insurance_obligations |
| Tax | VAT facts linked to invoices/entries, VAT periods, tax payments, export runs |
| Agent/import | agent_requests, agent_actions, proposals + versions, approvals, audit_events, idempotency_keys, attachments, import_batches/rows, outbox_jobs |
Use appropriate exact numeric types and typed statuses; ledger reports derive from posted entries; stock from movements; cached balances rebuildable. Evidence has checksum, MIME type, retention class, owner and private object path. Data retention is an explicit policy. Use no polymorphic unchecked references: typed links or checked entity registry. Dates stored PostgreSQL date (civil Gregorian) / timestamptz UTC, convert Jalali in UI, Asia/Tehran for business day; test leap years and fiscal boundaries.
## Security and delivery
RLS and grants deny by default on exposed tables, verify authorization per company, role and resource; private schema for internal writes, no browser/agent generic SQL or service key. Validate claims server-side; do not use user-editable metadata for roles. Private Storage signed links only, scope and expire; scan/limit uploads, do not treat document text as instructions. Audit actor/source/time/change and correlation ID; redact secrets and sensitive content from logs. Separate human approval from agent identity. Use parameterized SQL, CSRF protection where cookie sessions, rate limiting, and security review. Preserve backups and test recovery. Migrations staged backward compatible, review before production; never destructive reset or overwrite existing DB.
## Tests and observability
Unit tests exact totals/rounding, posting templates, Jalali dates, deduction bases; DB integration tests concurrency, rollback, duplicate event, period locks, RLS and permissions, reversal, allocations and stock; Playwright user flows and RTL mobile. Use Vitest, pgTAP or DB test harness, Playwright. PDF test Persian rendering, embedded font, page breaks and total match; evaluate HTML/CSS print vs server renderer on Vercel in a spike, use browser print preview fallback; do not promise PDF attachment until tested. Structured logs, correlation IDs, redacted errors and health endpoint. GitHub checks lint/typecheck/unit/integration/build; preview smoke test; approval gates before production, rollback app plus forward-safe schema plan. Never run destructive database rollback automatically.
## References for implementation
Check current docs at https://supabase.com/docs, https://supabase.com/changelog, https://vercel.com/docs, https://nextjs.org/docs, https://modelcontextprotocol.io/ and https://developers.openai.com/codex/. These are verification starting points, not evidence that deployment or integration has been tested.
