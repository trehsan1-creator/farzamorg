import React from 'react';
import { useApp } from '@/context/AppContext';
import { Icon, type IconName } from './Icon';

const VARIANT_META: Record<
  'success' | 'warning' | 'danger' | 'info',
  { icon: IconName; color: string; bg: string; border: string }
> = {
  success: {
    icon: 'check',
    color: 'var(--state-success)',
    bg: 'var(--state-success-bg)',
    border: 'var(--state-success-border)',
  },
  warning: {
    icon: 'alert',
    color: 'var(--state-warning)',
    bg: 'var(--state-warning-bg)',
    border: 'var(--state-warning-border)',
  },
  danger: {
    icon: 'alert',
    color: 'var(--state-danger)',
    bg: 'var(--state-danger-bg)',
    border: 'var(--state-danger-border)',
  },
  info: {
    icon: 'info',
    color: 'var(--state-info)',
    bg: 'var(--state-info-bg)',
    border: 'var(--state-info-border)',
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-relevant="additions removals"
      className="fixed bottom-4 inset-inline-end-4 z-[var(--z-toast)] flex flex-col gap-2.5 w-[min(92vw,380px)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const meta = VARIANT_META[toast.variant];
        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto rounded-xl bg-[var(--surface-base)] border shadow-[var(--shadow-md)] p-3.5 flex items-start gap-3"
            style={{ borderColor: meta.border }}
          >
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
              style={{ backgroundColor: meta.bg, color: meta.color }}
            >
              <Icon name={meta.icon} size={15} />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[var(--text-strong)]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="بستن اعلان"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-strong)] hover:bg-[var(--surface-subtle)] cursor-pointer shrink-0"
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
