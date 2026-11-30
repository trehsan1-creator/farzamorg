import React, { useEffect, useRef } from 'react';
import { NAV_SECTIONS } from '@/config/navigation';
import { useApp } from '@/context/AppContext';
import { trapFocus } from '@/utils/a11y';
import { Icon } from './Icon';

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  version: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  version,
}) => {
  const { route, navigate, role, dir } = useApp();
  const asideRef = useRef<HTMLElement>(null);
  // Desktop collapse state must never collapse the mobile drawer contents.
  const isCollapsed = collapsed && !mobileOpen;

  useEffect(() => {
    if (!mobileOpen || !asideRef.current) return;
    document.body.style.overflow = 'hidden';
    const release = trapFocus(asideRef.current, onCloseMobile);
    return () => {
      release();
      document.body.style.overflow = '';
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <aside
      ref={asideRef}
      id="erp-sidebar"
      aria-label="ناوبری اصلی سامانه"
      data-collapsed={isCollapsed}
      data-mobile-open={mobileOpen}
      className="erp-sidebar flex flex-col justify-between select-none overflow-y-auto"
    >
      <div className="flex flex-col">
        {/* Brand Header */}
        <div
          className="h-16 px-4 flex items-center justify-between border-b shrink-0"
          style={{
            backgroundColor: 'var(--sidebar-header-bg)',
            borderColor: 'var(--sidebar-border)',
          }}
        >
          <div className={`flex items-center gap-3 overflow-hidden ${isCollapsed ? 'mx-auto' : ''}`}>
            <img
              src="/brand/farzam-logo.png"
              alt="لوگوی فرزام ERP"
              width={36}
              height={36}
              className="w-9 h-9 rounded-lg shrink-0 border border-white/10 object-contain bg-white"
            />
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white tracking-wider text-[15px] font-mono leading-none">
                    FARZAM ERP
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-orange)]" />
                </div>
                <span className="text-[11px] text-[var(--sidebar-text)] font-medium mt-1 leading-none truncate">
                  سامانه جامع مالی و سازمانی
                </span>
              </div>
            )}
          </div>

          {/* Close on mobile / Collapse on desktop */}
          <button
            type="button"
            onClick={mobileOpen ? onCloseMobile : onToggleCollapse}
            aria-label={mobileOpen ? 'بستن منو' : isCollapsed ? 'باز کردن منو' : 'جمع کردن منو'}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--sidebar-text)] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <Icon
              name={mobileOpen ? 'close' : 'chevron-right'}
              size={18}
              className={
                !mobileOpen
                  ? `transition-transform duration-200 ${
                      (isCollapsed && dir === 'rtl') || (!isCollapsed && dir === 'ltr')
                        ? 'rotate-180'
                        : ''
                    }`
                  : ''
              }
            />
          </button>
        </div>

        {/* Role-Filtered Navigation Sections */}
        <nav className="py-3 flex flex-col gap-1 text-[13px]">
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter((item) => item.roles.includes(role));
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.id} className="mb-1">
                {!isCollapsed && (
                  <div className="px-5 pt-3 pb-1.5">
                    <span className="text-[11px] font-bold text-[var(--sidebar-text)]/70 tracking-wide">
                      {dir === 'rtl' ? section.titleFa : section.titleEn}
                    </span>
                  </div>
                )}
                {visibleItems.map((item) => {
                  const active = route === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#/${item.id}`}
                      aria-current={active ? 'page' : undefined}
                      title={isCollapsed ? item.labelFa : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(item.id);
                        onCloseMobile();
                      }}
                      className={`group relative flex items-center gap-3 py-2.5 transition-colors ${
                          isCollapsed ? 'justify-center px-2' : 'px-5'
                      } ${
                        active
                          ? 'bg-[var(--sidebar-item-active)] text-[var(--sidebar-text-active)] font-semibold'
                          : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-item-hover)] hover:text-white'
                      }`}
                    >
                      {active && (
                        <span
                          className="absolute inset-y-0 inset-inline-start-0 w-1 bg-[var(--brand-orange)]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        name={item.icon}
                        size={19}
                        className={active ? 'text-[var(--brand-orange)]' : ''}
                      />
                      {!isCollapsed && (
                        <>
                          <span className="truncate flex-1">
                            {dir === 'rtl' ? item.labelFa : item.labelEn}
                          </span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono text-[var(--brand-sand)]">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </a>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer Status */}
      <div
        className="p-3 border-t shrink-0"
        style={{
          backgroundColor: 'var(--sidebar-header-bg)',
          borderColor: 'var(--sidebar-border)',
        }}
      >
        <div className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-white/5 border border-white/5 text-[11px] text-[var(--sidebar-text)]">
          <div className="flex items-center gap-2 overflow-hidden">
            <Icon name="shield" size={15} className="text-emerald-400" />
            {!isCollapsed && <span className="truncate">نسخه سازمانی {version} (امن)</span>}
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
        </div>
      </div>
    </aside>
  );
};
