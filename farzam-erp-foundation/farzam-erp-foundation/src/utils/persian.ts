/**
 * Persian (fa-IR) text normalization, digit conversion, collation, and fuzzy matching.
 * Handles Arabic vs Persian Yeh (ي/ی), Kaf (ك/ک), Alef variants, ZWNJ (\u200C),
 * and Arabic/Persian/Latin numerals uniformly.
 */

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toPersianDigits(input: string | number): string {
  return String(input)
    .replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)])
    .replace(/\./g, '٫');
}

export function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/٫/g, '.')
    .replace(/٬/g, '');
}

/**
 * Normalizes Persian/Arabic text for reliable searching and deduplication.
 */
export function normalizePersian(input: string): string {
  return toLatinDigits(input)
    .replace(/[\u064A\u0649\u06CC]/g, 'ی') // Arabic Yeh & Alef Maksura -> Persian Yeh
    .replace(/[\u0643\u06AA]/g, 'ک')       // Arabic Kaf -> Persian Kaf
    .replace(/[\u0622\u0623\u0625]/g, 'ا') // Alef Madda/Hamza -> plain Alef
    .replace(/\u0629/g, 'ه')               // Teh Marbuta -> Heh
    .replace(/[\u064B-\u065F\u0670]/g, '') // Strip diacritics (harakat)
    .replace(/\u200C/g, ' ')               // ZWNJ (half-space) -> space for matching
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const faCollator = new Intl.Collator('fa-IR', {
  sensitivity: 'base',
  numeric: true,
});

export function comparePersian(a: string, b: string): number {
  return faCollator.compare(normalizePersian(a), normalizePersian(b));
}

/**
 * Persian-aware fuzzy match scoring (returns score > 0 on match, 0 on no match).
 */
export function fuzzyScorePersian(query: string, target: string): number {
  const q = normalizePersian(query);
  if (!q) return 1;
  const t = normalizePersian(target);
  if (t === q) return 100;
  if (t.startsWith(q)) return 85;
  if (t.includes(q)) return 70;

  // Token-based match
  const tokens = q.split(' ').filter(Boolean);
  if (tokens.length > 1 && tokens.every((tok) => t.includes(tok))) {
    return 60;
  }

  // Subsequence fuzzy match
  let qi = 0;
  let consecutive = 0;
  let score = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      score += 2 + consecutive;
    } else {
      consecutive = 0;
    }
  }
  return qi === q.length ? Math.min(55, score) : 0;
}
