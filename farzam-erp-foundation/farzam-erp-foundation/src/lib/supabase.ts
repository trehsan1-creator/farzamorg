import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
const supabaseUrl = env.VITE_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

export interface SupabaseFoundationStatus {
  configured: boolean;
  reachable: boolean;
  url: string | null;
  checkedAt: string;
  counts: {
    companies: number | null;
    fiscalYears: number | null;
    accounts: number | null;
    parties: number | null;
    vouchers: number | null;
  };
  error?: string;
}

async function countRows(table: string): Promise<number> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { count, error } = await supabase
    .from(table)
    .select('id', { count: 'exact', head: true });
  if (error) throw error;
  return count ?? 0;
}

/** Read-only connectivity and foundation-schema probe. Never exposes secrets. */
export async function getSupabaseFoundationStatus(): Promise<SupabaseFoundationStatus> {
  const base = {
    configured: isSupabaseConfigured,
    reachable: false,
    url: supabaseUrl || null,
    checkedAt: new Date().toISOString(),
    counts: { companies: null, fiscalYears: null, accounts: null, parties: null, vouchers: null },
  } satisfies SupabaseFoundationStatus;

  if (!supabase) return base;

  try {
    const [companies, fiscalYears, accounts, parties, vouchers] = await Promise.all([
      countRows('companies'),
      countRows('fiscal_years'),
      countRows('accounts'),
      countRows('parties'),
      countRows('vouchers'),
    ]);
    return {
      ...base,
      reachable: true,
      counts: { companies, fiscalYears, accounts, parties, vouchers },
    };
  } catch (error) {
    return {
      ...base,
      error: error instanceof Error ? error.message : 'Supabase connection failed',
    };
  }
}
