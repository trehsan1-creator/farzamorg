import React, { useMemo, useState } from 'react';
import { Badge, type BadgeTone } from '@/components/Badge';
import { Button } from '@/components/Button';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Drawer } from '@/components/Drawer';
import { Icon } from '@/components/Icon';
import { JalaliDatePicker } from '@/components/JalaliDatePicker';
import { Modal } from '@/components/Modal';
import { Select } from '@/components/Select';
import { Tabs } from '@/components/Tabs';
import { useApp } from '@/context/AppContext';
import { computeInvoiceTotals } from '@/data/selectors';
import type { Invoice, InvoiceDocumentType, InvoiceKind, InvoiceStatus } from '@/types/erp';
import { formatCurrencyValue, getCurrencyLabel } from '@/utils/currency';
import { toLatinDigits, toPersianDigits } from '@/utils/persian';

export interface InvoicesPageProps {
  invoices: Invoice[];
  loading: boolean;
  createModalOpen: boolean;
  onCloseCreateModal: () => void;
  onOpenCreateModal: () => void;
  onCreateInvoice: (payload: Omit<Invoice, 'id'>) => Promise<void>;
  onBulkUpdateStatus: (ids: string[], status: InvoiceStatus) => Promise<void>;
  onUpdateInvoiceLifecycle: (
    id: string,
    patch: Partial<Pick<Invoice, 'documentType' | 'deliveryStatus' | 'externalSubmissionStatus' | 'moadianSynced' | 'moadianTaxId'>>
  ) => Promise<void>;
}

const INV_STATUS_META: Record<InvoiceStatus, { label: string; tone: BadgeTone }> = {
  paid: { label: 'تسویه‌شده', tone: 'success' },
  partial: { label: 'تسویه جزئی', tone: 'info' },
  pending: { label: 'در انتظار پرداخت', tone: 'warning' },
  overdue: { label: 'سررسیدگذشته', tone: 'danger' },
  draft: { label: 'پیش‌نویس', tone: 'neutral' },
};

const getDocumentType = (invoice: Invoice): InvoiceDocumentType => invoice.documentType ?? 'official';

