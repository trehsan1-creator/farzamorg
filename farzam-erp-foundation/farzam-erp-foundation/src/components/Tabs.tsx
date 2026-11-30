import React, { useRef } from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number | string;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeId,
  onChange,
  ariaLabel,
  className = '',
}) => {
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const isRtl = document.documentElement.dir === 'rtl';
    let nextIdx = idx;
    if (e.key === 'ArrowRight') {
      nextIdx = isRtl ? (idx - 1 + items.length) % items.length : (idx + 1) % items.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = isRtl ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = items.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    onChange(items[nextIdx].id);
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[nextIdx]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-default)] overflow-x-auto max-w-full ${className}`}
    >
      {items.map((item, idx) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
              selected
                ? 'bg-[var(--surface-base)] text-[var(--text-strong)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-strong)]'
            }`}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className="px-1.5 py-0.2 rounded-full bg-[var(--surface-subtle)] text-[var(--text-muted)] text-[11px] num-tabular">
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
