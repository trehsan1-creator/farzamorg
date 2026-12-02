export type ThemeMode = 'light' | 'dark';
export type TextDirection = 'rtl' | 'ltr';
export type CurrencyUnit = 'IRR' | 'IRT';
export type UserRole = 'CFO' | 'ACCOUNTANT' | 'SALES' | 'TREASURY' | 'AI_AGENT';

export type RouteId =
  | 'dashboard'
  | 'ai-agent'
  | 'invoices'
  | 'purchasing'
  | 'customers'
  | 'inventory'
  | 'contracts'
  | 'treasury'
  | 'expenses'
  | 'accounting'
  | 'tax'
  | 'reports'
  | 'settings'
  | 'style-guide';

export type DocumentStatus =
  | 'approved'
  | 'pending_finance'
  | 'posted'
  | 'draft'
  | 'needs_review';

export type InvoiceStatus = 'paid' | 'partial' | 'overdue' | 'pending' | 'draft';
export type InvoiceKind = 'sales' | 'purchase';
export type InvoiceDocumentType = 'proforma' | 'official';
export type DeliveryStatus = 'not_started' | 'delivered' | 'accepted';
export type ExternalSubmissionStatus = 'not_submitted' | 'submitted' | 'accepted' | 'rejected';

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  branchId: string;
  currency: 'IRR' | 'EUR' | 'USD';
  balanceIrr: number; // Integer Rials (BIGINT-safe)
  previousMonthBalanceIrr: number;
  status: 'active' | 'restricted';
}

export interface PettyCashAccount {
  id: string;
  branchId: string;
  custodian: string;
  ceilingIrr: number;
  spentIrr: number;
}

export interface MonthlyLedgerPoint {
  monthIndex: number; // 0 = Farvardin ... 11 = Esfand
  monthNameFa: string;
  monthNameEn: string;
  salesIrr: number;
  purchasesIrr: number;
  expensesIrr: number;
  isForecast: boolean;
}

export interface InvoiceLineItem {
  id: string;
  sku: string;
  description: string;
  qty: number;
  unit: string;
  unitPriceIrr: number;
  vatRate: number; // e.g. 0.10 (10%)
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  kind: InvoiceKind;
  documentType?: InvoiceDocumentType;
  counterparty: string;
  counterpartyTaxId: string;
  branchId: string;
  issueDateJalali: string; // YYYY/MM/DD
  dueDateJalali: string;
  daysOverdue: number; // 0 if not overdue
  status: InvoiceStatus;
  moadianTaxId: string | null;
  moadianSynced: boolean;
  externalSubmissionStatus?: ExternalSubmissionStatus;
  deliveryStatus?: DeliveryStatus;
  paidIrr: number;
  items: InvoiceLineItem[];
  notes?: string;
}

export interface PayableCheque {
  id: string;
  sayyadId: string;
  vendor: string;
  branchId: string;
  amountIrr: number;
  dueDateJalali: string;
  daysUntilDue: number;
  status: 'issued' | 'registered_sayyad' | 'cleared';
}

export interface AuditDocument {
  id: string;
  code: string;
  dateTimeJalali: string;
  txType: string;
  txCategory: 'inflow' | 'outflow' | 'internal' | 'reconciliation';
  counterparty: string;
  branchId: string;
  amountIrr: number | null;
  actor: string;
  status: DocumentStatus;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeJalali: string;
  severity: 'info' | 'warning' | 'danger' | 'success';
  read: boolean;
  targetRoute: RouteId;
}

export interface Branch {
  id: string;
  name: string;
  city: string;
}

export interface ErpDataset {
  meta: {
    organization: string;
    fiscalYear: string;
    fiscalStartJalali: string;
    fiscalEndJalali: string;
    currentMonthIndex: number;
    vatQuarterLabel: string;
    vatDeadlineJalali: string;
    vatDaysRemaining: number;
    vatPrepaidIrr: number;
    lastSyncTime: string;
    serverNode: string;
    backupMinutesAgo: number;
    version: string;
  };
  branches: Branch[];
  bankAccounts: BankAccount[];
  pettyCash: PettyCashAccount[];
  monthlyLedger: MonthlyLedgerPoint[];
  invoices: Invoice[];
  payableCheques: PayableCheque[];
  auditDocuments: AuditDocument[];
  notifications: NotificationItem[];
  /** Read-only connection diagnostics; never contains credentials. */
  backend?: {
    provider: 'supabase';
    configured: boolean;
    reachable: boolean;
    url: string | null;
    checkedAt: string;
    counts: {
      companies: number | null;
      fiscalYears: number | null;
      accounts: number | null;
      parties: number | null;
      vouchers: number | null;
    };
    error?: string;
  };
}

export interface AgingBucket {
  key: '0-30' | '31-60' | '61-90' | '90+';
  label: string;
  amountIrr: number;
  percent: number;
  tone: 'navy' | 'muted' | 'accent' | 'danger';
}

export interface DerivedDashboardMetrics {
  bankBalanceIrr: number;
  bankAccountCount: number;
  bankDeltaPercent: number;
  pettyCashBalanceIrr: number;
  pettyCashCeilingIrr: number;
  pettyCashSpentIrr: number;
  pettyCashUsagePercent: number;
  receivablesTotalIrr: number;
  receivablesOver60Irr: number;
  receivablesOver60Percent: number;
  agingBuckets: AgingBucket[];
  topOverdueCustomer: {
    name: string;
    amountIrr: number;
    maxDaysOverdue: number;
    invoiceId: string;
  } | null;
  payablesTotalIrr: number;
  payablesDue7DaysIrr: number;
  vatInputIrr: number;
  vatOutputIrr: number;
  vatPrepaidIrr: number;
  vatNetPayableIrr: number;
  salesPeriodIrr: number;
  purchasesPeriodIrr: number;
  expensesPeriodIrr: number;
  performancePeriodIrr: number;
}