export const InvoicesPage: React.FC<InvoicesPageProps> = ({
  invoices,
  loading,
  createModalOpen,
  onCloseCreateModal,
  onOpenCreateModal,
  onCreateInvoice,
  onBulkUpdateStatus,
  onUpdateInvoiceLifecycle,
}) => {
  const { currency, dir, branchId, pushToast } = useApp();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // New Invoice Form State
  const [kind, setKind] = useState<InvoiceKind>('sales');
  const [documentType, setDocumentType] = useState<InvoiceDocumentType>('proforma');
  const [counterparty, setCounterparty] = useState('');
  const [taxId, setTaxId] = useState('10104920118');
  const [issueDate, setIssueDate] = useState('1404/09/18');
  const [dueDate, setDueDate] = useState('1404/10/18');
  const [itemDesc, setItemDesc] = useState('');
  const [qty, setQty] = useState('10');
  const [unitPrice, setUnitPrice] = useState('50000000');

  const unitLabel = getCurrencyLabel(currency, dir === 'rtl');

  const scoped = useMemo(
    () => invoices.filter((i) => branchId === 'all' || i.branchId === branchId),
    [invoices, branchId]
  );

  const tabFiltered = useMemo(() => {
    if (activeTab === 'sales') return scoped.filter((i) => i.kind === 'sales');
    if (activeTab === 'purchase') return scoped.filter((i) => i.kind === 'purchase');
    if (activeTab === 'proforma') return scoped.filter((i) => getDocumentType(i) === 'proforma');
    if (activeTab === 'official') return scoped.filter((i) => getDocumentType(i) === 'official');
    if (activeTab === 'overdue') return scoped.filter((i) => i.status === 'overdue');
    return scoped;
  }, [scoped, activeTab]);

  const summary = useMemo(() => {
    let totalGross = 0;
    let totalVat = 0;
    let totalRemaining = 0;
    for (const inv of tabFiltered) {
      const t = computeInvoiceTotals(inv);
      totalGross += t.totalIrr;
      totalVat += t.vatIrr;
      totalRemaining += t.remainingIrr;
    }
    return { totalGross, totalVat, totalRemaining };
  }, [tabFiltered]);

  const columns = useMemo<DataTableColumn<Invoice>[]>(
    () => [
      {
        key: 'invoiceNumber',
        header: 'شماره فاکتور',
        sortable: true,
        sortValue: (r) => r.invoiceNumber,
        exportValue: (r) => r.invoiceNumber,
        render: (r) => (
          <bdi dir="ltr" className="font-mono font-bold text-[var(--text-strong)]">
            {r.invoiceNumber}
          </bdi>
        ),
      },
      {
        key: 'kind',
        header: 'نوع',
        sortable: true,
        sortValue: (r) => (r.kind === 'sales' ? 'فروش' : 'خرید'),
        exportValue: (r) => (r.kind === 'sales' ? 'فروش' : 'خرید'),
        render: (r) => (
          <Badge tone={r.kind === 'sales' ? 'info' : 'accent'}>
            {r.kind === 'sales' ? 'فروش' : 'خرید'}
          </Badge>
        ),
      },
      {
        key: 'documentType',
        header: 'مرحله سند',
        sortable: true,
        sortValue: (r) => getDocumentType(r),
        exportValue: (r) => getDocumentType(r) === 'proforma' ? 'پیش‌فاکتور' : 'فاکتور رسمی',
        render: (r) => (
          <Badge tone={getDocumentType(r) === 'proforma' ? 'accent' : 'info'}>
            {getDocumentType(r) === 'proforma' ? 'پیش‌فاکتور' : 'فاکتور رسمی'}
          </Badge>
        ),
      },
      {
        key: 'counterparty',
        header: 'طرف‌حساب',
        sortable: true,
        sortValue: (r) => r.counterparty,
        exportValue: (r) => r.counterparty,
        render: (r) => <span className="font-semibold">{r.counterparty}</span>,
      },
      {
        key: 'issueDate',
        header: 'تاریخ صدور',
        sortable: true,
        sortValue: (r) => r.issueDateJalali,
        exportValue: (r) => r.issueDateJalali,
        render: (r) => (
          <bdi dir="ltr" className="num-tabular text-[var(--text-muted)]">
            {toPersianDigits(r.issueDateJalali)}
          </bdi>
        ),
      },
      {
        key: 'dueDate',
        header: 'سررسید',
        sortable: true,
        sortValue: (r) => r.dueDateJalali,
        exportValue: (r) => r.dueDateJalali,
        render: (r) => (
          <bdi dir="ltr" className="num-tabular text-[var(--text-muted)]">
            {toPersianDigits(r.dueDateJalali)}
          </bdi>
        ),
      },
      {
        key: 'total',
        header: `جمع کل (${unitLabel})`,
        align: 'end',
        sortable: true,
        sortValue: (r) => computeInvoiceTotals(r).totalIrr,
        exportValue: (r) => computeInvoiceTotals(r).totalIrr,
        render: (r) => (
          <bdi className="font-mono font-bold num-tabular">
            {formatCurrencyValue(computeInvoiceTotals(r).totalIrr, currency)}
          </bdi>
        ),
      },
      {
        key: 'remaining',
        header: `مانده (${unitLabel})`,
        align: 'end',
        sortable: true,
        sortValue: (r) => computeInvoiceTotals(r).remainingIrr,
        exportValue: (r) => computeInvoiceTotals(r).remainingIrr,
        render: (r) => {
          const rem = computeInvoiceTotals(r).remainingIrr;
          return (
            <bdi
              className={`font-mono font-bold num-tabular ${
                rem > 0 && r.status === 'overdue'
                  ? 'text-[var(--state-danger)]'
                  : 'text-[var(--text-strong)]'
              }`}
            >
              {formatCurrencyValue(rem, currency)}
            </bdi>
          );
        },
      },
      {
        key: 'moadian',
        header: 'وضعیت نرم‌افزار واسط',
        align: 'center',
        defaultHidden: false,
        exportValue: (r) => (r.moadianSynced ? r.moadianTaxId : 'ارسال‌نشده'),
        render: (r) => (
          <Badge tone={r.moadianSynced ? 'success' : 'neutral'}>
            {r.moadianSynced ? 'ثبت‌شده در واسط' : 'ارسال‌نشده'}
          </Badge>
        ),
      },
      {
        key: 'status',
        header: 'وضعیت',
        align: 'center',
        sortable: true,
        sortValue: (r) => INV_STATUS_META[r.status].label,
        exportValue: (r) => INV_STATUS_META[r.status].label,
        render: (r) => (
          <Badge tone={INV_STATUS_META[r.status].tone} dot>
            {INV_STATUS_META[r.status].label}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'جزئیات',
        align: 'center',
        render: (r) => (
          <button
            type="button"
            onClick={() => setSelectedInvoice(r)}
            className="inline-flex items-center gap-1 text-[var(--text-accent)] hover:text-[var(--text-accent-hover)] font-bold text-xs cursor-pointer"
          >
            <span>مشاهده</span>
            <Icon name="eye" size={14} />
          </button>
        ),
      },
    ],
    [currency, unitLabel]
  );

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numQty = Math.max(1, Number(toLatinDigits(qty)) || 1);
    const numPrice = Math.max(1000, Number(toLatinDigits(unitPrice)) || 0);
    if (!counterparty.trim() || !itemDesc.trim()) {
      pushToast({
        variant: 'warning',
        title: 'تکمیل فیلدهای الزامی',
        description: 'نام طرف‌حساب و شرح کالا/خدمات الزامی است.',
      });
      return;
    }

    const prefix = kind === 'sales' ? 'SLS' : 'PRC';
    await onCreateInvoice({
      invoiceNumber: `${prefix}-1404-${Math.floor(1100 + Math.random() * 8800)}`,
      kind,
      documentType,
      counterparty: counterparty.trim(),
      counterpartyTaxId: taxId.trim(),
      branchId: branchId === 'all' ? 'teh' : branchId,
      issueDateJalali: issueDate,
      dueDateJalali: dueDate,
      daysOverdue: 0,
      status: 'pending',
      // Creating an internal invoice never proves external submission or payment.
      moadianTaxId: null,
      moadianSynced: false,
      externalSubmissionStatus: 'not_submitted',
      deliveryStatus: documentType === 'proforma' ? 'not_started' : 'delivered',
      paidIrr: 0,
      items: [
        {
          id: `li-${Date.now()}`,
          sku: 'GEN-100',
          description: itemDesc.trim(),
          qty: numQty,
          unit: 'واحد',
          unitPriceIrr: numPrice,
          vatRate: 0.1,
        },
      ],
    });

    setCounterparty('');
    setItemDesc('');
    onCloseCreateModal();
  };

  const selectedTotals = selectedInvoice ? computeInvoiceTotals(selectedInvoice) : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Module Header */}
      <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-xs)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge tone="info" dot>
              ماژول مرجع (Reference Pattern)
            </Badge>
          </div>
          <h1 className="text-xl font-bold text-[var(--text-strong)]">فروش و فاکتورها</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            مدیریت یکپارچه صورت‌حساب‌های فروش و خرید؛ تغییرات این بخش مستقیماً KPIهای داشبورد و برآورد VAT را به‌روزرسانی می‌کند.
          </p>
        </div>
        <Button variant="primary" icon="plus" onClick={onOpenCreateModal}>
          ثبت فاکتور جدید
        </Button>
      </section>

      {/* Live Derived Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-4">
          <span className="text-xs text-[var(--text-muted)] block mb-1">جمع کل صورت‌حساب‌های فیلترشده</span>
          <bdi className="text-lg font-extrabold text-[var(--text-strong)] num-tabular">
            {formatCurrencyValue(summary.totalGross, currency, { includeUnit: true })}
          </bdi>
        </div>
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-4">
          <span className="text-xs text-[var(--text-muted)] block mb-1">مالیات بر ارزش افزوده (بر اساس اقلام)</span>
          <bdi className="text-lg font-extrabold text-[var(--text-accent)] num-tabular">
            {formatCurrencyValue(summary.totalVat, currency, { includeUnit: true })}
          </bdi>
        </div>
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] p-4">
          <span className="text-xs text-[var(--text-muted)] block mb-1">مانده تسویه‌نشده</span>
          <bdi className="text-lg font-extrabold text-[var(--state-warning)] num-tabular">
            {formatCurrencyValue(summary.totalRemaining, currency, { includeUnit: true })}
          </bdi>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs
        ariaLabel="دسته‌بندی فاکتورها"
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'all', label: 'همه فاکتورها', count: toPersianDigits(scoped.length) },
          { id: 'proforma', label: 'پیش‌فاکتورها', count: toPersianDigits(scoped.filter((i) => getDocumentType(i) === 'proforma').length) },
          { id: 'official', label: 'فاکتورهای رسمی', count: toPersianDigits(scoped.filter((i) => getDocumentType(i) === 'official').length) },
          {
            id: 'sales',
            label: 'فروش رسمی',
            count: toPersianDigits(scoped.filter((i) => i.kind === 'sales').length),
          },
          {
            id: 'purchase',
            label: 'خرید مواد و کالا',
            count: toPersianDigits(scoped.filter((i) => i.kind === 'purchase').length),
          },
          {
            id: 'overdue',
            label: 'سررسیدگذشته',
            count: toPersianDigits(scoped.filter((i) => i.status === 'overdue').length),
          },
        ]}
      />

      {/* Invoices DataTable */}
      <DataTable<Invoice>
        title="فهرست صورت‌حساب‌ها"
        caption="لیست فاکتورهای فروش و خرید"
        rows={tabFiltered}
        columns={columns}
        loading={loading}
        exportFilename="farzam-invoices"
        searchText={(r) => `${r.invoiceNumber} ${r.counterparty} ${r.counterpartyTaxId} ${r.moadianTaxId ?? ''}`}
        filterOptions={[
          { value: '', label: 'همه وضعیت‌ها' },
          ...(Object.keys(INV_STATUS_META) as InvoiceStatus[]).map((st) => ({
            value: st,
            label: INV_STATUS_META[st].label,
          })),
        ]}
        filterMatch={(r, val) => r.status === val}
        bulkActions={[
          {
            id: 'mark-paid',
            label: 'تغییر وضعیت به تسویه‌شده',
            variant: 'primary',
            onClick: (rows) => {
              void onBulkUpdateStatus(
                rows.map((r) => r.id),
                'paid'
              );
            },
          },
        ]}
      />

      {/* Invoice Detail Drawer */}
      <Drawer
        open={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={selectedInvoice ? `صورت‌حساب ${selectedInvoice.invoiceNumber}` : ''}
        subtitle={selectedInvoice?.counterparty}
        footer={
          selectedInvoice ? (
            <div className="flex flex-wrap gap-2">
              {getDocumentType(selectedInvoice) === 'proforma' && selectedInvoice.kind === 'sales' && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon="receipt"
                  onClick={async () => {
                    await onUpdateInvoiceLifecycle(selectedInvoice.id, {
                      documentType: 'official',
                      deliveryStatus: 'delivered',
                    });
                    setSelectedInvoice(null);
                  }}
                >
                  تبدیل به فاکتور رسمی داخلی
                </Button>
              )}
              {selectedInvoice.deliveryStatus === 'delivered' && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon="check"
                  onClick={async () => {
                    await onUpdateInvoiceLifecycle(selectedInvoice.id, { deliveryStatus: 'accepted' });
                    setSelectedInvoice(null);
                  }}
                >
                  ثبت تأیید تحویل
                </Button>
              )}
              {selectedInvoice.status !== 'paid' && (
                <Button
                  variant="primary"
                  size="sm"
                  icon="check"
                  onClick={async () => {
                    await onBulkUpdateStatus([selectedInvoice.id], 'paid');
                    setSelectedInvoice(null);
                  }}
                >
                  ثبت تسویه کامل فاکتور
                </Button>
              )}
            </div>
          ) : undefined
        }
      >
        {selectedInvoice && selectedTotals && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={getDocumentType(selectedInvoice) === 'proforma' ? 'accent' : 'info'}>
                {getDocumentType(selectedInvoice) === 'proforma' ? 'پیش‌فاکتور' : 'فاکتور رسمی'}
              </Badge>
              <Badge tone={INV_STATUS_META[selectedInvoice.status].tone} dot>
                {INV_STATUS_META[selectedInvoice.status].label}
              </Badge>
              <Badge tone={selectedInvoice.moadianSynced ? 'success' : 'neutral'}>
                وضعیت واسط: {selectedInvoice.moadianSynced ? 'ثبت‌شده' : 'ارسال‌نشده'}
                {selectedInvoice.moadianTaxId ? ` · ${selectedInvoice.moadianTaxId}` : ''}
              </Badge>
              <Badge tone={selectedInvoice.deliveryStatus === 'accepted' ? 'success' : 'neutral'}>
                تحویل: {selectedInvoice.deliveryStatus === 'accepted' ? 'تأییدشده' : selectedInvoice.deliveryStatus === 'delivered' ? 'تحویل‌شده' : 'شروع‌نشده'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
              <div>
                <span className="text-[var(--text-muted)] block">تاریخ صدور</span>
                <bdi dir="ltr" className="font-bold num-tabular mt-0.5 block">
                  {toPersianDigits(selectedInvoice.issueDateJalali)}
                </bdi>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">تاریخ سررسید</span>
                <bdi dir="ltr" className="font-bold num-tabular mt-0.5 block">
                  {toPersianDigits(selectedInvoice.dueDateJalali)}
                </bdi>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">شناسه ملی طرف‌حساب</span>
                <bdi dir="ltr" className="font-mono font-semibold mt-0.5 block">
                  {selectedInvoice.counterpartyTaxId}
                </bdi>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">روز تأخیر</span>
                <span className="font-bold num-tabular mt-0.5 block">
                  {toPersianDigits(selectedInvoice.daysOverdue)} روز
                </span>
              </div>
            </div>

            {/* Line Items */}
            <div>
              <h3 className="font-bold text-[var(--text-strong)] mb-2">اقلام صورت‌حساب</h3>
              <div className="rounded-xl border border-[var(--border-default)] overflow-hidden">
                {selectedInvoice.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 border-b last:border-b-0 border-[var(--border-subtle)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-[var(--text-strong)]">{item.description}</div>
                      <div className="text-[var(--text-muted)] mt-0.5 num-tabular">
                        کد <bdi dir="ltr">{item.sku}</bdi> • {toPersianDigits(item.qty)} {item.unit} ×{' '}
                        {formatCurrencyValue(item.unitPriceIrr, currency)}
                      </div>
                    </div>
                    <bdi className="font-mono font-bold num-tabular shrink-0">
                      {formatCurrencyValue(item.qty * item.unitPriceIrr, currency, {
                        includeUnit: true,
                      })}
                    </bdi>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-default)] space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">جمع مشمول مالیات</span>
                <bdi className="font-mono font-semibold num-tabular">
                  {formatCurrencyValue(selectedTotals.subtotalIrr, currency, { includeUnit: true })}
                </bdi>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">مالیات بر ارزش افزوده (بر اساس اقلام)</span>
                <bdi className="font-mono font-semibold num-tabular">
                  {formatCurrencyValue(selectedTotals.vatIrr, currency, { includeUnit: true })}
                </bdi>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--border-default)] font-bold text-sm">
                <span>جمع کل فاکتور</span>
                <bdi className="font-mono num-tabular">
                  {formatCurrencyValue(selectedTotals.totalIrr, currency, { includeUnit: true })}
                </bdi>
              </div>
              <div className="flex justify-between text-[var(--state-success)]">
                <span>پرداخت‌شده</span>
                <bdi className="font-mono font-bold num-tabular">
                  {formatCurrencyValue(selectedInvoice.paidIrr, currency, { includeUnit: true })}
                </bdi>
              </div>
              <div className="flex justify-between text-[var(--text-accent)] font-bold">
                <span>مانده قابل وصول / پرداخت</span>
                <bdi className="font-mono num-tabular">
                  {formatCurrencyValue(selectedTotals.remainingIrr, currency, { includeUnit: true })}
                </bdi>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create Invoice Modal */}
      <Modal
        open={createModalOpen}
        onClose={onCloseCreateModal}
        title="ثبت صورت‌حساب جدید"
        description="کلیه مبالغ به صورت عدد صحیح ریالی ذخیره و بلافاصله در داشبورد و محاسبات ارزش افزوده اعمال می‌شوند."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={onCloseCreateModal}>
              انصراف
            </Button>
            <Button variant="primary" size="sm" type="submit" form="create-invoice-form">
              ثبت داخلی؛ ارسال به نرم‌افزار واسط بعداً پیگیری می‌شود
            </Button>
          </>
        }
      >
        <form id="create-invoice-form" onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              id="inv-kind"
              label="نوع فاکتور"
              value={kind}
              onChange={(v) => setKind(v as InvoiceKind)}
              options={[
                { value: 'sales', label: 'فاکتور فروش رسمی' },
                { value: 'purchase', label: 'فاکتور خرید کالا/مواد' },
              ]}
            />
            <Select
              id="inv-document-type"
              label="مرحله سند"
              value={documentType}
              onChange={(v) => setDocumentType(v as InvoiceDocumentType)}
              options={[
                { value: 'proforma', label: 'پیش‌فاکتور / پیشنهاد فروش' },
                { value: 'official', label: 'فاکتور رسمی داخلی' },
              ]}
            />
            <div>
              <label htmlFor="inv-taxid" className="block font-semibold text-[var(--text-muted)] mb-1">
                شناسه ملی طرف‌حساب
              </label>
              <input
                id="inv-taxid"
                dir="ltr"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="h-9 w-full px-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)] font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="inv-party" className="block font-semibold text-[var(--text-muted)] mb-1">
              نام طرف‌حساب (شرکت / شخص)
            </label>
            <input
              id="inv-party"
              required
              value={counterparty}
              onChange={(e) => setCounterparty(e.target.value)}
              placeholder="مثلاً: شرکت صنایع معدنی شرق"
              className="h-9 w-full px-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)]"
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <div>
              <span className="block font-semibold text-[var(--text-muted)] mb-1">تاریخ صدور</span>
              <JalaliDatePicker value={issueDate} onChange={setIssueDate} label="تاریخ صدور" />
            </div>
            <div>
              <span className="block font-semibold text-[var(--text-muted)] mb-1">تاریخ سررسید</span>
              <JalaliDatePicker value={dueDate} onChange={setDueDate} label="تاریخ سررسید" />
            </div>
          </div>

          <div>
            <label htmlFor="inv-desc" className="block font-semibold text-[var(--text-muted)] mb-1">
              شرح کالا یا خدمات
            </label>
            <input
              id="inv-desc"
              required
              value={itemDesc}
              onChange={(e) => setItemDesc(e.target.value)}
              placeholder="مثلاً: ورق فولادی گالوانیزه"
              className="h-9 w-full px-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="inv-qty" className="block font-semibold text-[var(--text-muted)] mb-1">
                تعداد / مقدار
              </label>
              <input
                id="inv-qty"
                dir="ltr"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="h-9 w-full px-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)] font-mono"
              />
            </div>
            <div>
              <label htmlFor="inv-price" className="block font-semibold text-[var(--text-muted)] mb-1">
                فی واحد (ریال صحیح)
              </label>
              <input
                id="inv-price"
                dir="ltr"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="h-9 w-full px-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)] font-mono"
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
