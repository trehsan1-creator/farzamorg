export type AgentOperationStatus =
  | 'draft'
  | 'needs_information'
  | 'pending_approval'
  | 'approved'
  | 'posted'
  | 'rejected'
  | 'failed'
  | 'conflict';

export type AgentTool = {
  name: string;
  family: 'search' | 'master' | 'sales' | 'accounting' | 'workflow';
  mode: 'read' | 'propose';
  approval: 'none' | 'human_required';
  description: string;
};

export const AGENT_API_VERSION = 'v1';

export const AGENT_TOOLS: readonly AgentTool[] = [
  { name: 'search_parties', family: 'search', mode: 'read', approval: 'none', description: 'Search parties by exact code, normalized name or alias.' },
  { name: 'get_party_statement', family: 'search', mode: 'read', approval: 'none', description: 'Read a bounded party statement for a fiscal year.' },
  { name: 'get_account_balance', family: 'search', mode: 'read', approval: 'none', description: 'Read an account balance for a fiscal year and period.' },
  { name: 'propose_create_party', family: 'master', mode: 'propose', approval: 'human_required', description: 'Create a party proposal after duplicate checks.' },
  { name: 'propose_invoice', family: 'sales', mode: 'propose', approval: 'human_required', description: 'Create an invoice proposal with server-calculated totals.' },
  { name: 'get_document', family: 'sales', mode: 'read', approval: 'none', description: 'Read a sales document and its current lifecycle status.' },
  { name: 'preview_journal', family: 'accounting', mode: 'read', approval: 'none', description: 'Preview deterministic journal effects without posting.' },
  { name: 'get_trial_balance', family: 'accounting', mode: 'read', approval: 'none', description: 'Read a bounded trial balance for a fiscal year.' },
  { name: 'get_proposal', family: 'workflow', mode: 'read', approval: 'none', description: 'Read proposal state, version and approval status.' },
  { name: 'submit_proposal', family: 'workflow', mode: 'propose', approval: 'human_required', description: 'Submit a validated proposal to the human review queue.' },
];

export const AGENT_FORBIDDEN_CAPABILITIES = [
  'generic_sql',
  'write_any_table',
  'delete_posted_ledger',
  'bank_transfer',
  'tax_submission',
  'shell_execution',
] as const;
