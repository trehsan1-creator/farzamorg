import React from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Icon } from '@/components/Icon';
import { getNavItem } from '@/config/navigation';
import { useApp } from '@/context/AppContext';
import type { RouteId } from '@/types/erp';

export interface ModulePlaceholderPageProps {
  routeId: RouteId;
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({ routeId }) => {
  const { navigate } = useApp();
  const meta = getNavItem(routeId);

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-xs)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-accent)] shrink-0">
            <Icon name={meta.icon} size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-[var(--text-strong)]">{meta.labelFa}</h1>
              <Badge tone="neutral">قالب آماده توسعه</Badge>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">{meta.descriptionFa}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => navigate('invoices')}>
            مشاهده ماژول مرجع (فاکتورها)
          </Button>
          <Button size="sm" variant="primary" onClick={() => navigate('dashboard')}>
            بازگشت به داشبورد
          </Button>
        </div>
      </section>

      <EmptyState
        icon={meta.icon}
        title={`ماژول «${meta.labelFa}» آماده پیاده‌سازی روی هسته جدید است`}
        description="مسیر ناوبری، کنترل دسترسی نقش‌ها (RBAC)، لایه AppShell، توکن‌های طراحی و کامپوننت‌های DataTable/Drawer از پیش متصل شده‌اند. کافی است فایل صفحه این ماژول را مطابق الگوی InvoicesPage تکمیل کنید."
        actionLabel="باز کردن کتابخانه کامپوننت‌ها"
        onAction={() => navigate('style-guide')}
      />
    </div>
  );
};
