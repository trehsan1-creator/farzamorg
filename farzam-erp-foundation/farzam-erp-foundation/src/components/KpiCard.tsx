import React from 'react';
import { Badge, type BadgeTone } from './Badge';
import { Icon, type IconName } from './Icon';
import { KpiCardSkeleton } from './Skeleton';

export interface KpiCardProps {
  title: string;
  value: string;
  unit?: string;
  icon: IconName;
  metaText: string;
  metaTone?: 'success' | 'warning' | 'info' | 'danger' | 'neutral';
  metaIcon?: IconName;
  badgeText: string;
  badgeTone: BadgeTone;
  actionLabel: string;
  onAction: () => void;
  progressPercent?: number;
  loading?: boolean;
}

const META_COLOR: Record<NonNullable<KpiCardProps['metaTone']>, string> = {
  success: 'var(--state-success)',
  warning: 'var(--state-warning)',
  info: 'var(--state-info)',
  danger: 'var(--state-danger)',
  neutral: 'var(--text-muted)',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  unit,
  icon,
  metaText,
  metaTone = 'neutral',
  metaIcon,
  badgeText,
  badgeTone,
  actionLabel,
  onAction,
  progressPercent,
  loading = false,
}) => {
  if (loading) return <KpiCardSkeleton />;

  return (
    <article className="group rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-sm)] transition-all flex flex-col justify-between min-w-0">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-xs font-semibold text-[var(--text-muted)] truncate">{title}</h3>
          <div className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-strong)] flex items-center justify-center shrink-0">
            <Icon name={icon} size={17} />
          </div>
        </div>

        <div className="flex items-baseline gap-1.5 mb-2 flex-wrap">
          <bdi className="text-[22px] sm:text-[25px] font-extrabold text-[var(--text-strong)] num-tabular leading-tight tracking-tight">
            {value}
          </bdi>
          {unit && <span className="text-xs font-medium text-[var(--text-muted)]">{unit}</span>}
        </div>

        <div
          className="flex items-center gap-1.5 text-xs font-semibold mb-3"
          style={{ color: META_COLOR[metaTone] }}
        >
          {metaIcon && <Icon name={metaIcon} size={15} />}
          <span className="num-tabular leading-snug">{metaText}</span>
        </div>

        {typeof progressPercent === 'number' && (
          <div
            className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden mb-3"
            role="progressbar"
            aria-valuenow={Math.round(progressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={title}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, Math.max(0, progressPercent))}%`,
                backgroundColor:
                  progressPercent >= 85
                    ? 'var(--state-danger)'
                    : progressPercent >= 75
                    ? 'var(--brand-orange)'
                    : 'var(--state-success)',
              }}
            />
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
        <Badge tone={badgeTone} dot>
          {badgeText}
        </Badge>
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1 text-[var(--text-accent)] hover:text-[var(--text-accent-hover)] font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <span>{actionLabel}</span>
          <Icon name="arrow-left" size={14} className="ltr:rotate-180" />
        </button>
      </div>
    </article>
  );
};
