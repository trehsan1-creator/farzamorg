import React, { useMemo, useState } from 'react';
import { Badge, type BadgeTone } from '@/components/Badge';
import { Button } from '@/components/Button';
import { ChartCard } from '@/components/ChartCard';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Drawer } from '@/components/Drawer';
import { EmptyState } from '@/components/EmptyState';
import { Icon } from '@/components/Icon';
import { JalaliDatePicker } from '@/components/JalaliDatePicker';
import { KpiCard } from '@/components/KpiCard';
import { Select } from '@/components/Select';
import { useApp } from '@/context/AppContext';
import { deriveDashboardMetrics } from '@/data/selectors';
import type { AuditDocument, DocumentStatus, ErpDataset } from '@/types/erp';
import { formatCurrencyValue, formatPercent, getCurrencyLabel } from '@/utils/currency';
import { compareJalaliStrings } from '@/utils/jalali';
import { toPersianDigits } from '@/utils/persian';

export interface DashboardPageProps {
  dataset: ErpDataset | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onApproveDocs: (ids: string[]) => Promise<void>;
}

const DOC_STATUS_META: Record<DocumentStatus, { label: string; tone: BadgeTone }> = {
  approved: { label: 'تأییدشده', tone: 'success' },
  pending_finance: { label: 'در انتظار تأیید مالی', tone: 'warning' },
  posted: { label: 'ثبت‌شده در دفتر', tone: 'info' },
  draft: { label: 'پیش‌نویس', tone: 'neutral' },
  needs_review: { label: 'نیازمند بررسی مغایرت', tone: 'accent' },
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  dataset,
  loading,
  error,
  onRefresh,
  onApproveDocs,
}) => {
  const { currency, dir, branchId, setBranchId, navigate, pushToast } = useApp();
  const [selectedDate, setSelectedDate] = useState('1404/09/18');
  const [selectedFiscalYear, setSelectedFiscalYear] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<AuditDocument | null>(null);

  const fiscalYear = selectedFiscalYear || dataset?.meta.fiscalYear || '1404';
  const selectedMonthIndex = Math.max(0, Math.min(11, Number(selectedDate.split('/')[1] ?? 9) - 1));

  const metrics = useMemo(
    () => (dataset ? deriveDashboardMetrics(dataset, branchId, selectedMonthIndex) : null),
    [dataset, branchId, selectedMonthIndex]
  );

  const scopedDocs = useMemo(() => {
    if (!dataset) return [];
    return dataset.auditDocuments.filter(
      (d) => branchId === 'all' || d.branchId === branchId
    );
  }, [dataset, branchId]);

  const unitLabel = getCurrencyLabel(currency, dir === 'rtl');

  const docColumns = useMemo<DataTableColumn<AuditDocument>[]>(
    () => [
      {
        key: 'code',
        header: 'کد سند',
        sortable: true,
        sortValue: (r) => r.code,
        exportValue: (r) => r.code,
        render: (r) => (
          <bdi dir="ltr" className="font-mono font-semibold text-[var(--text-strong)]">
            {r.code}
          </bdi>
        ),
      },
      {
        key: 'date',
        header: 'تاریخ و ساعت',
        sortable: true,
        sortValue: (r) => r.dateTimeJalali,
        exportValue: (r) => r.dateTimeJalali,
        render: (r) => (
          <bdi dir="ltr" className="text-[var(--text-muted)] num-tabular">
            {toPersianDigits(r.dateTimeJalali)}
          </bdi>
        ),
      },
      {
        key: 'txType',
        header: 'نوع تراکنش',
        sortable: true,
        sortValue: (r) => r.txType,
        exportValue: (r) => r.txType,
        render: (r) => <span className="font-medium">{r.txType}</span>,
      },
      {
        key: 'counterparty',
        header: 'طرف‌حساب / ذینفع',
        sortable: true,
        sortValue: (r) => r.counterparty,
        exportValue: (r) => r.counterparty,
        render: (r) => <span className="font-semibold">{r.counterparty}</span>,
      },
      {
        key: 'amount',
        header: `مبلغ (${unitLabel})`,
        align: 'end',
        sortable: true,
        sortValue: (r) => r.amountIrr ?? -1,
        exportValue: (r) =>
          r.amountIrr === null ? null : currency === 'IRT' ? Math.round(r.amountIrr / 10) : r.amountIrr,
        render: (r) => (
          <bdi className="font-mono font-bold num-tabular">
            {formatCurrencyValue(r.amountIrr, currency)}
          </bdi>
        ),
      },
      {
        key: 'actor',
        header: 'اقدام‌کننده',
        sortable: true,
        sortValue: (r) => r.actor,
        exportValue: (r) => r.actor,
        render: (r) => <span className="text-[var(--text-muted)]">{r.actor}</span>,
      },
      {
        key: 'status',
        header: 'وضعیت تأیید',
        align: 'center',
        sortable: true,
        sortValue: (r) => DOC_STATUS_META[r.status].label,
        exportValue: (r) => DOC_STATUS_META[r.status].label,
        render: (r) => (
          <Badge tone={DOC_STATUS_META[r.status].tone} dot>
            {DOC_STATUS_META[r.status].label}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'عملیات',
        align: 'center',
        render: (r) => (
          <button
            type="button"
            onClick={() => setSelectedDoc(r)}
            className="inline-flex items-center gap-1 text-[var(--text-accent)] hover:text-[var(--text-accent-hover)] font-bold text-xs cursor-pointer"
          >
            <span>جزئیات</span>
            <Icon name="eye" size={14} />
          </button>
        ),
      },
    ],
    [currency, unitLabel]
  );

  if (error && !dataset) {
    return (
      <EmptyState
        tone="error"
        title="خطا در دریافت داده‌های داشبورد"
        description={error}
        actionLabel="تلاش مجدد"
        onAction={onRefresh}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* 1. Executive Control Strip */}
      <section className="dashboard-control-strip rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-4 sm:p-5 shadow-[var(--shadow-xs)] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="dashboard-control-copy flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent" dot>
              مرکز کنترل و پایش مدیران ارشد
            </Badge>
            <Badge tone="success" dot>
              داده‌های برخط سازمانی
            </Badge>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-[var(--text-strong)] tracking-tight mt-1 leading-snug">
            داشبورد جامع نظارت مالی و عملیاتی
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            {dataset?.meta.organization ?? 'آتی فرزام'} — سال مالی{' '}
            {toPersianDigits(fiscalYear)} (منبع واحد محاسبات مالی)
          </p>
        </div>

        <div className="dashboard-control-actions flex flex-wrap items-center gap-2.5 min-w-0">
          <JalaliDatePicker
            label="تاریخ مبنای گزارش"
            value={selectedDate}
            onChange={(d) => {
              setSelectedDate(d);
              pushToast({
                variant: 'info',
                title: 'تاریخ مبنا به‌روزرسانی شد',
                description: `گزارش تا تاریخ ${toPersianDigits(d)} تنظیم شد.`,
              });
            }}
          />

          <Select
            ariaLabel="سال مالی گزارش"
            value={fiscalYear}
            options={[
              { value: dataset?.meta.fiscalYear ?? '1404', label: `سال مالی ${toPersianDigits(dataset?.meta.fiscalYear ?? '1404')}` },
              { value: '1403', label: 'سال مالی ۱۴۰۳ (بدون داده)' },
            ]}
            onChange={(value) => {
              setSelectedFiscalYear(value);
              if (value !== (dataset?.meta.fiscalYear ?? '1404')) {
                pushToast({
                  variant: 'warning',
                  title: 'دادهٔ این سال مالی در نمونه موجود نیست',
                  description: 'برای جلوگیری از مقایسهٔ ساختگی، شاخص‌ها همچنان بر اساس سال مالی جاری نمایش داده می‌شوند.',
                });
              }
            }}
          />

          <Select
            ariaLabel="انتخاب شعبه"
            value={branchId}
            onChange={setBranchId}
            options={(dataset?.branches ?? []).map((b) => ({ value: b.id, label: b.name }))}
          />

          <Button size="sm" variant="secondary" icon="refresh" loading={loading} onClick={onRefresh}>
            به‌روزرسانی ({toPersianDigits(dataset?.meta.lastSyncTime ?? '11:45')})
          </Button>
        </div>
      </section>

      {/* 2. Strategic KPI Cards (100% Derived from Dataset) */}
      <section aria-label="شاخص‌های کلیدی مالی" className="dashboard-kpi-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 sm:gap-5">
        <KpiCard
          loading={loading || !metrics}
          title="موجودی بانک‌های فعال (نقد)"
          value={metrics ? formatCurrencyValue(metrics.bankBalanceIrr, currency) : '—'}
          unit={unitLabel}
          icon="bank"
          metaIcon="trending-up"
          metaTone="success"
          metaText={
            metrics
              ? `${formatPercent(metrics.bankDeltaPercent, 1, true)} نسبت به ماه گذشته`
              : ''
          }
          badgeTone="success"
          badgeText={`وضعیت مطلوب / ${toPersianDigits(metrics?.bankAccountCount ?? 0)} حساب`}
          actionLabel="ریز گردش"
          onAction={() => navigate('treasury')}
        />

        <KpiCard
          loading={loading || !metrics}
          title="تنخواه‌گردان و جاری شعب"
          value={metrics ? formatCurrencyValue(metrics.pettyCashBalanceIrr, currency) : '—'}
          unit={unitLabel}
          icon="atm"
          metaTone={
            (metrics?.pettyCashUsagePercent ?? 0) >= 75 ? 'warning' : 'success'
          }
          metaText={
            metrics
              ? `سقف: ${formatCurrencyValue(metrics.pettyCashCeilingIrr, currency)} (${formatPercent(
                  metrics.pettyCashUsagePercent,
                  1
                )} مصرف)`
              : ''
          }
          progressPercent={metrics?.pettyCashUsagePercent}
          badgeTone="accent"
          badgeText="آستانه شارژ دوره‌ای"
          actionLabel="صورت تنخواه‌ها"
          onAction={() => navigate('expenses')}
        />

        <KpiCard
          loading={loading || !metrics}
          title="مطالبات بازرگانی و دریافتنی"
          value={metrics ? formatCurrencyValue(metrics.receivablesTotalIrr, currency) : '—'}
          unit={unitLabel}
          icon="arrow-down-left"
          metaIcon="clock"
          metaTone="warning"
          metaText={
            metrics
              ? `بیش از ۶۰ روز: ${formatCurrencyValue(metrics.receivablesOver60Irr, currency, {
                  compact: true,
                })} (${formatPercent(metrics.receivablesOver60Percent, 1)})`
              : ''
          }
          badgeTone="warning"
          badgeText="پیگیری وصول فعال"
          actionLabel="لیست فاکتورها"
          onAction={() => navigate('invoices')}
        />

        <KpiCard
          loading={loading || !metrics}
          title="تعهدات و بدهی تأمین‌کنندگان"
          value={metrics ? formatCurrencyValue(metrics.payablesTotalIrr, currency) : '—'}
          unit={unitLabel}
          icon="arrow-up-right"
          metaIcon="calendar"
          metaTone="info"
          metaText={
            metrics
              ? `چک‌های سررسید ۷ روزه: ${formatCurrencyValue(
                  metrics.payablesDue7DaysIrr,
                  currency,
                  { includeUnit: true }
                )}`
              : ''
          }
          badgeTone="info"
          badgeText="تراز تعهدات صیادی"
          actionLabel="سررسید چک‌ها"
          onAction={() => navigate('treasury')}
        />

        <KpiCard
          loading={loading || !metrics}
          title="عملکرد عملیاتی دوره"
          value={metrics ? formatCurrencyValue(metrics.performancePeriodIrr, currency) : '—'}
          unit={unitLabel}
          icon="trending-up"
          metaIcon={metrics && metrics.performancePeriodIrr >= 0 ? 'check' : 'alert'}
          metaTone={metrics && metrics.performancePeriodIrr >= 0 ? 'success' : 'warning'}
          metaText={
            metrics
              ? `فروش − خرید − هزینه تا ${toPersianDigits(selectedDate.slice(0, 7))}`
              : ''
          }
          badgeTone="info"
          badgeText="تعریف نمایشی دوره"
          actionLabel="گزارش سود و زیان"
          onAction={() => navigate('reports')}
        />
      </section>

      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-xs)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-[var(--text-strong)]">تفکیک موجودی بانک‌های فعال</h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">ماندهٔ حساب‌ها از دادهٔ نمونهٔ جاری، با امکان ورود به خزانه‌داری</p>
          </div>
          <Button size="sm" variant="ghost" icon="arrow-left" onClick={() => navigate('treasury')}>مشاهده خزانه‌داری</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(dataset?.bankAccounts ?? [])
            .filter((bank) => bank.status === 'active' && (branchId === 'all' || bank.branchId === branchId))
            .map((bank) => (
              <div key={bank.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-strong)]">{bank.bankName}</span>
                  <span className="text-[var(--state-success)]">فعال</span>
                </div>
                <bdi className="block mt-2 font-bold num-tabular text-[var(--text-strong)]">
                  {formatCurrencyValue(bank.balanceIrr, currency, { includeUnit: true })}
                </bdi>
              </div>
            ))}
        </div>
      </section>

      {/* 3. Monthly Trends Chart & Receivables Aging Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 min-w-0">
          <ChartCard
            ledger={dataset?.monthlyLedger ?? []}
            currentMonthIndex={dataset?.meta.currentMonthIndex ?? 8}
            fiscalYear={fiscalYear}
            loading={loading}
            onOpenReports={() => navigate('reports')}
          />
        </div>

        <aside className="lg:col-span-4 rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-xs)] flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] mb-4">
              <div className="flex items-center gap-2">
                <Icon name="clock" size={18} className="text-[var(--text-strong)]" />
                <h2 className="text-base font-bold text-[var(--text-strong)]">
                  تحلیل سنی مطالبات
                </h2>
              </div>
              <Badge tone="warning">پایش ریسک</Badge>
            </div>

            <p className="text-xs text-[var(--text-muted)] mb-4 leading-relaxed">
              تفکیک سنی مطالبات بازرگانی به ارزش{' '}
              <bdi className="font-bold text-[var(--text-strong)] num-tabular">
                {metrics
                  ? formatCurrencyValue(metrics.receivablesTotalIrr, currency, {
                      compact: true,
                      includeUnit: true,
                    })
                  : '—'}
              </bdi>{' '}
              مستخرج از فاکتورهای باز:
            </p>

            <div className="space-y-3.5">
              {(metrics?.agingBuckets ?? []).map((bucket) => {
                const barColor =
                  bucket.tone === 'navy'
                    ? 'var(--chart-sales)'
                    : bucket.tone === 'accent'
                    ? 'var(--brand-orange)'
                    : bucket.tone === 'danger'
                    ? 'var(--state-danger)'
                    : 'var(--border-strong)';
                return (
                  <div key={bucket.key}>
                    <div className="flex flex-wrap justify-between items-center gap-1 text-xs mb-1">
                      <span
                        className={`font-semibold ${
                          bucket.tone === 'danger'
                            ? 'text-[var(--state-danger)]'
                            : 'text-[var(--text-strong)]'
                        }`}
                      >
                        {bucket.label}
                      </span>
                      <bdi className="text-[var(--text-muted)] num-tabular font-semibold">
                        {formatCurrencyValue(bucket.amountIrr, currency)} ({formatPercent(bucket.percent, 0)})
                      </bdi>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${bucket.percent}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {metrics?.topOverdueCustomer && (
              <div className="mt-5 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-default)]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs text-[var(--text-muted)]">بیشترین تأخیر وصول:</span>
                  <Badge tone="danger">
                    {toPersianDigits(metrics.topOverdueCustomer.maxDaysOverdue)} روز تأخیر
                  </Badge>
                </div>
                <div className="text-xs font-bold text-[var(--text-strong)]">
                  {metrics.topOverdueCustomer.name}
                </div>
                <div className="text-xs text-[var(--text-muted)] num-tabular mt-1 mb-3">
                  مانده باز:{' '}
                  <bdi className="font-bold text-[var(--text-strong)]">
                    {formatCurrencyValue(metrics.topOverdueCustomer.amountIrr, currency, {
                      includeUnit: true,
                    })}
                  </bdi>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  icon="bell"
                  className="w-full"
                  onClick={() => {
                    pushToast({
                      variant: 'warning',
                      title: 'یادآوری وصول ثبت شد',
                      description: `اخطار سیستمی برای ${metrics.topOverdueCustomer?.name} در صف ارسال قرار گرفت.`,
                    });
                  }}
                >
                  ارسال یادآوری وصول
                </Button>
              </div>
            )}
          </div>
        </aside>
      </section>

      {/* 4. VAT Preliminary Assessment & AI Financial Insights (Single Source of Truth) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* VAT Card */}
        <article className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-xs)] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] mb-4">
              <div className="flex items-center gap-2">
                <Icon name="percent" size={18} className="text-[var(--text-accent)]" />
                <h2 className="text-base font-bold text-[var(--text-strong)]">
                  برآورد مالیات بر ارزش افزوده ({dataset?.meta.vatQuarterLabel ?? 'پاییز ۱۴۰۴'})
                </h2>
              </div>
              <Badge tone="neutral">برآورد از اسناد ثبت‌شده در نرم‌افزار واسط</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--text-muted)] block mb-1">
                  اعتبار مالیاتی خرید (ورودی):
                </span>
                <bdi className="text-base font-bold text-[var(--text-strong)] num-tabular">
                  {metrics ? formatCurrencyValue(metrics.vatInputIrr, currency, { includeUnit: true }) : '—'}
                </bdi>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--text-muted)] block mb-1">
                  مالیات متعلقه فروش (خروجی):
                </span>
                <bdi className="text-base font-bold text-[var(--text-strong)] num-tabular">
                  {metrics ? formatCurrencyValue(metrics.vatOutputIrr, currency, { includeUnit: true }) : '—'}
                </bdi>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--text-muted)] block mb-1">
                  علی‌الحساب پرداخت‌شده:
                </span>
                <bdi className="text-base font-bold text-[var(--text-strong)] num-tabular">
                  {metrics ? formatCurrencyValue(metrics.vatPrepaidIrr, currency, { includeUnit: true }) : '—'}
                </bdi>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--brand-navy)] text-white">
                <span className="text-xs text-white/75 block mb-1">مانده خالص قابل پرداخت:</span>
                <bdi className="text-base font-bold text-white num-tabular">
                  {metrics ? formatCurrencyValue(metrics.vatNetPayableIrr, currency, { includeUnit: true }) : '—'}
                </bdi>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)]/70 border border-[var(--border-subtle)] space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[var(--text-strong)]">
                  مهلت ارسال اظهارنامه: {toPersianDigits(dataset?.meta.vatDeadlineJalali ?? '1404/10/30')}
                </span>
                <span className="font-bold text-[var(--state-success)] num-tabular">
                  {toPersianDigits(dataset?.meta.vatDaysRemaining ?? 42)} روز باقی‌مانده
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                <div className="h-full rounded-full bg-[var(--state-success)]" style={{ width: '65%' }} />
              </div>
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
            <span className="text-[var(--text-muted)]">برآورد دوره‌ای؛ وضعیت ارسال خارجی جداگانه پیگیری می‌شود</span>
            <Button size="sm" variant="secondary" onClick={() => navigate('tax')}>
              مدیریت اظهارنامه
            </Button>
          </div>
        </article>

        {/* AI Financial Insights */}
        <article className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-xs)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] mb-4">
              <div className="flex items-center gap-2">
                <Icon name="sparkles" size={18} className="text-[var(--state-info)]" />
                <h2 className="text-base font-bold text-[var(--text-strong)]">
                  بینش‌های تحلیلی مدیریت (هوش مالی)
                </h2>
              </div>
              <Badge tone="info">موتور قواعد ERP</Badge>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] border-inline-start-4 border-inline-start-[var(--state-success)] flex items-start gap-3">
                <Icon name="check" size={18} className="text-[var(--state-success)] mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-bold text-[var(--text-strong)] mb-0.5">
                    رشد مثبت نقدینگی بانکی
                  </div>
                  <p className="text-[var(--text-muted)]">
                    مجموع موجودی حساب‌های فعال با رشد{' '}
                    <bdi className="font-bold text-[var(--text-strong)] num-tabular">
                      {metrics ? formatPercent(metrics.bankDeltaPercent, 1, true) : '—'}
                    </bdi>{' '}
                    نسبت به ماه قبل، پوشش مناسبی برای تعهدات کوتاه‌مدت ایجاد کرده است.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] border-inline-start-4 border-inline-start-[var(--state-warning)] flex items-start gap-3">
                <Icon name="alert" size={18} className="text-[var(--state-warning)] mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-bold text-[var(--text-strong)] mb-0.5">
                    تعهدات چک‌های صیادی سررسید ۷ روزه
                  </div>
                  <p className="text-[var(--text-muted)]">
                    مجموع چک‌های در شرف سررسید در ۷ روز آینده دقیقاً{' '}
                    <bdi className="font-bold text-[var(--text-strong)] num-tabular">
                      {metrics
                        ? formatCurrencyValue(metrics.payablesDue7DaysIrr, currency, {
                            includeUnit: true,
                          })
                        : '—'}
                    </bdi>{' '}
                    است (هم‌تراز با کارت تعهدات تأمین‌کنندگان).
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] border-inline-start-4 border-inline-start-[var(--border-strong)] flex items-start gap-3">
                <Icon name="info" size={18} className="text-[var(--text-muted)] mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-bold text-[var(--text-strong)] mb-0.5">
                    اسناد نیازمند تکمیل انبار و مغایرت‌گیری
                  </div>
                  <p className="text-[var(--text-muted)]">
                    تعداد{' '}
                    <bdi className="font-bold text-[var(--text-strong)] num-tabular">
                      {toPersianDigits(
                        scopedDocs.filter((d) => d.status === 'needs_review').length
                      )}
                    </bdi>{' '}
                    سند در وضعیت نیازمند بررسی مغایرت (از جمله{' '}
                    <code className="font-mono bg-[var(--surface-muted)] px-1 py-0.5 rounded" dir="ltr">
                      WH-PR-9031
                    </code>
                    ) ثبت شده است.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">مبتنی بر داده‌های یکپارچه سامانه</span>
            <Button size="sm" variant="ghost" onClick={() => navigate('ai-agent')}>
              ورود به مرکز AI Agent
            </Button>
          </div>
        </article>
      </section>

      {/* 5. Audit Trail DataTable */}
      <DataTable<AuditDocument>
        title="جدول وقایع و اسناد مالی اخیر (دفتر ثبت و ممیزی)"
        subtitle="جستجوی هوشمند فارسی (نرمال‌سازی ی/ك و نیم‌فاصله)، مرتب‌سازی، انتخاب گروهی و خروجی استاندارد"
        caption="جدول اسناد مالی اخیر"
        rows={[...scopedDocs].sort((a, b) => compareJalaliStrings(b.dateTimeJalali, a.dateTimeJalali))}
        columns={docColumns}
        loading={loading}
        error={error}
        onRetry={onRefresh}
        exportFilename="farzam-audit-documents"
        searchText={(r) => `${r.code} ${r.txType} ${r.counterparty} ${r.actor} ${r.dateTimeJalali}`}
        filterOptions={[
          { value: '', label: 'همه وضعیت‌ها' },
          ...(Object.keys(DOC_STATUS_META) as DocumentStatus[]).map((st) => ({
            value: st,
            label: DOC_STATUS_META[st].label,
          })),
        ]}
        filterMatch={(r, val) => r.status === val}
        bulkActions={[
          {
            id: 'approve',
            label: 'تأیید گروهی اسناد انتخاب‌شده',
            variant: 'primary',
            onClick: (selected) => {
              void onApproveDocs(selected.map((s) => s.id));
            },
          },
        ]}
        footerSummary={(filtered) => {
          const totalIn = filtered
            .filter((d) => d.txCategory === 'inflow')
            .reduce((s, d) => s + (d.amountIrr ?? 0), 0);
          const totalOut = filtered
            .filter((d) => d.txCategory === 'outflow')
            .reduce((s, d) => s + (d.amountIrr ?? 0), 0);
          return (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span>
                ورودی:{' '}
                <bdi className="text-[var(--state-success)] font-bold num-tabular">
                  {formatCurrencyValue(totalIn, currency, { includeUnit: true })}
                </bdi>
              </span>
              <span>
                خروجی:{' '}
                <bdi className="text-[var(--text-strong)] font-bold num-tabular">
                  {formatCurrencyValue(totalOut, currency, { includeUnit: true })}
                </bdi>
              </span>
              <span className="text-[var(--text-muted)] num-tabular">
                ({toPersianDigits(filtered.length)} سند از {toPersianDigits(scopedDocs.length)})
              </span>
            </div>
          );
        }}
      />

      {/* Document Quick Detail Drawer */}
      <Drawer
        open={Boolean(selectedDoc)}
        onClose={() => setSelectedDoc(null)}
        title={selectedDoc ? `جزئیات سند ${selectedDoc.code}` : ''}
        subtitle={selectedDoc?.txType}
        footer={
          selectedDoc && selectedDoc.status !== 'approved' ? (
            <Button
              variant="primary"
              size="sm"
              icon="check"
              onClick={async () => {
                await onApproveDocs([selectedDoc.id]);
                setSelectedDoc(null);
              }}
            >
              تأیید نهایی سند
            </Button>
          ) : undefined
        }
      >
        {selectedDoc && (
          <dl className="space-y-4 text-xs">
            <div className="flex justify-between py-2.5 border-b border-[var(--border-subtle)]">
              <dt className="text-[var(--text-muted)]">طرف‌حساب</dt>
              <dd className="font-bold text-[var(--text-strong)]">{selectedDoc.counterparty}</dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-[var(--border-subtle)]">
              <dt className="text-[var(--text-muted)]">تاریخ ثبت</dt>
              <dd className="num-tabular font-semibold">
                <bdi dir="ltr">{toPersianDigits(selectedDoc.dateTimeJalali)}</bdi>
              </dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-[var(--border-subtle)]">
              <dt className="text-[var(--text-muted)]">مبلغ سند</dt>
              <dd className="font-mono font-bold num-tabular">
                {formatCurrencyValue(selectedDoc.amountIrr, currency, { includeUnit: true })}
              </dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-[var(--border-subtle)]">
              <dt className="text-[var(--text-muted)]">اقدام‌کننده</dt>
              <dd className="font-semibold">{selectedDoc.actor}</dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-[var(--border-subtle)]">
              <dt className="text-[var(--text-muted)]">وضعیت</dt>
              <dd>
                <Badge tone={DOC_STATUS_META[selectedDoc.status].tone} dot>
                  {DOC_STATUS_META[selectedDoc.status].label}
                </Badge>
              </dd>
            </div>
            {selectedDoc.notes && (
              <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                <dt className="text-[var(--text-muted)] mb-1 font-semibold">شرح و یادداشت ممیزی:</dt>
                <dd className="text-[var(--text-strong)] leading-relaxed">{selectedDoc.notes}</dd>
              </div>
            )}
          </dl>
        )}
      </Drawer>

      {/* 6. System Status Footer */}
      <footer className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] px-5 py-3 shadow-[var(--shadow-xs)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-5">
          <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-strong)]">
            <span className="w-2 h-2 rounded-full bg-[var(--state-success)]" />
            پایگاه داده اصلی: برخط و همگام
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="shield" size={15} className="text-[var(--state-success)]" />
            وب‌سرویس سامانه مودیان: متصل (TLS 1.3)
          </span>
          <span>
            پشتیبان‌گیری خودکار: {toPersianDigits(dataset?.meta.backupMinutesAgo ?? 35)} دقیقه پیش
          </span>
        </div>
        <div className="flex items-center gap-3">
          <bdi dir="ltr" className="font-mono text-[11px]">
            {dataset?.meta.serverNode ?? 'SRV-TEH-04'}
          </bdi>
        </div>
      </footer>
    </div>
  );
};
