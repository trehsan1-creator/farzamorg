import React, { useCallback, useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { AppProvider, useApp } from '@/context/AppContext';
import { erpApi } from '@/data/api';
import { DashboardPage } from '@/pages/DashboardPage';
import { AgentCenterPage } from '@/pages/AgentCenterPage';
import { InvoicesPage } from '@/pages/InvoicesPage';
import { ModulePlaceholderPage } from '@/pages/ModulePlaceholderPage';
import { StyleGuidePage } from '@/pages/StyleGuidePage';
import { LoginPage } from '@/pages/LoginPage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { ErpDataset, Invoice, InvoiceStatus } from '@/types/erp';
import { toPersianDigits } from '@/utils/persian';

const ErpWorkspace: React.FC = () => {
  const { route, navigate, pushToast } = useApp();
  const [dataset, setDataset] = useState<ErpDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createInvoiceOpen, setCreateInvoiceOpen] = useState(false);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snap = await erpApi.getDataset();
      setDataset(snap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ناشناخته در دریافت داده‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const handleApproveDocs = useCallback(
    async (ids: string[]) => {
      await erpApi.approveAuditDocuments(ids);
      const snap = await erpApi.getDataset({ delayMs: 0 });
      setDataset(snap);
      pushToast({
        variant: 'success',
        title: 'اسناد تأیید شدند',
        description: `${toPersianDigits(ids.length)} سند با موفقیت به وضعیت تأییدشده منتقل شد.`,
      });
    },
    [pushToast]
  );

  const handleCreateInvoice = useCallback(
    async (payload: Omit<Invoice, 'id'>) => {
      const created = await erpApi.createInvoice(payload);
      const snap = await erpApi.getDataset({ delayMs: 0 });
      setDataset(snap);
      pushToast({
        variant: 'success',
        title: 'فاکتور جدید ثبت شد',
        description: `صورت‌حساب ${created.invoiceNumber} ثبت و شاخص‌های داشبورد به‌روزرسانی شدند.`,
      });
    },
    [pushToast]
  );

  const handleBulkInvoiceStatus = useCallback(
    async (ids: string[], status: InvoiceStatus) => {
      await erpApi.updateInvoiceStatus(ids, status);
      const snap = await erpApi.getDataset({ delayMs: 0 });
      setDataset(snap);
      pushToast({
        variant: 'success',
        title: 'وضعیت فاکتورها به‌روزرسانی شد',
        description: `${toPersianDigits(ids.length)} فاکتور تغییر وضعیت داد.`,
      });
    },
    [pushToast]
  );

  const handleUpdateInvoiceLifecycle = useCallback(
    async (id: string, patch: Parameters<typeof erpApi.updateInvoiceLifecycle>[1]) => {
      await erpApi.updateInvoiceLifecycle(id, patch);
      const snap = await erpApi.getDataset({ delayMs: 0 });
      setDataset(snap);
      pushToast({
        variant: 'success',
        title: 'چرخهٔ سند به‌روزرسانی شد',
        description: 'تغییر فقط در دادهٔ نمایشی محلی اعمال شد و هیچ ارسال خارجی انجام نشد.',
      });
    },
    [pushToast]
  );

  const handleMarkAllRead = useCallback(async () => {
    await erpApi.markAllNotificationsRead();
    const snap = await erpApi.getDataset({ delayMs: 0 });
    setDataset(snap);
  }, []);

  const handleQuickCreate = useCallback(() => {
    if (route !== 'invoices') navigate('invoices');
    setCreateInvoiceOpen(true);
  }, [route, navigate]);

  return (
    <AppShell
      dataset={dataset}
      onMarkAllNotificationsRead={handleMarkAllRead}
      onQuickCreateInvoice={handleQuickCreate}
    >
      {route === 'dashboard' && (
        <DashboardPage
          dataset={dataset}
          loading={loading}
          error={error}
          onRefresh={loadSnapshot}
          onApproveDocs={handleApproveDocs}
        />
      )}
      {route === 'ai-agent' && <AgentCenterPage />}
      {route === 'invoices' && (
        <InvoicesPage
          invoices={dataset?.invoices ?? []}
          loading={loading}
          createModalOpen={createInvoiceOpen}
          onCloseCreateModal={() => setCreateInvoiceOpen(false)}
          onOpenCreateModal={() => setCreateInvoiceOpen(true)}
          onCreateInvoice={handleCreateInvoice}
          onBulkUpdateStatus={handleBulkInvoiceStatus}
          onUpdateInvoiceLifecycle={handleUpdateInvoiceLifecycle}
        />
      )}
      {route === 'style-guide' && <StyleGuidePage />}
      {route !== 'dashboard' && route !== 'invoices' && route !== 'style-guide' && (
        <ModulePlaceholderPage routeId={route} />
      )}
    </AppShell>
  );
};

export const App: React.FC = () => {
  const [sessionReady, setSessionReady] = useState(!isSupabaseConfigured);
  const [authenticated, setAuthenticated] = useState(!isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setAuthenticated(Boolean(data.session));
      setSessionReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthenticated(Boolean(session));
      setSessionReady(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  if (!sessionReady) return <div className="min-h-dvh bg-[var(--surface-canvas)]" />;
  if (!authenticated) return <LoginPage />;
  return (
    <AppProvider>
      <ErpWorkspace />
    </AppProvider>
  );
};

export default App;
