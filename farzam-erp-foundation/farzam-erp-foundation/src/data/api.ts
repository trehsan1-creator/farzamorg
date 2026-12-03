import rawDataset from './dataset.json';
import type { AuditDocument, ErpDataset, Invoice, InvoiceStatus } from '@/types/erp';
import { getSupabaseFoundationStatus } from '@/lib/supabase';

/**
 * Typed Mock-API Layer with Fetch-compatible contract.
 * Swap `API_BASE_URL` (e.g., Supabase PostgREST or `/api/v1`) without touching any UI component.
 */

const API_BASE_URL = (import.meta as { env?: Record<string, string> }).env?.VITE_API_BASE_URL ?? '';

let memoryStore: ErpDataset = structuredClone(rawDataset as ErpDataset);

export interface ApiRequestOptions {
  signal?: AbortSignal;
  simulateError?: boolean;
  delayMs?: number;
}

async function mockDelay(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return;
  await new Promise<void>((resolve, reject) => {
    const id = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(id);
        reject(new DOMException('Request aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

async function request<T>(
  endpoint: string,
  mockResolver: () => T,
  options: ApiRequestOptions = {}
): Promise<T> {
  if (API_BASE_URL) {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      signal: options.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`خطای سرور (${res.status}): ${res.statusText}`);
    }
    return (await res.json()) as T;
  }

  await mockDelay(options.delayMs ?? 180, options.signal);
  if (options.simulateError) {
    throw new Error('ارتباط با سرویس‌دهنده مرکزی برقرار نشد. لطفاً مجدداً تلاش کنید.');
  }
  return structuredClone(mockResolver());
}

export const erpApi = {
  getDataset: async (options?: ApiRequestOptions): Promise<ErpDataset> => {
    const dataset = await request<ErpDataset>('/dashboard/snapshot', () => memoryStore, options);
    const backend = await getSupabaseFoundationStatus();
    return { ...dataset, backend: { provider: 'supabase', ...backend } };
  },

  getInvoices: (options?: ApiRequestOptions) =>
    request<Invoice[]>('/invoices', () => memoryStore.invoices, options),

  createInvoice: async (
    payload: Omit<Invoice, 'id'>,
    options?: ApiRequestOptions
  ): Promise<Invoice> => {
    return request<Invoice>(
      '/invoices',
      () => {
        const created: Invoice = {
          ...payload,
          id: `inv-${Date.now()}`,
        };
        memoryStore = {
          ...memoryStore,
          invoices: [created, ...memoryStore.invoices],
        };
        return created;
      },
      { delayMs: 120, ...options }
    );
  },

  updateInvoiceStatus: async (
    ids: string[],
    status: InvoiceStatus,
    options?: ApiRequestOptions
  ): Promise<Invoice[]> => {
    return request<Invoice[]>(
      '/invoices/bulk-status',
      () => {
        memoryStore = {
          ...memoryStore,
          invoices: memoryStore.invoices.map((inv) =>
            ids.includes(inv.id) ? { ...inv, status } : inv
          ),
        };
        return memoryStore.invoices;
      },
      { delayMs: 120, ...options }
    );
  },

  updateInvoiceLifecycle: async (
    id: string,
    patch: Partial<Pick<Invoice, 'documentType' | 'deliveryStatus' | 'externalSubmissionStatus' | 'moadianSynced' | 'moadianTaxId'>>,
    options?: ApiRequestOptions
  ): Promise<Invoice> => {
    return request<Invoice>(
      '/invoices/lifecycle',
      () => {
        const current = memoryStore.invoices.find((invoice) => invoice.id === id);
        if (!current) throw new Error('صورت‌حساب پیدا نشد.');
        const updated = { ...current, ...patch };
        memoryStore = {
          ...memoryStore,
          invoices: memoryStore.invoices.map((invoice) => (invoice.id === id ? updated : invoice)),
        };
        return updated;
      },
      { delayMs: 120, ...options }
    );
  },

  approveAuditDocuments: async (
    ids: string[],
    options?: ApiRequestOptions
  ): Promise<AuditDocument[]> => {
    return request<AuditDocument[]>(
      '/documents/approve',
      () => {
        memoryStore = {
          ...memoryStore,
          auditDocuments: memoryStore.auditDocuments.map((doc) =>
            ids.includes(doc.id) ? { ...doc, status: 'approved' } : doc
          ),
        };
        return memoryStore.auditDocuments;
      },
      { delayMs: 120, ...options }
    );
  },

  markAllNotificationsRead: async (options?: ApiRequestOptions) => {
    return request(
      '/notifications/read-all',
      () => {
        memoryStore = {
          ...memoryStore,
          notifications: memoryStore.notifications.map((n) => ({ ...n, read: true })),
        };
        return memoryStore.notifications;
      },
      { delayMs: 60, ...options }
    );
  },
};
