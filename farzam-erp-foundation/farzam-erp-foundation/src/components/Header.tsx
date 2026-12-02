import React from 'react';
import { ROLE_LABELS } from '@/config/navigation';
import { useApp } from '@/context/AppContext';
import type { UserRole } from '@/types/erp';
import { toPersianDigits } from '@/utils/persian';
import { Button } from './Button';
import { Icon } from './Icon';

export interface HeaderProps {
  collapsed: boolean;
  onOpenMobileMenu: () => void;
  unreadNotifications: number;
  onOpenNotifications: () => void;
  onQuickCreate: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  collapsed,
  onOpenMobileMenu,
  unreadNotifications,
  onOpenNotifications,
  onQuickCreate,
}) => {
  const {
    theme,
    toggleTheme,
    dir,
    toggleDir,
    currency,
    toggleCurrency,
    role,
    setRole,
    setCommandOpen,
  } = useApp();

  const roleMeta = ROLE_LABELS[role];

  return (
    <header
      data-collapsed={collapsed}
      className="erp-header px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 select-none"
    >
      {/* Mobile Menu + Brand */}
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="باز کردن منوی ناوبری"
          aria-controls="erp-sidebar"
          className="w-10 h-10 rounded-lg border border-[var(--border-default)] bg-[var(--surface-subtle)] text-[var(--text-strong)] flex items-center justify-center cursor-pointer"
        >
          <Icon name="menu" size={20} />
        </button>
        <span className="inline-flex items-center gap-2 font-bold text-[var(--text-strong)] text-sm tracking-wide">
          <img src="/brand/farzam-logo.png" alt="" width={28} height={28} className="w-7 h-7 rounded-md object-contain" />
          FARZAM
        </span>
      </div>

      {/* Global Command Palette Trigger (Ctrl+K) */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        aria-label="باز کردن جستجوی سریع و پالت دستورات (Ctrl+K)"
        className="hidden md:flex items-center justify-between flex-1 max-w-md h-10 px-3.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)] hover:border-[var(--border-strong)] text-xs text-[var(--text-muted)] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Icon name="search" size={16} />
          <span>جستجو در اسناد، فاکتورها، صفحات و دستورات...</span>
        </span>
        <kbd className="hidden lg:inline-block px-1.5 py-0.5 rounded bg-[var(--surface-base)] border border-[var(--border-default)] font-mono text-[11px] text-[var(--text-muted)]">
          Ctrl+K
        </kbd>
      </button>

      {/* Right/End Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Mobile Search Button */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label="جستجوی سریع"
          className="md:hidden w-10 h-10 rounded-lg border border-[var(--border-default)] bg-[var(--surface-subtle)] text-[var(--text-muted)] flex items-center justify-center cursor-pointer"
        >
          <Icon name="search" size={18} />
        </button>

        {/* Rial / Toman Toggle */}
        <button
          type="button"
          onClick={toggleCurrency}
          aria-label="تغییر واحد نمایش ریال یا تومان"
          title="تغییر واحد نمایش ریال / تومان"
          className="header-currency h-9 px-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-muted)] text-xs font-bold text-[var(--text-strong)] cursor-pointer transition-colors"
        >
          {currency === 'IRR' ? 'ریال' : 'تومان'}
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'فعال‌سازی حالت روشن' : 'فعال‌سازی حالت تاریک'}
          title={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
          className="w-9 h-9 rounded-lg border border-[var(--border-default)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-muted)] text-[var(--text-strong)] flex items-center justify-center cursor-pointer transition-colors"
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
        </button>

        {/* RTL / LTR Direction Toggle */}
        <button
          type="button"
          onClick={toggleDir}
          aria-label="تغییر جهت چیدمان RTL/LTR"
          title="تغییر جهت چیدمان (RTL / LTR)"
          className="hidden sm:inline-flex h-9 px-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-muted)] text-[11px] font-mono font-bold text-[var(--text-muted)] hover:text-[var(--text-strong)] items-center cursor-pointer"
        >
          {dir.toUpperCase()}
        </button>

        {/* Notifications */}
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`اعلان‌های سیستم (${toPersianDigits(unreadNotifications)} خوانده‌نشده)`}
          className="relative w-9 h-9 rounded-lg border border-[var(--border-default)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-muted)] text-[var(--text-strong)] flex items-center justify-center cursor-pointer transition-colors"
        >
          <Icon name="bell" size={18} />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent-cta-bg)] text-white text-[10px] font-bold flex items-center justify-center num-tabular">
              {toPersianDigits(unreadNotifications)}
            </span>
          )}
        </button>

        {/* Quick Create CTA */}
        <Button className="header-quick-create" variant="primary" size="sm" icon="plus" onClick={onQuickCreate}>
          <span className="hidden sm:inline">ثبت جدید</span>
        </Button>

        {/* Role Switcher / Profile */}
        <div className="hidden xl:flex items-center gap-2 ps-2 border-s border-[var(--border-default)]">
          <div className="w-8 h-8 rounded-lg bg-[var(--brand-navy)] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {roleMeta.person.slice(0, 2)}
          </div>
          <label className="sr-only" htmlFor="role-switcher">
            نقش کاربری فعال
          </label>
          <select
            id="role-switcher"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-8 rounded-md bg-transparent text-xs font-bold text-[var(--text-strong)] cursor-pointer pe-1"
            title="تغییر نقش کاربری جهت تست دسترسی منو"
          >
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r].person} — {ROLE_LABELS[r].fa}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
};
