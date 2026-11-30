import React, { useState } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Drawer } from '@/components/Drawer';
import { EmptyState } from '@/components/EmptyState';
import { JalaliDatePicker } from '@/components/JalaliDatePicker';
import { KpiCard } from '@/components/KpiCard';
import { Modal } from '@/components/Modal';
import { Select } from '@/components/Select';
import { Tabs } from '@/components/Tabs';
import { useApp } from '@/context/AppContext';

const TOKEN_SWATCHES = [
  { name: '--brand-navy', label: 'Brand Navy', value: '#102333' },
  { name: '--brand-orange', label: 'Brand Orange', value: '#FF742E' },
  { name: '--accent-cta-bg', label: 'AA CTA Orange', value: 'var(--accent-cta-bg)' },
  { name: '--brand-sand', label: 'Brand Sand', value: '#E8DECD' },
  { name: '--state-success', label: 'Success', value: 'var(--state-success)' },
  { name: '--state-warning', label: 'Warning', value: 'var(--state-warning)' },
  { name: '--state-info', label: 'Info', value: 'var(--state-info)' },
  { name: '--state-danger', label: 'Danger', value: 'var(--state-danger)' },
];

export const StyleGuidePage: React.FC = () => {
  const { pushToast, toggleTheme, toggleDir, toggleCurrency, theme, dir, currency } = useApp();
  const [demoModal, setDemoModal] = useState(false);
  const [demoDrawer, setDemoDrawer] = useState(false);
  const [demoSkeleton, setDemoSkeleton] = useState(false);
  const [demoTab, setDemoTab] = useState('tokens');
  const [demoSelect, setDemoSelect] = useState('opt1');
  const [demoDate, setDemoDate] = useState('1404/09/18');

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-xs)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Badge tone="accent" dot>
            Living Style Guide & Design System
          </Badge>
          <h1 className="text-xl font-bold text-[var(--text-strong)] mt-2">
            کتابخانه کامپوننت‌ها و توکن‌های طراحی FARZAM ERP
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            تمامی ماژول‌های آینده باید صرفاً از همین کامپوننت‌ها و CSS Variables استفاده کنند تا یکپارچگی RTL/LTR، Dark Mode و WCAG 2.2 AA حفظ شود.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={toggleTheme}>
            تم فعلی: {theme === 'dark' ? 'تاریک' : 'روشن'}
          </Button>
          <Button size="sm" variant="secondary" onClick={toggleDir}>
            جهت: {dir.toUpperCase()}
          </Button>
          <Button size="sm" variant="secondary" onClick={toggleCurrency}>
            واحد: {currency}
          </Button>
        </div>
      </section>

      {/* Design Tokens */}
      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-6 space-y-4">
        <h2 className="text-base font-bold text-[var(--text-strong)]">۱. توکن‌های رنگ و کنتراست (WCAG 2.2 AA)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TOKEN_SWATCHES.map((sw) => (
            <div
              key={sw.name}
              className="rounded-xl border border-[var(--border-default)] overflow-hidden bg-[var(--surface-subtle)]"
            >
              <div className="h-14 w-full" style={{ backgroundColor: sw.value }} />
              <div className="p-2.5 text-xs">
                <div className="font-bold text-[var(--text-strong)]">{sw.label}</div>
                <code className="text-[11px] font-mono text-[var(--text-muted)]" dir="ltr">
                  {sw.name}
                </code>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Buttons & Badges */}
      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-6 space-y-5">
        <h2 className="text-base font-bold text-[var(--text-strong)]">۲. دکمه‌ها، نشان‌ها و کنترل‌های فرم</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" icon="plus">دکمه اصلی (Primary)</Button>
          <Button variant="secondary" icon="download">دکمه ثانویه (Secondary)</Button>
          <Button variant="ghost" icon="settings">دکمه ساده (Ghost)</Button>
          <Button variant="danger" icon="alert">اقدام حساس (Danger)</Button>
          <Button variant="primary" loading>در حال ذخیره...</Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success" dot>تأییدشده</Badge>
          <Badge tone="warning" dot>در انتظار امضا</Badge>
          <Badge tone="danger" dot>سررسیدگذشته</Badge>
          <Badge tone="info" dot>ثبت‌شده در دفتر</Badge>
          <Badge tone="accent" dot>هشدار عملیاتی</Badge>
          <Badge tone="neutral">پیش‌نویس</Badge>
        </div>

        <div className="flex flex-wrap items-end gap-4 pt-2">
          <Tabs
            ariaLabel="تب نمایشی"
            activeId={demoTab}
            onChange={setDemoTab}
            items={[
              { id: 'tokens', label: 'توکن‌ها' },
              { id: 'forms', label: 'فرم‌ها', count: '۴' },
              { id: 'overlays', label: 'پنجره‌ها' },
            ]}
          />
          <Select
            ariaLabel="انتخاب نمونه"
            value={demoSelect}
            onChange={setDemoSelect}
            options={[
              { value: 'opt1', label: 'سال مالی ۱۴۰۴' },
              { value: 'opt2', label: 'سال مالی ۱۴۰۳ (بسته‌شده)' },
            ]}
          />
          <JalaliDatePicker value={demoDate} onChange={setDemoDate} label="تاریخ نمونه" />
        </div>
      </section>

      {/* Overlays & Toasts */}
      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-6 space-y-4">
        <h2 className="text-base font-bold text-[var(--text-strong)]">۳. پنجره‌های تعاملی (Modal, Drawer, Toast)</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setDemoModal(true)}>باز کردن Modal (با Focus Trap)</Button>
          <Button variant="secondary" onClick={() => setDemoDrawer(true)}>باز کردن Drawer کشویی</Button>
          <Button
            variant="secondary"
            onClick={() =>
              pushToast({
                variant: 'success',
                title: 'اعلان زنده ARIA',
                description: 'این پیام بدون برهم‌زدن فوکوس صفحه‌کلید توسط صفحه‌خوان اعلام می‌شود.',
              })
            }
          >
            نمایش Toast
          </Button>
          <Button variant="secondary" onClick={() => setDemoSkeleton((s) => !s)}>
            {demoSkeleton ? 'نمایش حالت عادی KPI' : 'نمایش حالت Skeleton'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <KpiCard
            loading={demoSkeleton}
            title="نمونه کارت KPI (با اسکلتون بدون CLS)"
            value="۴۸٬۹۲۰٬۰۰۰٬۰۰۰"
            unit="ریال"
            icon="bank"
            metaIcon="trending-up"
            metaTone="success"
            metaText="+۸٫۴٪ نسبت به دوره قبل"
            progressPercent={78}
            badgeTone="success"
            badgeText="پایدار"
            actionLabel="مشاهده جزئیات"
            onAction={() => setDemoDrawer(true)}
          />
          <EmptyState
            tone="error"
            title="نمونه وضعیت خطا (Error State)"
            description="در صورت قطع ارتباط با API، این کامپوننت با دکمه تلاش مجدد نمایش داده می‌شود."
            actionLabel="تلاش مجدد"
            onAction={() =>
              pushToast({ variant: 'info', title: 'درخواست مجدد ارسال شد' })
            }
          />
        </div>
      </section>

      <Modal
        open={demoModal}
        onClose={() => setDemoModal(false)}
        title="نمونه پنجره Modal استاندارد"
        description="کلید Tab داخل پنجره قفل (Focus Trap) می‌شود و کلید Escape آن را می‌بندد."
        footer={<Button variant="primary" size="sm" onClick={() => setDemoModal(false)}>متوجه شدم</Button>}
      >
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          این پنجره از نقش ARIA <code className="font-mono">role="dialog"</code> و{' '}
          <code className="font-mono">aria-modal="true"</code> بهره می‌برد و پس از بسته شدن، فوکوس را به دکمه بازکننده برمی‌گرداند.
        </p>
      </Modal>

      <Drawer
        open={demoDrawer}
        onClose={() => setDemoDrawer(false)}
        title="نمونه Drawer منطقی (Logical Inline-End)"
        subtitle="در RTL از چپ و در LTR از راست باز می‌شود"
      >
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          پشتیبانی کامل از <code className="font-mono">safe-area-inset-bottom</code> برای دستگاه‌های موبایل.
        </p>
      </Drawer>
    </div>
  );
};
