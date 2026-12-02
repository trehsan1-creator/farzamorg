import React, { useMemo, useState } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { useApp } from '@/context/AppContext';
import {
  proposalIdempotencyKey,
  type AgentProposal,
  type AgentProposalStatus,
  validateAgentProposal,
} from '@/data/agentContract';
import { formatCurrencyValue } from '@/utils/currency';
import { toPersianDigits } from '@/utils/persian';

type ProposalStatus = AgentProposalStatus;
type SyntheticProposal = AgentProposal;

const INITIAL_PROPOSALS: SyntheticProposal[] = [
  {
    id: 'prop-1001',
    kind: 'sales.invoice',
    title: 'پیشنهاد فاکتور فروش از پیام صوتی',
    source: 'تلگرام · ویس ۰۰۱۲',
    counterparty: 'شرکت حمل‌ونقل شرق‌گستر',
    amountIrr: 18500000000,
    createdAt: 'امروز، ۱۰:۴۲',
    confidence: 96,
    status: 'pending_approval',
    fields: [
      { label: 'مشتری', value: 'شرکت حمل‌ونقل شرق‌گستر' },
      { label: 'کالا', value: 'ردیاب RG110 · ۲۵ دستگاه' },
      { label: 'کد حساب', value: '۱۲۰۳-۰۲ · حساب‌های دریافتنی' },
      { label: 'کد کالا', value: 'SKU-RG110-STD' },
      { label: 'VAT', value: 'نیازمند تأیید نرخ', tone: 'warning' },
    ],
    effects: [
      { label: 'حساب دریافتنی', value: '+۱۸٬۵۰۰٬۰۰۰٬۰۰۰ ریال' },
      { label: 'فروش', value: '+۱۶٬۸۱۸٬۱۸۱٬۸۱۸ ریال' },
      { label: 'موجودی', value: '−۲۵ دستگاه' },
    ],
    version: 1,
    idempotencyKey: proposalIdempotencyKey('telegram:voice:0012', 'sales.invoice'),
  },
  {
    id: 'prop-1002',
    kind: 'expense.create',
    title: 'پیشنهاد ثبت هزینه از تصویر رسید',
    source: 'تلگرام · تصویر رسید',
    counterparty: 'فروشگاه پذیرایی آریا',
    amountIrr: 45000000,
    createdAt: 'امروز، ۰۹:۱۸',
    confidence: 88,
    status: 'needs_information',
    fields: [
      { label: 'پرداخت‌کننده', value: 'نامشخص', tone: 'warning' },
      { label: 'دسته', value: 'پذیرایی و ملزومات' },
      { label: 'شرح', value: 'خرید اقلام پذیرایی شرکت' },
      { label: 'مدرک', value: 'تصویر رسید پیوست شده' },
    ],
    effects: [
      { label: 'هزینه عملیاتی', value: '+۴۵٬۰۰۰٬۰۰۰ ریال' },
      { label: 'منبع پرداخت', value: 'نیازمند انتخاب' },
    ],
    version: 1,
    idempotencyKey: proposalIdempotencyKey('telegram:image:receipt-001', 'expense.create'),
  },
];

const STATUS_META: Record<ProposalStatus, { label: string; tone: 'warning' | 'info' | 'danger' | 'success' }> = {
  pending_approval: { label: 'در انتظار تأیید', tone: 'warning' },
  needs_information: { label: 'نیازمند اطلاعات', tone: 'info' },
  rejected: { label: 'ردشده', tone: 'danger' },
  approved: { label: 'تأییدشده (نمونه)', tone: 'success' },
};

