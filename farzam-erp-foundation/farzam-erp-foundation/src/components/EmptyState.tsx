import React from 'react';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  tone?: 'neutral' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'search',
  title,
  description,
  tone = 'neutral',
  actionLabel,
  onAction,
}) => (
  <div
    role={tone === 'error' ? 'alert' : 'status'}
    className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--surface-subtle)]/40"
  >
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 border"
      style={
        tone === 'error'
          ? {
              backgroundColor: 'var(--state-danger-bg)',
              color: 'var(--state-danger)',
              borderColor: 'var(--state-danger-border)',
            }
          : {
              backgroundColor: 'var(--surface-base)',
              color: 'var(--text-muted)',
              borderColor: 'var(--border-default)',
            }
      }
    >
      <Icon name={tone === 'error' ? 'alert' : icon} size={22} />
    </div>
    <h3 className="text-sm font-bold text-[var(--text-strong)]">{title}</h3>
    {description && (
      <p className="text-xs text-[var(--text-muted)] mt-1 max-w-md leading-relaxed">
        {description}
      </p>
    )}
    {actionLabel && onAction && (
      <div className="mt-4">
        <Button variant={tone === 'error' ? 'primary' : 'secondary'} size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
    )}
  </div>
);
