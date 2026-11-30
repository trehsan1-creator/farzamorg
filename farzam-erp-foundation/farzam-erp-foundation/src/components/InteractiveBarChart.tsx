import React, { useMemo, useState } from 'react';
import type { CurrencyUnit, MonthlyLedgerPoint } from '@/types/erp';
import { formatCurrencyValue, getCurrencyLabel } from '@/utils/currency';
import { toPersianDigits } from '@/utils/persian';

export type SeriesKey = 'sales' | 'purchases' | 'expenses';

export interface InteractiveBarChartProps {
  points: MonthlyLedgerPoint[];
  currentMonthIndex: number;
  currency: CurrencyUnit;
  visibleSeries: Record<SeriesKey, boolean>;
  isRtl: boolean;
}

const SERIES_CONFIG: { key: SeriesKey; label: string; colorVar: string; field: keyof MonthlyLedgerPoint }[] = [
  { key: 'sales', label: 'فروش ناخالص رسمی', colorVar: 'var(--chart-sales)', field: 'salesIrr' },
  { key: 'purchases', label: 'خرید مواد و تأمین کالا', colorVar: 'var(--chart-purchases)', field: 'purchasesIrr' },
  { key: 'expenses', label: 'هزینه‌های جاری سازمانی', colorVar: 'var(--chart-expenses)', field: 'expensesIrr' },
];

