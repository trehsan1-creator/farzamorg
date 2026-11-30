# MCP implementation plan

`docs/AGENT_API.md` is the contract source of truth. UI actions and MCP tools must call the same server-side domain service.

## First MCP surface

- `search_parties`
- `search_items`
- `get_party_statement`
- `get_stock`
- `get_account_balance`
- `propose_quote`
- `propose_invoice`
- `get_document`
- `preview_journal`
- `get_vat_summary`
- `get_action_status`
- `submit_proposal`
- `approve_proposal`
- `reject_proposal`
- `request_clarification`

## Hard boundaries

- Agent credentials are hashed and scoped by `allowed_tools`.
- No generic SQL, shell, bank transfer or direct tax filing tool.
- Financial posting is draft/approval-first and revalidates proposal version and idempotency key.
- Approval edits invalidate the previous approval.
- Responses carry status, proposal id, version, warnings, missing fields, preview and correlation id.
- No response claims payment, filing or posting unless the committed result exists.

## Delivery order

1. Shared schemas and error codes.
2. Read-only search tools.
3. Proposal and preview tools.
4. Human approval endpoints.
5. Atomic execution through the same domain service as the UI.
6. Synthetic evaluation scenarios from `docs/AGENT_API.md`.
