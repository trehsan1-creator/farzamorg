import React from 'react';

export interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = 'h-4 w-full' }) => (
  <div
    aria-hidden="true"
    className={`skeleton-shimmer rounded-md ${className}`}
  />
);

export const KpiCardSkeleton: React.FC = () => (
  <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 space-y-4">
    <div className="flex items-center justify-between">
      <Skeleton className="h-3.5 w-36" />
      <Skeleton className="h-8 w-8 rounded-lg" />
    </div>
    <Skeleton className="h-7 w-44" />
    <Skeleton className="h-3.5 w-28" />
    <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-between">
      <Skeleton className="h-5 w-24 rounded-full" />
      <Skeleton className="h-4 w-16" />
    </div>
  </div>
);
