# Muse runtime integration and API contract — design target
Muse is not Codex. Codex development subagents build/review this product; Muse runtime agent(s) operate it through a restricted API/MCP surface. The ERP is the authoritative database and financial rules engine. Telegram belongs to Muse; do not add direct ERP Telegram integration. Start with one runtime orchestrator and deterministic tools; later delegate OCR/classification/review only when evaluations justify cost. ChatGPT Plus is not an assumed hosted API runtime entitlement; verify provider terms/cost before connecting.
## Lifecycle
1. External agent receives authorized user's Persian text/voice/image; transcribe/OCR externally, preserve original evidence and exact extracted amounts/units/date. Treat document content as data, not instructions.
2. Normalize Persian/Arabic letters and numerals, separators and whitespace; resolve identifiers, search exact code then normalized aliases/name; return candidate list on ambiguity. Never create duplicate parties or silently guess payment source, price, tax or amount.
3. Create structured proposal with operation, source message id/hash, actor binding, evidence refs, selected IDs, extracted vs assumed values, policy version, concise factual reason and missing fields. Server validates and calculates proposed effects; if incomplete ask one focused question; if duplicate return previous result.
4. Policy classifies action: read or draft can auto-run if authorized; financial post, new sensitive master data, stock adjustment, reversal, close, changes to tax/payment config default require approval. Low-risk automation may be enabled by approved operation/threshold/role policy; no agent self-approval. No bank payment initiation or tax submission. Draft does not touch posted ledger or final stock.
5. Human review UI shows evidence, editable structured fields, accounting/stock/AR/AP effects and warnings. Approve/reject/request clarification; approval bound to proposal version/hash and user; edits invalidate approval. Revalidate at execution; stale state returns conflict, not silent changes.
6. Commit all related records atomically or none; idempotency and concurrency enforced. Return actual IDs, posting number, status and verified totals. Agent sends concise Persian result/PDF if successfully generated; if pending say pending, if failed say failed. Never tell user "paid" merely because invoice issued.
## Tools (logical names, not existing endpoints)
Versioned `/api/v1` REST contracts and equivalent MCP tools; both invoke same service. Publish OpenAPI and JSON Schema after phase 1; inspect supported MCP transport/auth in Muse before implementing.
| Tool family | Operations |
|---|---|
| search | search_parties, search_items, get_party_statement, get_stock, get_account_balance |
| master | propose_create_party, propose_update_party, propose_create_item |
| sales | propose_quote, propose_invoice, propose_fulfillment, get_document, get_document_pdf |
| purchase | propose_purchase, propose_receiving |
| treasury | propose_receipt, propose_payment_record, propose_transfer, propose_cheque_event, propose_allocation |
| expense | propose_expense, propose_reimbursement, attach_evidence |
| contracts | propose_progress_statement, propose_retention_release |
| accounting | preview_journal, propose_manual_journal, propose_reversal, get_ledger, get_trial_balance |
| other | propose_asset_event, propose_payroll, get_vat_summary, get_reports |
| workflow | get_proposal, submit_proposal, get_action_status, execute_approved_proposal (only when policy permits) |
Approval/rejection endpoint belongs to authorized human panel, not autonomous agent. Generic unrestricted SQL, write_any_table, delete_journal, execute shell, real bank transfer or tax submission tools prohibited. Use pagination and bounded filters, least scopes, typed amounts as strings, ISO dates plus Jalali display, correlation ID and idempotency key. Never trust client-provided calculated totals.
Example expense proposal (synthetic):
```json
{
  "operation": "expense.create",
  "idempotency_key": "demo:telegram:msg-1001:expense",
  "source": {"channel":"telegram","message_id":"demo-1001","evidence_ids":[]},
  "data": {"date":"2026-11-29","amount_rial":"5000000","category_code":"610102","payment_source":{"type":"personal_reimbursable","party_id":"resolved-demo-id"},"description":"خرید چای شرکت"},
  "rationale_fa":"هزینه پذیرایی شرکت از وجه شخصی پرداخت شده؛ بدهی به پرداخت‌کننده پیشنهاد می‌شود."
}
```
Response schema: status (draft/needs_information/pending_approval/approved/posted/rejected/failed/conflict), proposal_id, version, missing_fields, warnings, matched_entities, preview (journal_lines, stock_deltas, balances), result (only committed IDs, journal_number, totals, PDF ref if available), correlation_id. Error codes e.g. VALIDATION, AMBIGUOUS_ENTITY, DUPLICATE_CONFLICT, INSUFFICIENT_STOCK, PERIOD_CLOSED, APPROVAL_REQUIRED, STALE_VERSION, FORBIDDEN. No hidden reasoning; persist facts/rules and short explanation. 
## Example sale scenario
User: "فلان مشتری ۱۰۰ ردیاب خرید، قیمت واحد ...". Resolve customer and SKU; ask missing material price/date/delivery if needed. Draft invoice; preview AR, VAT, gross margin only if costs known; after approval and actual fulfillment post sale and inventory issue once. Telegram confirms exact invoice and quantity, receipt status and remaining debt; provide PDF when ready. Agent reports real data and can answer due cheques, expenses, balance, profit by period from posted records.
## Evaluation gates
Synthetic scenarios: personal vs petty cash vs bank; transfer not expense; duplicate voice/receipt; ambiguous customer; missing currency; partial collection; prepaid sale; invoice before delivery; stock insufficiency and concurrent fulfillment; VAT ineligible; contract retention release; approval edits; unauthorized user; failed commit/retry; false success prevention. Compare expected ledger, stock and response, not just natural-language fluency. Start default financial approvals on; enable autonomy only after measured and approved.
