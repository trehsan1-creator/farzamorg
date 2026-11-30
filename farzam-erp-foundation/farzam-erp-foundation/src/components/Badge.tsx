import React from 'react';
import { Icon, type IconName } from './Icon';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'neutral';

export interface BadgeProps {
  tone?: BadgeTone;
  icon?: IconName;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const TONE_STYLES: Record<BadgeTone, React.CSSProperties> = {
  success: {
    backgroundColor: 'var(--state-success-bg)',
    color: 'var(--state-success)',
    borderColor: 'var(--state-success-border)',
  },
  warning: {
    backgroundColor: 'var(--state-warning-bg)',
    color: 'var(--state-warning)',
    borderColor: 'var(--state-warning-border)',
  },
  danger: {
    backgroundColor: 'var(--state-danger-bg)',
    color: 'var(--state-danger)',
    borderColor: 'var(--state-danger-border)',
  },
  info: {
    backgroundColor: 'var(--state-info-bg)',
    color: 'var(--state-info)',
    borderColor: 'var(--state-info-border)',
  },
  accent: {
    backgroundColor: 'var(--accent-soft-bg)',
    color: 'var(--text-accent)',
    borderColor: 'var(--accent-soft-border)',
  },
  neutral: {
    backgroundColor: 'var(--surface-subtle)',
    color: 'var(--text-muted)',
    borderColor: 'var(--border-default)',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  icon,
  dot = false,
  children,
  className = '',
}) => (
  <span
    style={TONE_STYLES[tone]}
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${className}`}
  >
    {dot && (
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: 'currentColor' }}
        aria-hidden="true"
      />
    )}
    {icon && <Icon name={icon} size={13} />}
    <span>{children}</span>
  </span>
);
