import React, { useEffect, useRef } from 'react';
import { trapFocus } from '@/utils/a11y';
import { Icon } from './Icon';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  footer,
  children,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    document.body.style.overflow = 'hidden';
    const release = trapFocus(panelRef.current, onClose);
    return () => {
      release();
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[var(--z-drawer)] flex justify-end" role="presentation">
      <div
        className="fixed inset-0 bg-[var(--surface-overlay)] backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        tabIndex={-1}
        className="relative w-full max-w-xl h-dvh bg-[var(--surface-base)] border-inline-start border-[var(--border-default)] shadow-[var(--shadow-lg)] flex flex-col pb-[env(safe-area-inset-bottom,0px)]"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--border-default)]">
          <div className="min-w-0">
            <h2 id="drawer-title" className="text-base font-bold text-[var(--text-strong)] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنل کشویی"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-strong)] hover:bg-[var(--surface-subtle)] cursor-pointer shrink-0"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[var(--border-default)] bg-[var(--surface-subtle)]/50 flex flex-wrap items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
};
