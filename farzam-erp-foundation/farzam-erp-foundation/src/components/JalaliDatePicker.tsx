import React, { useEffect, useRef, useState } from 'react';
import {
  JALALI_MONTHS_FA,
  JALALI_WEEKDAYS_SHORT_FA,
  formatJalali,
  jalaliMonthLength,
  jalaliWeekday,
  parseJalali,
  type JalaliDate,
} from '@/utils/jalali';
import { toPersianDigits } from '@/utils/persian';
import { Icon } from './Icon';

export interface JalaliDatePickerProps {
  value: string; // e.g. "1404/09/18"
  onChange: (nextJalali: string) => void;
  label?: string;
  id?: string;
}

export const JalaliDatePicker: React.FC<JalaliDatePickerProps> = ({
  value,
  onChange,
  label = 'تاریخ شمسی',
  id,
}) => {
  const parsed = parseJalali(value) ?? { jy: 1404, jm: 9, jd: 18 };
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed.jy);
  const [viewMonth, setViewMonth] = useState(parsed.jm);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const daysInMonth = jalaliMonthLength(viewYear, viewMonth);
  const firstWeekday = jalaliWeekday(viewYear, viewMonth, 1);

  const shiftMonth = (delta: number) => {
    let nextM = viewMonth + delta;
    let nextY = viewYear;
    if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    } else if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    }
    setViewMonth(nextM);
    setViewYear(nextY);
  };

  const selectDay = (jd: number) => {
    const next: JalaliDate = { jy: viewYear, jm: viewMonth, jd };
    onChange(formatJalali(next, false));
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative inline-block">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${toPersianDigits(value)}`}
        onClick={() => setOpen((o) => !o)}
        className="h-9 inline-flex items-center gap-2 px-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-base)] hover:bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-strong)] cursor-pointer shadow-xs transition-colors"
      >
        <Icon name="calendar" size={16} className="text-[var(--text-muted)]" />
        <bdi dir="ltr" className="num-tabular">
          {toPersianDigits(value)}
        </bdi>
        <Icon name="chevron-down" size={14} className="text-[var(--text-muted)]" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="تقویم جلالی"
          className="absolute top-11 inset-inline-start-0 z-[var(--z-popover)] w-72 rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-lg)] p-3.5"
        >
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="ماه قبل"
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-subtle)] text-[var(--text-strong)] cursor-pointer"
            >
              <Icon name="chevron-right" size={16} />
            </button>
            <span className="text-xs font-bold text-[var(--text-strong)] num-tabular">
              {JALALI_MONTHS_FA[viewMonth - 1]} {toPersianDigits(viewYear)}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="ماه بعد"
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-subtle)] text-[var(--text-strong)] cursor-pointer"
            >
              <Icon name="chevron-left" size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {JALALI_WEEKDAYS_SHORT_FA.map((wd) => (
              <span key={wd} className="text-[11px] font-bold text-[var(--text-muted)] py-1">
                {wd}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <span key={`empty-${i}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const isSelected =
                parsed.jy === viewYear && parsed.jm === viewMonth && parsed.jd === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDay(day)}
                  aria-pressed={isSelected}
                  className={`h-8 w-8 mx-auto rounded-lg text-xs font-semibold num-tabular transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-cta-bg)] text-white shadow-xs'
                      : 'text-[var(--text-strong)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  {toPersianDigits(day)}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setViewYear(1404);
                setViewMonth(9);
                onChange('1404/09/18');
                setOpen(false);
              }}
              className="text-[var(--text-accent)] font-semibold hover:underline cursor-pointer"
            >
              امروز (۱۸ آذر ۱۴۰۴)
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-strong)] cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
