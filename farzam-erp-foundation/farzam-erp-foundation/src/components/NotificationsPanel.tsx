import React from 'react';
import { useApp } from '@/context/AppContext';
import type { NotificationItem } from '@/types/erp';
import { Badge } from './Badge';
import { Button } from './Button';
import { Drawer } from './Drawer';
import { EmptyState } from './EmptyState';

export interface NotificationsPanelProps {
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({
  open,
  onClose,
  notifications,
  onMarkAllRead,
}) => {
  const { navigate } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="مرکز اعلان‌های سازمانی"
      subtitle={unreadCount > 0 ? `${unreadCount} اعلان خوانده‌نشده` : 'همه اعلان‌ها بررسی شده‌اند'}
      footer={
        <Button size="sm" variant="secondary" onClick={onMarkAllRead} disabled={unreadCount === 0}>
          علامت‌گذاری همه به عنوان خوانده‌شده
        </Button>
      }
    >
      {notifications.length === 0 ? (
        <EmptyState icon="bell" title="اعلانی وجود ندارد" description="رویدادهای مالی جدید در این بخش نمایش داده می‌شوند." />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                navigate(item.targetRoute);
                onClose();
              }}
              className={`w-full text-start p-4 rounded-xl border transition-colors cursor-pointer ${
                item.read
                  ? 'border-[var(--border-subtle)] bg-[var(--surface-base)]'
                  : 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)]/40'
              } hover:bg-[var(--surface-subtle)]`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold text-[var(--text-strong)]">{item.title}</span>
                <Badge tone={item.severity}>{item.read ? 'خوانده‌شده' : 'جدید'}</Badge>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.body}</p>
              <span className="block text-[11px] text-[var(--text-muted)] mt-2 num-tabular">
                <bdi dir="ltr">{item.timeJalali}</bdi>
              </span>
            </button>
          ))}
        </div>
      )}
    </Drawer>
  );
};
