import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_NAV_ITEMS } from '@/config/navigation';
import { useApp } from '@/context/AppContext';
import type { ErpDataset } from '@/types/erp';
import { trapFocus } from '@/utils/a11y';
import { fuzzyScorePersian } from '@/utils/persian';
import { Icon, type IconName } from './Icon';

interface CommandEntry {
  id: string;
  group: 'صفحات سامانه' | 'اسناد و فاکتورها' | 'اقدامات سریع';
  title: string;
  subtitle: string;
  icon: IconName;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  dataset: ErpDataset | null;
  onQuickCreateInvoice: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  dataset,
  onQuickCreateInvoice,
}) => {
  const {
    commandOpen,
    setCommandOpen,
    navigate,
    role,
    toggleTheme,
    toggleCurrency,
    toggleDir,
    theme,
    currency,
    dir,
  } = useApp();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!commandOpen || !dialogRef.current) return;
    setQuery('');
    setActiveIndex(0);
    document.body.style.overflow = 'hidden';
    const release = trapFocus(dialogRef.current, () => setCommandOpen(false));
    window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      release();
      document.body.style.overflow = '';
    };
  }, [commandOpen, setCommandOpen]);

  const entries = useMemo<CommandEntry[]>(() => {
    const pageItems: CommandEntry[] = ALL_NAV_ITEMS.filter((i) => i.roles.includes(role)).map(
      (item) => ({
        id: `page-${item.id}`,
        group: 'صفحات سامانه',
        title: item.labelFa,
        subtitle: item.descriptionFa,
        icon: item.icon,
        onSelect: () => {
          navigate(item.id);
          setCommandOpen(false);
        },
      })
    );

    const docItems: CommandEntry[] = (dataset?.auditDocuments ?? []).map((doc) => ({
      id: `doc-${doc.id}`,
      group: 'اسناد و فاکتورها',
      title: `${doc.code} — ${doc.counterparty}`,
      subtitle: `${doc.txType} (${doc.dateTimeJalali})`,
      icon: 'receipt',
      onSelect: () => {
        navigate('dashboard');
        setCommandOpen(false);
      },
    }));

    const invItems: CommandEntry[] = (dataset?.invoices ?? []).map((inv) => ({
      id: `inv-${inv.id}`,
      group: 'اسناد و فاکتورها',
      title: `${inv.invoiceNumber} — ${inv.counterparty}`,
      subtitle: inv.kind === 'sales' ? 'فاکتور فروش رسمی' : 'فاکتور خرید',
      icon: 'receipt',
      onSelect: () => {
        navigate('invoices');
        setCommandOpen(false);
      },
    }));

    const actionItems: CommandEntry[] = [
      {
        id: 'act-new-inv',
        group: 'اقدامات سریع',
        title: 'ثبت فاکتور جدید',
        subtitle: 'باز کردن فرم ثبت صورت‌حساب فروش یا خرید',
        icon: 'plus',
        onSelect: () => {
          setCommandOpen(false);
          navigate('invoices');
          onQuickCreateInvoice();
        },
      },
      {
        id: 'act-theme',
        group: 'اقدامات سریع',
        title: theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک',
        subtitle: 'تغییر تم ظاهری سامانه بر اساس توکن‌های طراحی',
        icon: theme === 'dark' ? 'sun' : 'moon',
        onSelect: () => {
          toggleTheme();
          setCommandOpen(false);
        },
      },
      {
        id: 'act-currency',
        group: 'اقدامات سریع',
        title: currency === 'IRR' ? 'تغییر واحد به تومان' : 'تغییر واحد به ریال',
        subtitle: 'تبدیل نمایش کلیه ارقام مالی (ذخیره‌سازی پایه همواره ریال است)',
        icon: 'coins',
        onSelect: () => {
          toggleCurrency();
          setCommandOpen(false);
        },
      },
      {
        id: 'act-dir',
        group: 'اقدامات سریع',
        title: dir === 'rtl' ? 'Switch layout to LTR' : 'بازگشت به چیدمان راست‌به‌چپ (RTL)',
        subtitle: 'تست پشتیبانی کامل از CSS Logical Properties',
        icon: 'globe',
        onSelect: () => {
          toggleDir();
          setCommandOpen(false);
        },
      },
    ];

    return [...pageItems, ...actionItems, ...invItems, ...docItems];
  }, [
    role,
    dataset,
    navigate,
    setCommandOpen,
    onQuickCreateInvoice,
    theme,
    currency,
    dir,
    toggleTheme,
    toggleCurrency,
    toggleDir,
  ]);

  const results = useMemo(() => {
    if (!query.trim()) return entries.slice(0, 12);
    return entries
      .map((entry) => ({
        entry,
        score: Math.max(
          fuzzyScorePersian(query, entry.title),
          fuzzyScorePersian(query, entry.subtitle)
        ),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.entry);
  }, [entries, query]);

  if (!commandOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      results[activeIndex].onSelect();
    }
  };

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-start justify-center pt-[10vh] p-4">
      <div
        className="fixed inset-0 bg-[var(--surface-overlay)] backdrop-blur-[2px]"
        onClick={() => setCommandOpen(false)}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="جستجوی سریع و پالت دستورات"
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-xl rounded-2xl border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-lg)] overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-default)]">
          <Icon name="search" size={18} className="text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="جستجو در صفحات، اسناد، فاکتورها یا اجرای دستور..."
            aria-label="عبارت جستجوی پالت دستورات"
            className="flex-1 bg-transparent text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="px-2 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border-default)] text-[11px] font-mono text-[var(--text-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55dvh] overflow-y-auto p-2" role="listbox">
          {results.length === 0 ? (
            <p className="py-10 text-center text-xs text-[var(--text-muted)]">
              موردی مطابق «{query}» پیدا نشد.
            </p>
          ) : (
            results.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-start transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft-bg)] text-[var(--text-strong)]'
                      : 'text-[var(--text-strong)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <span className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] shrink-0">
                    <Icon name={item.icon} size={16} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold truncate">{item.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] px-2 py-0.5 rounded bg-[var(--surface-subtle)] shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
