import { AGENT_API_VERSION, AGENT_FORBIDDEN_CAPABILITIES, AGENT_TOOLS } from '../../_shared/agent-contract.js';

const json = (res: any, status: number, body: Record<string, unknown>) => {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

export default function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return json(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  }

  return json(res, 200, {
    apiVersion: AGENT_API_VERSION,
    transport: 'http-json',
    statusModel: ['draft', 'needs_information', 'pending_approval', 'approved', 'posted', 'rejected', 'failed', 'conflict'],
    tools: AGENT_TOOLS,
    forbiddenCapabilities: AGENT_FORBIDDEN_CAPABILITIES,
    notes: ['Amounts are decimal strings in Rial.', 'Dates are ISO 8601; Jalali labels are presentation-only.', 'Every mutating operation requires idempotency_key and correlation_id.'],
  });
}
