import React, { useState } from 'react';
import type { ErpDataset } from '@/types/erp';
import { CommandPalette } from './CommandPalette';
import { Header } from './Header';
import { IconSprite } from './Icon';
import { NotificationsPanel } from './NotificationsPanel';
import { Sidebar } from './Sidebar';
import { ToastContainer } from './Toast';

export interface AppShellProps {
  dataset: ErpDataset | null;
  onMarkAllNotificationsRead: () => void;
  onQuickCreateInvoice: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  dataset,
  onMarkAllNotificationsRead,
  onQuickCreateInvoice,
  children,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('farzam_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('farzam_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const notifications = dataset?.notifications ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-dvh bg-[var(--surface-canvas)] text-[var(--text-strong)]">
      <IconSprite />

      {/* Skip Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:inset-inline-start-3 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[var(--accent-cta-bg)] focus:text-white focus:font-bold focus:shadow-lg focus:z-[var(--z-skip)]"
      >
        پرش به محتوای اصلی
      </a>

      {/* Mobile Scrim */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[var(--surface-overlay)] z-[var(--z-scrim)] lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        version={dataset?.meta.version ?? '4.8.2'}
      />

      <div data-collapsed={collapsed} className="erp-shell-main">
        <Header
          collapsed={collapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
          unreadNotifications={unreadCount}
          onOpenNotifications={() => setNotifOpen(true)}
          onQuickCreate={onQuickCreateInvoice}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="w-full min-w-0 pt-20 px-3 sm:px-6 lg:px-8 pb-12 flex-1 outline-none overflow-x-hidden"
        >
          <div className="max-w-[var(--content-max-width)] min-w-0 mx-auto">{children}</div>
        </main>
      </div>

      <CommandPalette dataset={dataset} onQuickCreateInvoice={onQuickCreateInvoice} />
      <NotificationsPanel
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkAllRead={onMarkAllNotificationsRead}
      />
      <ToastContainer />
    </div>
  );
};
