import React, { Suspense, lazy, useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { deriveChartSummary } from '@/data/selectors';
import type { MonthlyLedgerPoint } from '@/types/erp';
import { formatCurrencyValue } from '@/utils/currency';
import { toPersianDigits } from '@/utils/persian';
import { Icon } from './Icon';
import type { SeriesKey } from './InteractiveBarChart';
import { Skeleton } from './Skeleton';
import { Tabs } from './Tabs';

const LazyInteractiveBarChart = lazy(() => import('./InteractiveBarChart'));

export interface ChartCardProps {
  ledger: MonthlyLedgerPoint[];
  currentMonthIndex: number;
  fiscalYear?: string;
  loading?: boolean;
  onOpenReports: () => void;
}

const PERIOD_TABS = [
  { id: '0-11', label: '۱۲ ماهه' },
  { id: '0-2', label: 'بهار' },
  { id: '3-5', label: 'تابستان' },
  { id: '6-8', label: 'پاییز' },
  { id: '9-11', label: 'زمستان' },
];

const LEGEND_ITEMS: { key: SeriesKey; label: string; colorVar: string }[] = [
  { key: 'sales', label: 'فروش ناخالص رسمی', colorVar: 'var(--chart-sales)' },
  { key: 'purchases', label: 'خرید مواد و تأمین کالا', colorVar: 'var(--chart-purchases)' },
  { key: 'expenses', label: 'هزینه‌های جاری سازمانی', colorVar: 'var(--chart-expenses)' },
];

export const ChartCard: React.FC<ChartCardProps> = ({
  ledger,
  currentMonthIndex,
  fiscalYear = '1404',
  loading = false,
  onOpenReports,
}) => {
  const { currency, dir } = useApp();
  const [period, setPeriod] = useState<string>('0-11');
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    sales: true,
    purchases: true,
    expenses: true,
  });

  const filteredPoints = useMemo(() => {
    const [start, end] = period.split('-').map(Number);
    return ledger.slice(start, end + 1);
  }, [ledger, period]);

  const summary = useMemo(() => deriveChartSummary(filteredPoints), [filteredPoints]);

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => {
      const enabledCount = Object.values(prev).filter(Boolean).length;
      if (prev[key] && enabledCount <= 1) return prev; // Keep at least one series visible
      return { ...prev, [key]: !prev[key] };
    });
  };

  return (
    <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-xs)] flex flex-col justify-between min-w-0">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="text-base font-bold text-[var(--text-strong)]">
              روند ماهانه فروش، خرید و هزینه‌های عملیاتی
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              عملکرد تجمیعی دوره‌های ۱۲ گانه سال مالی {toPersianDigits(fiscalYear)} (ستون‌های کم‌رنگ برآوردی‌اند)
            </p>
          </div>
          <Tabs
            items={PERIOD_TABS}
            activeId={period}
            onChange={setPeriod}
            ariaLabel="بازه نمودار"
          />
        </div>

        {/* Interactive Legend Toggles */}
        <div className="flex flex-wrap items-center gap-3 py-3 text-xs font-medium">
          {LEGEND_ITEMS.map((item) => {
            const on = visibleSeries[item.key];
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSeries(item.key)}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                  on
                    ? 'border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-strong)]'
                    : 'border-transparent bg-[var(--surface-subtle)] text-[var(--text-muted)] opacity-55 line-through'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-xs shrink-0"
                  style={{ backgroundColor: item.colorVar }}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <Skeleton className="h-[250px] w-full rounded-xl" />
        ) : (
          <Suspense fallback={<Skeleton className="h-[250px] w-full rounded-xl" />}>
            <LazyInteractiveBarChart
              points={filteredPoints}
              currentMonthIndex={currentMonthIndex}
              currency={currency}
              visibleSeries={visibleSeries}
              isRtl={dir === 'rtl'}
            />
          </Suspense>
        )}
      </div>

      {/* Dynamic Summary Strip (Always matches the active period!) */}
      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--surface-subtle)] px-4 py-2.5 rounded-lg text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--text-muted)]">
          <span>
            میانگین درآمد ماهانه{summary.includesForecast ? ' (برآوردی)' : ''}:{' '}
            <bdi className="text-[var(--text-strong)] font-bold num-tabular">
              {formatCurrencyValue(summary.avgSalesIrr, currency, {
                includeUnit: true,
                isRtl: dir === 'rtl',
              })}
            </bdi>
          </span>
          <span className="text-[var(--border-strong)]" aria-hidden="true">•</span>
          <span>
            نسبت پوشش هزینه‌ها:{' '}
            <bdi className="text-[var(--state-success)] font-bold num-tabular">
              {toPersianDigits(summary.expenseCoverageRatio.toFixed(2))}× (مطلوب)
            </bdi>
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenReports}
          className="inline-flex items-center gap-1 text-[var(--text-accent)] hover:text-[var(--text-accent-hover)] font-bold transition-colors cursor-pointer shrink-0"
        >
          <span>دفاتر سود و زیان تجمیعی</span>
          <Icon name="arrow-left" size={14} className="ltr:rotate-180" />
        </button>
      </div>
    </section>
  );
};
