# Accounting engine specification — proposed policy baseline
Not a legal opinion or certified chart. Before production, accountant validates chart, recognition, VAT, deductible costs, inventory valuation, payroll and closing. Keep policy versions and effective dates. Distinguish business rule, accounting standard, tax rule, and engineering control. Candidate legal references for later verification: Iranian Direct Taxes Act Art. 95 and implementing regulation (books/evidence), Arts. 147–148 (deductibility), VAT law, taxpayer system/e-invoice law, Social Security Act Art. 38 where applicable. Verify current texts/official electronic books template with tax authority; do not embed rates or claim compliance. Consult Iranian Accounting Standards for presentation, inventories, fixed assets and revenue from contracts (including effective dates). No legal citation in UI unless verified.
## Chart of accounts (illustrative, owner/accountant approval required)
Use group / GL (کل) / subaccount (معین) / floating detail (تفصیلی) dimensions. Stable UUID, unique code, parent, type, normal side, posting_allowed, active, version and effective dates. Only leaf posting accounts. Detail dimension party, bank, contract, employee, warehouse/cost center where appropriate, not a separate GL for each item. Example:
| Group | GL | Posting subaccounts / examples |
|---|---|---|
| 1 Assets | 1100 cash | 110101 bank; 110102 petty cash; 110103 cash |
| 1 Assets | 1200 receivables | 120101 trade AR; 120102 retention receivable; 120103 advances; 120104 notes receivable |
| 1 Assets | 1300 inventory | 130101 trackers; 130102 accessories; 130103 subscription credits if accounting policy permits |
| 1 Assets | 1400 tax/prepayments | 140101 eligible input VAT; 140102 prepaid expenses |
| 1 Assets | 1500 fixed assets | 150101 office equipment; 150102 accumulated depreciation (credit-normal) |
| 2 Liabilities | 2100 payables | 210101 trade AP; 210102 staff/owner reimbursement; 210103 notes payable |
| 2 Liabilities | 2200 taxes/payroll | 220101 output VAT; 220102 net VAT payable; 220103 payroll payable; 220104 insurance payable |
| 2 Liabilities | 2300 other | 230101 customer advances; 230102 deferred revenue if applicable |
| 3 Equity | 3100 capital | 310101 capital; 310102 retained earnings |
| 4 Revenue | 4100 sales | 410101 devices; 410102 subscriptions; 410103 contract services; 410104 returns/discounts (contra) |
| 5 COGS | 5100 cost | 510101 devices; 510102 subscriptions; 510103 contract direct costs |
| 6 Expenses | 6100 operating | 610101 office consumables; 610102 hospitality; 610103 utilities; 610104 transport; 610105 rent; 610106 communications; 610107 maintenance; 610108 payroll; 610109 insurance; 610110 depreciation |
| 7 Other | 7100 other | 710101 other income; 710102 other expense; 710103 income tax expense |
Business code examples CUS-000001, SUP-000001 (role codes can reference same party), SKU-000001, SVC-000001, SUB-000001, AST-000001, CTR-000001; journal JRN-1405-000001. Allocate sequence atomically; codes never reused, distinct internal UUID. No required statutory account-code format is asserted.
## Posting templates (D = debit; C = credit)
Amounts illustrative, taxes omitted unless noted. All depend on actual event and approved mapping.
| Event | Debit | Credit |
|---|---|---|
| Credit sale, recognized | AR gross | revenue net + output VAT |
| Fulfill physical sale when recognition conditions met | COGS | inventory |
| Receive stock / supplier bill (simplified simultaneous) | inventory + eligible input VAT | AP or bank if actually paid |
| Supplier settlement | AP | bank |
| Customer receipt against invoice | bank | AR |
| Unallocated advance from customer | bank | customer advances |
| Bank to funded petty cash | petty cash | bank |
| Tea paid from petty cash | hospitality expense | petty cash |
| Business tea paid personally, reimbursable | hospitality expense | payable to person |
| Reimburse person | payable to person | bank |
| Equipment for own use | fixed assets (+ eligible VAT) | bank/AP |
| Depreciation | depreciation expense | accumulated depreciation |
| Payroll accrual | payroll expense | payroll/withholding payables |
| Payroll settlement | payroll payable | bank |
| Approved claim recognition | AR (or contract asset reclassification under approved policy) | recognized revenue and VAT as applicable; never double recognize previously accrued revenue |
| Recoverable retention withheld | retention receivable | current AR |
| Retention release/collection | current AR or bank | retention receivable (then settle AR if applicable) |
| Cheque received | notes receivable | AR; on clearing D bank C notes receivable |
| Cheque issued against AP | AP | notes payable; on clearing D notes payable C bank |
| VAT settlement | net VAT payable | bank |
| Quote or new master data | no GL | no GL |
If receipt precedes recognition, use appropriate advance; if bill/receipt separate, use approved goods-received-not-invoiced clearing. Returns and cancellations use linked reversals or credit notes and reverse stock only when physically returned. Bounced cheque reverses appropriate settlement; not a second expense. No duplicate journal when linking payment or fulfillment. Permanent deductions and contract accounting require explicit mapping; do not classify every withholding as expense. Social insurance retention release depends on verified terms.
## Algorithms and invariants
- Exact money: canonical whole Rial (IRR) stored as numeric(24,0) or equivalent exact integer; serialize as strings; quantities and unit price/percentage use bounded decimals; never JS floating point. Toman conversion 1:10 when traditional Toman display enabled, label clearly; confirm statutory currency regime before live use. Round explicitly per configured tax/line policy, with reconciliation and immutable snapshots.
- Line net = qty × unit price − line discount; allocate invoice discount proportionally with deterministic remainder; tax calculated on policy-defined taxable base and rate version; gross = net + tax. Never infer tax eligibility. Validate inputs, no negative standard quantities except explicit returns.
- Inventory: append movements with quantity, unit cost, source event, location and lot/serial when required. Proposed moving weighted-average for interchangeable stock: (old value + receipt cost)/(old qty + receipt qty); issue at current exact cost using documented remainder handling. FIFO or specific identification if approved; backdated changes require controlled recalculation or blocked post. No negative stock by default. Profit = recognized net revenue minus recognized COGS, not bank receipts; mark missing cost as unavailable.
- Allocation: positive amount <= unapplied payment and <= open target amount; lock rows, support partial and many-to-many; unallocated remainder as advance/unapplied, no silent write-off. Aging uses due date, as-of date, unpaid amount and bucket; not invoice date unless explicitly configured.
- Contract: approved amount plus approved additions minus applicable deductions plus applicable tax; order/base explicit per rule version. Separate recoverable held amounts from net currently collectible; outstanding current = current collectible minus allocated receipts. Track released balances, avoid double counting. Unapproved amount not AR.
- Posting transaction: lock idempotency record, fiscal period, source version, relevant stock and payment rows in consistent order; revalidate policy, permissions and approval; compute postings on server; require sum debit = sum credit, positive amounts and one side per line, >=2 lines, valid account/detail, same entity and period. Insert source transition, journal + lines, stock movements/allocations, audit and outbox atomically; commit or roll back all. Unique source-event posting key plus idempotency payload hash (conflicting reuse rejected).
- Posted ledger immutable: correction via authorized reversal/adjustment linked to original, never destructive edit. Period lock; explicit audited reopening. Closing: reconcile ledgers, check trial balance, stock, AR/AP, VAT, bank; close temporary accounts to retained earnings per approved policy; generate next-year opening balances once. Reports from posted ledger, drafts excluded; source traceability.
- Rationale store structured facts, rule ID/version, source IDs, short Persian explanation, warnings and verification status. No model private reasoning. Attach receipts with access controls. Keep audit and evidence separately from tax deductibility status.
