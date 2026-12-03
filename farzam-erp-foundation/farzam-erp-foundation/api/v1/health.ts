type ApiRequest = { method?: string };
type ApiResponse = { status: (code: number) => ApiResponse; json: (body: unknown) => void };

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  return res.status(200).json({
    status: 'ok',
    service: 'farzam-erp-api-contract',
    database: 'not_connected',
    writes_enabled: false,
    checked_at: new Date().toISOString(),
  });
}
