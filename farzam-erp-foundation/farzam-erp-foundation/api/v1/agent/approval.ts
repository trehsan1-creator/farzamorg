import { getServerSupabase } from '../../_shared/supabase-server.js';
import { hasValidAgentContractKey } from '../../_shared/agent-contract-key.js';

type ApiRequest = { method?: string; body?: unknown; headers?: Record<string, string | undefined> };
type ApiResponse = { status: (code: number) => ApiResponse; json: (body: unknown) => void };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
function isUuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  if (!hasValidAgentContractKey(req.headers)) return res.status(401).json({ error: 'AUTH_REQUIRED' });
  if (!isRecord(req.body)) return res.status(400).json({ error: 'VALIDATION', message: 'A structured approval body is required.' });

  const proposalId = req.body.proposal_id;
  const decidedBy = req.body.decided_by;
  const version = req.body.proposal_version;
  const decision = req.body.decision;
  if (!isUuid(proposalId) || !isUuid(decidedBy) || typeof version !== 'number' || !Number.isInteger(version) || version < 1 ||
      !['APPROVED', 'REJECTED', 'CLARIFICATION_REQUESTED'].includes(String(decision))) {
    return res.status(400).json({ error: 'VALIDATION', message: 'proposal_id, decided_by, proposal_version and a valid decision are required.' });
  }

  const db = getServerSupabase();
  if (!db) return res.status(503).json({ error: 'SERVER_NOT_CONFIGURED' });

  const result = await db.rpc('apply_agent_approval', {
    p_proposal_id: proposalId,
    p_proposal_version: version,
    p_decision: decision,
    p_decided_by: decidedBy,
    p_note: typeof req.body.note === 'string' ? req.body.note : null,
  });
  if (result.error) {
    const message = result.error.message;
    const code = message.includes('stale_proposal_version') ? 'STALE_PROPOSAL_VERSION'
      : message.includes('proposal_not_pending') ? 'PROPOSAL_NOT_PENDING'
      : message.includes('proposal_not_found') ? 'PROPOSAL_NOT_FOUND'
      : 'APPROVAL_FAILED';
    return res.status(code === 'STALE_PROPOSAL_VERSION' || code === 'PROPOSAL_NOT_PENDING' ? 409 : 400)
      .json({ error: code, message });
  }
  return res.status(200).json({ result: result.data?.[0] ?? null });
}
