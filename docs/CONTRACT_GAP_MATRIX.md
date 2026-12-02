# FARZAM ERP — Contract and module gap matrix

## Purpose

This is the implementation gate for the Agentic ERP MVP. It distinguishes a visible route from a usable workflow. A route is not considered complete until its user flow, typed data contract, database policy, and agent equivalent are verified.

## Current baseline (version 1.0.2)

| Area | Visible route | Current state | MVP acceptance gate | Priority |
|---|---|---|---|---|
| Dashboard | `dashboard` | Implemented with synthetic selectors and responsive shell | KPI definitions, period basis, empty/error states, mobile and RTL regression | P0 |
| Sales / invoices | `invoices` | Partial frontend reference flow; synthetic data | Pro forma vs invoice, delivery, payment allocation, VAT, A4 PDF, agent proposal parity | P0 |
| Agent Center | `ai-agent` | Placeholder route | Proposal inbox, evidence, extracted fields, effects preview, approve/reject/clarification, audit | P0 |
| Customers / parties | `customers` | Placeholder route | Unified party search, stable code, 360 view, AR/AP, duplicate handling, inline creation | P0 |
| Purchasing / vendors | `purchasing` | Placeholder route | Purchase proposal, vendor 360, receiving, payable effects, evidence | P1 |
| Inventory / items | `inventory` | Placeholder route | Item code, stock ledger, receiving/fulfillment separation, valuation history | P1 |
| Contracts / progress | `contracts` | Placeholder route | Progress statement, configurable deductions, approval and release tracking | P1 |
| Treasury / cash | `treasury` | Placeholder route | Bank/cash accounts, receipts/payments, allocation, cheques, internal transfer rule | P1 |
| Expenses / petty cash | `expenses` | Placeholder route | Evidence, reimbursement, source account, review state, no double-counted transfer | P1 |
| General ledger | `accounting` | Placeholder route | Balanced journals, dimensions, GL, trial balance, reversals, close controls | P1 |
| VAT / tax | `tax` | Placeholder route | Input/output VAT, configurable rules, estimate vs finalized liability, reminders | P1 |
| Reports | `reports` | Placeholder route | Evidence-linked reports, matched-period comparisons, export readiness | P2 |
| Settings | `settings` | Placeholder route | Fiscal years, roles, policy configuration, integration health | P2 |

## Agent/MCP contract gate

The human UI and Agent must call the same deterministic domain services. The Agent surface is not allowed to write arbitrary tables or calculate final money client-side.

1. **Input:** Persian text, voice transcript, or image evidence is preserved with source and correlation IDs.
2. **Resolution:** exact code first, then normalized aliases; ambiguity returns candidates or one focused clarification.
3. **Proposal:** typed operation, extracted vs assumed values, policy version, evidence, idempotency key and factual rationale.
4. **Preview:** journal lines, stock deltas, AR/AP and VAT effects are calculated by the server domain service.
5. **Approval:** financial posting, stock changes, sensitive master data and reversals require human approval by default. Approval binds to proposal version/hash.
6. **Commit:** revalidate and commit related records atomically or return a typed conflict/failure. Never report success before committed IDs exist.
7. **Result:** return status, proposal ID/version, actual result IDs, posting number, totals and PDF reference when generated.

## Current known gaps

- The current `api/v1/agent/manifest` is metadata, not a complete MCP transport or tool server.
- The current health route is not yet a full database health probe.
- Typed party and sales-document adapters are not yet wired to the browser selectors.
- The first backend phase must resolve service boundaries, scoped credentials, idempotency, approval locks and RLS before enabling writes.
- `private.sales_document_sequences` requires an RLS/security review before any production write path.

## Definition of done for the next slice

A slice can ship only when its UI route, synthetic scenario, typed contract, server policy, Agent equivalent, build/typecheck, and user-path verification all pass. If any part is missing, the slice remains explicitly marked partial.
