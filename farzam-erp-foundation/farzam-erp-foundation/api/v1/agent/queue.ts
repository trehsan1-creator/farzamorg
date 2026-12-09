import { getServerSupabase } from '../../_shared/supabase-server.js';
import { hasValidAgentContractKey } from '../../_shared/agent-contract-key.js';

type ApiRequest = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | undefined>;
};
type ApiResponse = { status: (code: number) => ApiResponse; json: (body: unknown) => void };

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{12}$/i.test(value);
}

function asString(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  if (!hasValidAgentContractKey(req.headers)) {
    return res.status(401).json({ error: 'AUTH_REQUIRED', message: 'A scoped agent contract key is required.' });
  }

  const companyId = asString(req.query?.company_id).trim();
  if (!isUuid(companyId)) {
    return res.status(400).json({ error: 'VALIDATION', message: 'company_id must be a valid UUID.' });
  }

  const rawLimit = Number(asString(req.query?.limit));
  const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50;
  const db = getServerSupabase();
  if (!db) return res.status(503).json({ error: 'SERVER_NOT_CONFIGURED', message: 'Supabase server credentials are not configured.' });

  const result = await db
    .from('agent_proposals')
    .select('id, company_id, operation, status, version, idempotency_key, source, input_data, preview, warnings, missing_fields, rationale_fa, created_by, created_at, updated_at')
    .eq('company_id', companyId)
    .in('status', ['PENDING_APPROVAL', 'NEEDS_INFORMATION'])
    .order('created_at', { ascending: false })
    .limit(limit);

  if (result.error) return res.status(500).json({ error: 'DATABASE_READ_FAILED', message: result.error.message });
  return res.status(200).json({ items: result.data ?? [], count: result.data?.length ?? 0, limit });
}
