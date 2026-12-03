type ApiRequest = { method?: string; body?: unknown; headers?: Record<string, string | undefined> };
type ApiResponse = { status: (code: number) => ApiResponse; json: (body: unknown) => void };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  if (!req.headers?.['x-agent-contract-key']) {
    return res.status(401).json({ error: 'AUTH_REQUIRED', message: 'A scoped agent contract key is required.' });
  }
  if (!isRecord(req.body)) return res.status(400).json({ error: 'VALIDATION', message: 'A structured proposal body is required.' });

  const idempotencyKey = typeof req.body.idempotency_key === 'string' ? req.body.idempotency_key : '';
  const operation = typeof req.body.operation === 'string' ? req.body.operation : '';
  if (!idempotencyKey || !operation) {
    return res.status(400).json({ error: 'VALIDATION', message: 'operation and idempotency_key are required.' });
  }

  return res.status(200).json({
    status: 'pending_approval',
    proposal_id: `preview-${idempotencyKey}`,
    version: 1,
    operation,
    idempotency_key: idempotencyKey,
    preview_only: true,
    missing_fields: [],
    warnings: ['Synthetic contract response; no database write occurred.'],
    result: null,
  });
}