export const InteractiveBarChart: React.FC<InteractiveBarChartProps> = ({
  points,
  currentMonthIndex,
  currency,
  visibleSeries,
  isRtl,
}) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const activeSeries = useMemo(
    () => SERIES_CONFIG.filter((s) => visibleSeries[s.key]),
    [visibleSeries]
  );

  const divisor = currency === 'IRT' ? 1e10 : 1e9; // Billions of Toman or Rial
  const unitLabel = currency === 'IRT' ? 'میلیارد تومان' : 'میلیارد ریال';

  const maxBillion = useMemo(() => {
    let maxVal = 10;
    for (const p of points) {
      for (const s of activeSeries) {
        const val = (p[s.field] as number) / divisor;
        if (val > maxVal) maxVal = val;
      }
    }
    return Math.ceil(maxVal / 10) * 10;
  }, [points, activeSeries, divisor]);

  const top = 18;
  const base = 204;
  const x0 = 16;
  const x1 = 640;
  const n = Math.max(1, points.length);
  const slot = (x1 - x0) / n;
  const barWidth = Math.min(18, slot / (Math.max(1, activeSeries.length) + 1.4));
  const toY = (v: number) => base - (v / maxBillion) * (base - top);

  const ticks = useMemo(() => {
    const step = maxBillion / 5;
    return [0, 1, 2, 3, 4, 5].map((i) => Math.round(i * step));
  }, [maxBillion]);

  const handleGroupKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIdx(isRtl ? Math.min(points.length - 1, idx + 1) : Math.max(0, idx - 1));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIdx(isRtl ? Math.max(0, idx - 1) : Math.min(points.length - 1, idx + 1));
    } else if (e.key === 'Escape') {
      setActiveIdx(null);
    }
  };

  const activePoint = activeIdx !== null ? points[activeIdx] : null;

  return (
    <div className="relative">
      {/* Live Tooltip Popover */}
      <div
        className="min-h-[38px] mb-2 px-3 py-1.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs"
        aria-live="polite"
      >
        {activePoint ? (
          <>
            <span className="font-bold text-[var(--text-strong)]">
              {activePoint.monthNameFa}
              {activePoint.monthIndex === currentMonthIndex ? ' (ماه جاری)' : ''}
              {activePoint.isForecast ? ' — برآوردی' : ''}
            </span>
            <div className="flex flex-wrap items-center gap-3 num-tabular">
              {activeSeries.map((s) => (
                <span key={s.key} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: s.colorVar }}
                  />
                  <span className="text-[var(--text-muted)]">{s.label.split(' ')[0]}:</span>
                  <bdi className="font-bold text-[var(--text-strong)]">
                    {formatCurrencyValue(activePoint[s.field] as number, currency, {
                      compact: true,
                      includeUnit: true,
                      isRtl,
                    })}
                  </bdi>
                </span>
              ))}
            </div>
          </>
        ) : (
          <span className="text-[var(--text-muted)]">
            برای مشاهده جزئیات دقیق هر ماه، نشانگر را روی ستون‌ها ببرید یا با کلید Tab و جهت‌نما پیمایش کنید ({unitLabel}).
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto pb-1">
        <svg
          viewBox="0 0 692 238"
          className="w-full h-auto select-none"
          style={{ minWidth: '580px' }}
          role="img"
          aria-label={`نمودار ستونی فروش، خرید و هزینه جاری ماهانه به ${unitLabel}`}
        >
          {/* Horizontal gridlines & Y-axis ticks */}
          {ticks.map((v) => {
            const y = toY(v);
            return (
              <g key={v}>
                <line
                  x1={x0}
                  x2={x1}
                  y1={y}
                  y2={y}
                  stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                  strokeDasharray={v === 0 ? undefined : '3,3'}
                />
                <text
                  x={682}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="var(--text-muted)"
                  className="num-tabular"
                >
                  {toPersianDigits(v)}
                </text>
              </g>
            );
          })}

          {/* Month bar clusters */}
          {points.map((point, idx) => {
            const cx = isRtl ? x1 - (idx + 0.5) * slot : x0 + (idx + 0.5) * slot;
            const isActive = activeIdx === idx;
            const isCurrent = point.monthIndex === currentMonthIndex;
            const count = activeSeries.length;

            return (
              <g
                key={point.monthIndex}
                tabIndex={0}
                role="button"
                aria-label={`${point.monthNameFa}: فروش ${formatCurrencyValue(
                  point.salesIrr,
                  currency,
                  { compact: true }
                )} ${getCurrencyLabel(currency, isRtl)}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                onFocus={() => setActiveIdx(idx)}
                onBlur={() => setActiveIdx(null)}
                onKeyDown={(e) => handleGroupKeyDown(e, idx)}
                className="cursor-pointer outline-none"
              >
                {/* Hover/Focus Highlight Backdrop */}
                <rect
                  x={cx - slot / 2 + 2}
                  y={top - 4}
                  width={Math.max(12, slot - 4)}
                  height={base - top + 8}
                  rx="6"
                  fill={isActive ? 'var(--surface-subtle)' : 'transparent'}
                />

                {activeSeries.map((s, j) => {
                  const valB = (point[s.field] as number) / divisor;
                  const h = Math.max(2, (valB / maxBillion) * (base - top));
                  const offset = ((count - 1) / 2 - j) * (barWidth + 2.5);
                  return (
                    <rect
                      key={s.key}
                      x={cx + offset - barWidth / 2}
                      y={base - h}
                      width={barWidth}
                      height={h}
                      rx="2.5"
                      fill={s.colorVar}
                      opacity={point.isForecast ? 0.42 : isActive ? 1 : 0.92}
                    />
                  );
                })}

                <text
                  x={cx}
                  y={224}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={isCurrent || isActive ? '700' : '500'}
                  fill={
                    isCurrent || isActive
                      ? 'var(--text-strong)'
                      : point.isForecast
                      ? 'var(--text-muted)'
                      : 'var(--text-default)'
                  }
                >
                  {point.monthNameFa}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Screen-reader accessible tabular fallback */}
      <table className="sr-only">
        <caption>عملکرد ماهانه فروش، خرید و هزینه ({unitLabel})</caption>
        <thead>
          <tr>
            <th>ماه</th>
            <th>فروش</th>
            <th>خرید</th>
            <th>هزینه</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.monthIndex}>
              <th>{p.monthNameFa}</th>
              <td>{formatCurrencyValue(p.salesIrr, currency, { includeUnit: true })}</td>
              <td>{formatCurrencyValue(p.purchasesIrr, currency, { includeUnit: true })}</td>
              <td>{formatCurrencyValue(p.expensesIrr, currency, { includeUnit: true })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InteractiveBarChart;