export const AgentCenterPage: React.FC = () => {
  const { pushToast } = useApp();
  const [proposals, setProposals] = useState(INITIAL_PROPOSALS);
  const [selectedId, setSelectedId] = useState(INITIAL_PROPOSALS[0].id);
  const [filter, setFilter] = useState<'all' | ProposalStatus>('all');

  const visible = useMemo(
    () => proposals.filter((proposal) => filter === 'all' || proposal.status === filter),
    [filter, proposals]
  );
  const selected = proposals.find((proposal) => proposal.id === selectedId) ?? visible[0] ?? null;

  const selectedErrors = selected ? validateAgentProposal(selected) : [];

  const updateStatus = (status: ProposalStatus) => {
    if (!selected) return;
    setProposals((current) => current.map((proposal) => (proposal.id === selected.id ? { ...proposal, status } : proposal)));
    pushToast({
      variant: status === 'approved' ? 'success' : 'warning',
      title: status === 'approved' ? 'پیشنهاد تأیید شد (نمونه)' : 'وضعیت پیشنهاد تغییر کرد',
      description: 'این صفحه هنوز به ثبت واقعی متصل نیست؛ نتیجه فقط برای تست فلو ثبت شد.',
    });
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-4 sm:p-6 shadow-[var(--shadow-xs)]">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] text-[var(--text-accent)] flex items-center justify-center shrink-0">
              <Icon name="sparkles" size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-[var(--text-strong)]">مرکز عامل هوشمند</h1>
                <Badge tone="accent" dot>Agent-first</Badge>
                <Badge tone="neutral">نمونهٔ نمایشی</Badge>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1.5 max-w-2xl leading-7">
                پیشنهادهای استخراج‌شده از متن، ویس و تصویر اینجا قبل از هر اثر مالی بررسی می‌شوند. هیچ سندی بدون تأیید انسانی ثبت نمی‌شود.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 min-w-0 lg:min-w-[280px]">
            <div className="rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] p-2.5 text-center">
              <strong className="block text-lg text-[var(--text-strong)] num-tabular">{toPersianDigits(proposals.length)}</strong>
              <span className="text-[11px] text-[var(--text-muted)]">پیشنهاد</span>
            </div>
            <div className="rounded-lg bg-[var(--state-warning-bg)] border border-[var(--state-warning-border)] p-2.5 text-center">
              <strong className="block text-lg text-[var(--state-warning)] num-tabular">{toPersianDigits(proposals.filter((p) => p.status === 'pending_approval').length)}</strong>
              <span className="text-[11px] text-[var(--text-muted)]">در انتظار</span>
            </div>
            <div className="rounded-lg bg-[var(--state-success-bg)] border border-[var(--state-success-border)] p-2.5 text-center">
              <strong className="block text-lg text-[var(--state-success)] num-tabular">{toPersianDigits(proposals.filter((p) => p.confidence >= 90).length)}</strong>
              <span className="text-[11px] text-[var(--text-muted)]">اطمینان بالا</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.4fr)] gap-5">
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-xs)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <div><h2 className="font-bold text-[var(--text-strong)]">صف پیشنهادها</h2><p className="text-[11px] text-[var(--text-muted)] mt-1">بررسی بر اساس ریسک و وضعیت</p></div>
            <select aria-label="فیلتر وضعیت پیشنهادها" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} className="h-9 max-w-[150px] rounded-lg border border-[var(--border-default)] bg-[var(--surface-base)] px-2 text-xs font-semibold text-[var(--text-strong)]">
              <option value="all">همه</option><option value="pending_approval">در انتظار تأیید</option><option value="needs_information">نیازمند اطلاعات</option><option value="approved">تأییدشده</option>
            </select>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {visible.map((proposal) => {
              const status = STATUS_META[proposal.status];
              return <button key={proposal.id} type="button" onClick={() => setSelectedId(proposal.id)} className={`w-full text-start p-4 hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer ${selected?.id === proposal.id ? 'bg-[var(--accent-soft-bg)]' : ''}`}>
                <div className="flex items-start justify-between gap-3"><div><strong className="block text-sm text-[var(--text-strong)]">{proposal.title}</strong><span className="block text-[11px] text-[var(--text-muted)] mt-1">{proposal.source} · {proposal.createdAt}</span></div><Badge tone={status.tone}>{status.label}</Badge></div>
                <div className="flex items-center justify-between gap-2 mt-3 text-xs"><span className="text-[var(--text-muted)] truncate">{proposal.counterparty}</span><bdi dir="ltr" className="font-mono font-bold text-[var(--text-strong)] num-tabular">{formatCurrencyValue(proposal.amountIrr, 'IRR')}</bdi></div>
              </button>;
            })}
          </div>
        </div>

        {selected ? <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-xs)] p-4 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div><span className="text-[11px] text-[var(--text-muted)] font-mono">{selected.id} · {selected.kind}</span><h2 className="text-lg font-bold text-[var(--text-strong)] mt-1">{selected.title}</h2><p className="text-xs text-[var(--text-muted)] mt-1">منبع: {selected.source} · تطبیق: {selected.confidence}٪</p></div>
            <Badge tone={STATUS_META[selected.status].tone} dot>{STATUS_META[selected.status].label}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 py-5">
            <div><h3 className="text-xs font-bold text-[var(--text-strong)] mb-2">فیلدهای استخراج‌شده</h3><div className="rounded-lg border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">{selected.fields.map((field) => <div key={field.label} className="flex items-center justify-between gap-3 p-2.5 text-xs"><span className="text-[var(--text-muted)]">{field.label}</span><span className={`font-semibold text-end ${field.tone === 'warning' ? 'text-[var(--state-warning)]' : 'text-[var(--text-strong)]'}`}>{field.value}</span></div>)}</div></div>
            <div><h3 className="text-xs font-bold text-[var(--text-strong)] mb-2">پیش‌نمایش اثر پیشنهادی</h3><div className="rounded-lg border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">{selected.effects.map((effect) => <div key={effect.label} className="flex items-center justify-between gap-3 p-2.5 text-xs"><span className="text-[var(--text-muted)]">{effect.label}</span><bdi dir="ltr" className="font-mono font-bold text-[var(--text-strong)] num-tabular">{effect.value}</bdi></div>)}</div></div>
          </div>
          <div className="rounded-lg bg-[var(--state-warning-bg)] border border-[var(--state-warning-border)] p-3 text-xs text-[var(--state-warning)] leading-6">توجه: این پیشنهاد synthetic است و هنوز به سرویس ثبت واقعی متصل نیست. قبل از فعال‌سازی باید کدینگ، نرخ VAT، دورهٔ مالی و منبع پرداخت از سرور اعتبارسنجی شوند.</div>
          {selectedErrors.length > 0 && <div className="mt-2 rounded-lg bg-[var(--state-danger-bg)] border border-[var(--state-danger-border)] p-3 text-xs text-[var(--state-danger)] leading-6">اعتبارسنجی پیش‌نمایش: {selectedErrors.join(' ')}</div>}
          <div className="flex flex-wrap justify-end gap-2 mt-5"><Button size="sm" variant="secondary" onClick={() => updateStatus('needs_information')}>درخواست اطلاعات</Button><Button size="sm" variant="danger" onClick={() => updateStatus('rejected')}>رد پیشنهاد</Button><Button size="sm" variant="primary" onClick={() => updateStatus('approved')} disabled={selected.status !== 'pending_approval'}>تأیید پیشنهاد (نمونه)</Button></div>
        </div> : <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--surface-base)] p-8 text-center text-sm text-[var(--text-muted)]">پیشنهادی برای نمایش انتخاب نشده است.</div>}
      </section>
    </div>
  );
};
