import { createClient } from '@supabase/supabase-js';

type BootstrapBody = {
  setupKey?: string;
  email?: string;
  password?: string;
  fullName?: string;
  companyCode?: string;
  companyNameFa?: string;
};

const json = (res: any, status: number, body: Record<string, unknown>) => {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

const hashToken = async (value: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const readBody = async (req: any): Promise<BootstrapBody> => {
  if (req.body && typeof req.body === 'object') return req.body as BootstrapBody;
  let raw = '';
  for await (const chunk of req) raw += typeof chunk === 'string' ? chunk : new TextDecoder().decode(chunk);
  return JSON.parse(raw || '{}') as BootstrapBody;
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  }

  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const supabaseUrl = env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) return json(res, 500, { error: 'SERVER_NOT_CONFIGURED' });

  let body: BootstrapBody;
  try {
    body = await readBody(req);
  } catch {
    return json(res, 400, { error: 'INVALID_JSON' });
  }

  const setupKey = body.setupKey?.trim() ?? '';
  const email = body.email?.trim().toLowerCase() ?? '';
  const password = body.password ?? '';
  const fullName = body.fullName?.trim() ?? '';
  const companyCode = body.companyCode?.trim().toUpperCase() ?? '';
  const companyNameFa = body.companyNameFa?.trim() ?? '';

  if (setupKey.length < 32 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 12 || !fullName || !/^[A-Z0-9_-]{2,32}$/.test(companyCode) || !companyNameFa) {
    return json(res, 400, { error: 'VALIDATION_ERROR' });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { count: existingAdmins, error: adminCheckError } = await admin
    .from('user_profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'ADMIN')
    .eq('is_active', true);
  if (adminCheckError) return json(res, 500, { error: 'ADMIN_CHECK_FAILED' });
  if ((existingAdmins ?? 0) > 0) return json(res, 409, { error: 'SETUP_CLOSED' });

  const tokenHash = await hashToken(setupKey);
  const { data: consumed, error: consumeError } = await admin.rpc('consume_bootstrap_token', { p_token_hash: tokenHash });
  if (consumeError || !consumed) return json(res, 401, { error: 'INVALID_SETUP_KEY' });

  let userId: string | null = null;
  let companyId: string | null = null;
  try {
    const { data: company, error: companyError } = await admin
      .from('companies')
      .insert({ code: companyCode, name_fa: companyNameFa })
      .select('id')
      .single();
    if (companyError) throw companyError;
    companyId = company.id;

    const { data: created, error: userError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (userError || !created.user) throw userError ?? new Error('USER_CREATE_FAILED');
    userId = created.user.id;

    const { error: profileError } = await admin.from('user_profiles').insert({
      id: userId,
      company_id: companyId,
      full_name: fullName,
      role: 'ADMIN',
      is_active: true,
    });
    if (profileError) throw profileError;

    return json(res, 201, { status: 'created', userId, companyId });
  } catch {
    if (userId) await admin.auth.admin.deleteUser(userId);
    if (companyId) await admin.from('companies').delete().eq('id', companyId);
    return json(res, 500, { error: 'SETUP_FAILED' });
  }
}
