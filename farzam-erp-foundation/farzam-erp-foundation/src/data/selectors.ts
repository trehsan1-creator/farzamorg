import type {
  AgingBucket,
  DerivedDashboardMetrics,
  ErpDataset,
  Invoice,
  MonthlyLedgerPoint,
} from '@/types/erp';

/**
 * Pure, deterministic financial derivation layer.
 * Every KPI, subtotal, VAT figure, aging bucket, and chart summary is calculated from raw records
 * so no two widgets on the dashboard or across modules can ever contradict each other.
 */

export function computeInvoiceTotals(invoice: Invoice): {
  subtotalIrr: number;
  vatIrr: number;
  totalIrr: number;
  remainingIrr: number;
} {
  let subtotalIrr = 0;
  let vatIrr = 0;
  for (const item of invoice.items) {
    const lineSub = Math.round(item.qty * item.unitPriceIrr);
    const lineVat = Math.round(lineSub * item.vatRate);
    subtotalIrr += lineSub;
    vatIrr += lineVat;
  }
  const totalIrr = subtotalIrr + vatIrr;
  const remainingIrr = Math.max(0, totalIrr - invoice.paidIrr);
  return { subtotalIrr, vatIrr, totalIrr, remainingIrr };
}

export function deriveDashboardMetrics(
  dataset: ErpDataset,
  branchId: string = 'all',
  asOfMonthIndex: number = dataset.meta.currentMonthIndex
): DerivedDashboardMetrics {
  const matchBranch = <T extends { branchId: string }>(item: T) =>
    branchId === 'all' || item.branchId === branchId;

  // 1. Bank Balances
  const banks = dataset.bankAccounts.filter(matchBranch);
  const bankBalanceIrr = banks.reduce((sum, b) => sum + b.balanceIrr, 0);
  const prevBankIrr = banks.reduce((sum, b) => sum + b.previousMonthBalanceIrr, 0);
  const bankDeltaPercent =
    prevBankIrr > 0 ? ((bankBalanceIrr - prevBankIrr) / prevBankIrr) * 100 : 0;

  // 2. Petty Cash
  const pcs = dataset.pettyCash.filter(matchBranch);
  const pettyCashCeilingIrr = pcs.reduce((sum, p) => sum + p.ceilingIrr, 0);
  const pettyCashSpentIrr = pcs.reduce((sum, p) => sum + p.spentIrr, 0);
  const pettyCashBalanceIrr = pcs.reduce(
    (sum, p) => sum + Math.max(0, p.ceilingIrr - p.spentIrr),
    0
  );
  const pettyCashUsagePercent =
    pettyCashCeilingIrr > 0 ? (pettyCashSpentIrr / pettyCashCeilingIrr) * 100 : 0;

  // 3. Invoices -> Receivables, Aging Buckets, Payables, and VAT
  const scopedInvoices = dataset.invoices.filter(matchBranch);
  const salesInvoices = scopedInvoices.filter((i) => i.kind === 'sales');
  const purchaseInvoices = scopedInvoices.filter((i) => i.kind === 'purchase');

  let b0_30 = 0;
  let b31_60 = 0;
  let b61_90 = 0;
  let b90p = 0;
  let topOverdue: DerivedDashboardMetrics['topOverdueCustomer'] = null;

  for (const inv of salesInvoices) {
    const { remainingIrr } = computeInvoiceTotals(inv);
    if (remainingIrr <= 0) continue;

    if (inv.daysOverdue <= 30) b0_30 += remainingIrr;
    else if (inv.daysOverdue <= 60) b31_60 += remainingIrr;
    else if (inv.daysOverdue <= 90) b61_90 += remainingIrr;
    else b90p += remainingIrr;

    if (
      inv.daysOverdue > 0 &&
      (!topOverdue ||
        inv.daysOverdue > topOverdue.maxDaysOverdue ||
        (inv.daysOverdue === topOverdue.maxDaysOverdue && remainingIrr > topOverdue.amountIrr))
    ) {
      topOverdue = {
        name: inv.counterparty,
        amountIrr: remainingIrr,
        maxDaysOverdue: inv.daysOverdue,
        invoiceId: inv.id,
      };
    }
  }

  const receivablesTotalIrr = b0_30 + b31_60 + b61_90 + b90p;
  const receivablesOver60Irr = b61_90 + b90p;
  const receivablesOver60Percent =
    receivablesTotalIrr > 0 ? (receivablesOver60Irr / receivablesTotalIrr) * 100 : 0;

  const pct = (part: number) =>
    receivablesTotalIrr > 0 ? Math.round((part / receivablesTotalIrr) * 100) : 0;

  const agingBuckets: AgingBucket[] = [
    { key: '0-30', label: 'جاری (کمتر از ۳۰ روز)', amountIrr: b0_30, percent: pct(b0_30), tone: 'navy' },
    { key: '31-60', label: '۳۱ تا ۶۰ روز سررسید', amountIrr: b31_60, percent: pct(b31_60), tone: 'muted' },
    { key: '61-90', label: '۶۱ تا ۹۰ روز سررسید', amountIrr: b61_90, percent: pct(b61_90), tone: 'accent' },
    { key: '90+', label: 'بیش از ۹۰ روز (معوق حقوقی)', amountIrr: b90p, percent: pct(b90p), tone: 'danger' },
  ];

  // 4. Accounts Payable & 7-Day Cheques (Single source for Card 4 AND AI Insight #2)
  const invoicePayablesIrr = purchaseInvoices.reduce(
    (sum, inv) => sum + computeInvoiceTotals(inv).remainingIrr,
    0
  );
  const scopedCheques = dataset.payableCheques.filter(
    (c) => matchBranch(c) && c.status !== 'cleared'
  );
  const chequeTotalIrr = scopedCheques.reduce((sum, c) => sum + c.amountIrr, 0);
  const payablesDue7DaysIrr = scopedCheques
    .filter((c) => c.daysUntilDue <= 7)
    .reduce((sum, c) => sum + c.amountIrr, 0);
  const payablesTotalIrr = invoicePayablesIrr + chequeTotalIrr;

  // 5. VAT Estimation (Derived strictly from Moadian-synced invoices!)
  const vatOutputIrr = salesInvoices
    .filter((inv) => inv.moadianSynced)
    .reduce((sum, inv) => sum + computeInvoiceTotals(inv).vatIrr, 0);
  const vatInputIrr = purchaseInvoices
    .filter((inv) => inv.moadianSynced)
    .reduce((sum, inv) => sum + computeInvoiceTotals(inv).vatIrr, 0);
  const vatPrepaidIrr = branchId === 'all' ? dataset.meta.vatPrepaidIrr : 0;
  const vatNetPayableIrr = Math.max(0, vatOutputIrr - vatInputIrr - vatPrepaidIrr);

  const ledgerThroughPeriod = dataset.monthlyLedger.filter(
    (point) => point.monthIndex <= Math.max(0, Math.min(11, asOfMonthIndex))
  );
  const salesPeriodIrr = ledgerThroughPeriod.reduce((sum, point) => sum + point.salesIrr, 0);
  const purchasesPeriodIrr = ledgerThroughPeriod.reduce((sum, point) => sum + point.purchasesIrr, 0);
  const expensesPeriodIrr = ledgerThroughPeriod.reduce((sum, point) => sum + point.expensesIrr, 0);
  const performancePeriodIrr = salesPeriodIrr - purchasesPeriodIrr - expensesPeriodIrr;

  return {
    bankBalanceIrr,
    bankAccountCount: banks.length,
    bankDeltaPercent,
    pettyCashBalanceIrr,
    pettyCashCeilingIrr,
    pettyCashSpentIrr,
    pettyCashUsagePercent,
    receivablesTotalIrr,
    receivablesOver60Irr,
    receivablesOver60Percent,
    agingBuckets,
    topOverdueCustomer: topOverdue,
    payablesTotalIrr,
    payablesDue7DaysIrr,
    vatInputIrr,
    vatOutputIrr,
    vatPrepaidIrr,
    vatNetPayableIrr,
    salesPeriodIrr,
    purchasesPeriodIrr,
    expensesPeriodIrr,
    performancePeriodIrr,
  };
}

/**
 * Dynamically calculates average monthly sales and expense coverage ratio for the selected chart range.
 */
export function deriveChartSummary(points: MonthlyLedgerPoint[]): {
  avgSalesIrr: number;
  expenseCoverageRatio: number;
  includesForecast: boolean;
} {
  if (points.length === 0) {
    return { avgSalesIrr: 0, expenseCoverageRatio: 0, includesForecast: false };
  }
  const actuals = points.filter((p) => !p.isForecast);
  const sample = actuals.length > 0 ? actuals : points;
  const totalSales = sample.reduce((s, p) => s + p.salesIrr, 0);
  const totalExpenses = sample.reduce((s, p) => s + p.expensesIrr, 0);
  return {
    avgSalesIrr: Math.round(totalSales / sample.length),
    expenseCoverageRatio: totalExpenses > 0 ? totalSales / totalExpenses : 0,
    includesForecast: actuals.length === 0,
  };
}
