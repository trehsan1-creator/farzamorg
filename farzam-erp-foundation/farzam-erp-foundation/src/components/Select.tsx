import React from 'react';
import { Icon } from './Icon';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  id,
  label,
  ariaLabel,
  value,
  options,
  onChange,
  className = '',
}) => (
  <div className={`inline-flex flex-col gap-1 ${className}`}>
    {label && (
      <label htmlFor={id} className="text-xs font-semibold text-[var(--text-muted)]">
        {label}
      </label>
    )}
    <div className="relative inline-flex items-center">
      <select
        id={id}
        aria-label={ariaLabel ?? label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none h-9 w-full rounded-lg border border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-strong)] text-xs font-semibold ps-3 pe-8 cursor-pointer hover:bg-[var(--surface-subtle)] transition-colors"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute inset-y-0 end-2.5 flex items-center text-[var(--text-muted)]">
        <Icon name="chevron-down" size={14} />
      </span>
    </div>
  </div>
);
