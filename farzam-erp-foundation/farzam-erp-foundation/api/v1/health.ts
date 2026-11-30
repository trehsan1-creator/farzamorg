import { AGENT_API_VERSION } from '../_shared/agent-contract.js';

const json = (res: any, status: number, body: Record<string, unknown>) => {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

export default function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return json(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  }
  return json(res, 200, { status: 'ok', service: 'farzam-erp-api', apiVersion: AGENT_API_VERSION, timestamp: new Date().toISOString() });
}
