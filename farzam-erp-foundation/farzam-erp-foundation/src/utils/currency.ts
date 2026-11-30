import type { CurrencyUnit } from '@/types/erp';
import { toPersianDigits } from './persian';

/**
 * Formats integer Iranian Rials as either Rial (ریال) or Toman (تومان)
 * using proper Persian thousands (٬) and decimal (٫) separators.
 * Note: All monetary values in Farzam ERP are stored as integer Rials (BIGINT).
 */
export function convertIrrToUnit(amountIrr: number, unit: CurrencyUnit): number {
  return unit === 'IRT' ? Math.round(amountIrr / 10) : Math.round(amountIrr);
}

export function getCurrencyLabel(unit: CurrencyUnit, isRtl = true): string {
  if (isRtl) return unit === 'IRT' ? 'تومان' : 'ریال';
  return unit === 'IRT' ? 'IRT' : 'IRR';
}

export function formatIntegerPersian(value: number): string {
  const isNeg = value < 0;
  const abs = Math.abs(Math.round(value));
  const grouped = String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  const fa = toPersianDigits(grouped);
  return isNeg ? `−${fa}` : fa;
}

export function formatCurrencyValue(
  amountIrr: number | null | undefined,
  unit: CurrencyUnit,
  options: { compact?: boolean; includeUnit?: boolean; isRtl?: boolean } = {}
): string {
  if (amountIrr === null || amountIrr === undefined) return '—';
  const { compact = false, includeUnit = false, isRtl = true } = options;
  const converted = convertIrrToUnit(amountIrr, unit);
  const label = getCurrencyLabel(unit, isRtl);

  if (compact) {
    const abs = Math.abs(converted);
    const sign = converted < 0 ? '−' : '';
    if (abs >= 1_000_000_000) {
      const val = (abs / 1_000_000_000).toFixed(1).replace(/\.0$/, '');
      const text = `${sign}${toPersianDigits(val)} میلیارد`;
      return includeUnit ? `${text} ${label}` : text;
    }
    if (abs >= 1_000_000) {
      const val = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '');
      const text = `${sign}${toPersianDigits(val)} میلیون`;
      return includeUnit ? `${text} ${label}` : text;
    }
  }

  const formatted = formatIntegerPersian(converted);
  return includeUnit ? `${formatted} ${label}` : formatted;
}

export function formatPercent(value: number, decimals = 1, showPlus = false): string {
  const rounded = Number(value.toFixed(decimals));
  const prefix = showPlus && rounded > 0 ? '+' : rounded < 0 ? '−' : '';
  const absStr = Math.abs(rounded).toFixed(decimals).replace(/\.0+$/, '');
  return `${prefix}${toPersianDigits(absStr)}٪`;
}
