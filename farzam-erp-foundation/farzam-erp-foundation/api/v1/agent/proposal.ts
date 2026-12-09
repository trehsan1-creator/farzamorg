import { getServerSupabase } from '../../_shared/supabase-server.js';
import { hasValidAgentContractKey } from '../../_shared/agent-contract-key.js';

type ApiRequest = { method?: string; body?: unknown; headers?: Record<string, string | undefined> };
type ApiResponse = { status: (code: number) => ApiResponse; json: (body: unknown) => void };

type ProposalBody = Record<string, unknown> & {
  company_id?: unknown;
  operation?: unknown;
  idempotency_key?: unknown;
  source?: unknown;
  input_data?: unknown;
  preview?: unknown;
  warnings?: unknown;
  missing_fields?: unknown;
  rationale_fa?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
function isUuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
function arrayOrEmpty(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  if (!hasValidAgentContractKey(req.headers)) {
    return res.status(401).json({ error: 'AUTH_REQUIRED', message: 'A scoped agent contract key is required.' });
  }
  if (!isRecord(req.body)) return res.status(400).json({ error: 'VALIDATION', message: 'A structured proposal body is required.' });
  const body = req.body as ProposalBody;
  const idempotencyKey = typeof body.idempotency_key === 'string' ? body.idempotency_key.trim() : '';
  const operation = typeof body.operation === 'string' ? body.operation.trim() : '';
  if (!idempotencyKey || !operation || !isUuid(body.company_id)) {
    return res.status(400).json({ error: 'VALIDATION', message: 'company_id, operation and idempotency_key are required.' });
  }

  const db = getServerSupabase();
  if (!db) return res.status(503).json({ error: 'SERVER_NOT_CONFIGURED', message: 'Supabase server credentials are not configured.' });

  const existing = await db.from('agent_proposals').select('id, status, version, operation, idempotency_key').eq('idempotency_key', idempotencyKey).maybeSingle();
  if (existing.error) return res.status(500).json({ error: 'DATABASE_READ_FAILED', message: existing.error.message });
  if (existing.data) return res.status(200).json({ ...existing.data, idempotent_replay: true });

  const insert = await db.from('agent_proposals').insert({
    company_id: body.company_id,
    operation,
    status: 'PENDING_APPROVAL',
    version: 1,
    idempotency_key: idempotencyKey,
    source: isRecord(body.source) ? body.source : {},
    input_data: isRecord(body.input_data) ? body.input_data : {},
    preview: isRecord(body.preview) ? body.preview : {},
    warnings: arrayOrEmpty(body.warnings),
    missing_fields: arrayOrEmpty(body.missing_fields),
    rationale_fa: typeof body.rationale_fa === 'string' ? body.rationale_fa : null,
  }).select('id, status, version, operation, idempotency_key').single();
  if (insert.error) return res.status(500).json({ error: 'DATABASE_WRITE_FAILED', message: insert.error.message });
  return res.status(201).json({ ...insert.data, idempotent_replay: false });
}
