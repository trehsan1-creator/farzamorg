type ApiRequest = { method?: string };
type ApiResponse = { status: (code: number) => ApiResponse; json: (body: unknown) => void };

const TOOLS = [
  'search_parties', 'search_items', 'get_party_statement', 'get_stock', 'get_account_balance',
  'propose_create_party', 'propose_invoice', 'get_document', 'get_document_pdf',
  'propose_expense', 'get_vat_summary', 'get_proposal', 'submit_proposal',
  'approve_proposal', 'reject_proposal', 'request_clarification',
] as const;

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  return res.status(200).json({
    name: 'farzam-erp-agent-contract',
    version: '0.1.0',
    transport: 'http-json-contract',
    status: 'contract_preview',
    tools: TOOLS,
    policy: {
      financial_writes: 'human_approval_required',
      arbitrary_sql: false,
      bank_transfer: false,
      tax_submission: false,
    },
    note: 'This manifest describes the bounded contract. It is not a production MCP connection until auth, persistence and round-trip tests pass.',
  });
}
