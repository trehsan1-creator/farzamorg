import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const serverEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};

export function getServerSupabase(): SupabaseClient | null {
  const url = serverEnv.SUPABASE_URL?.trim();
  const key = serverEnv.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}
