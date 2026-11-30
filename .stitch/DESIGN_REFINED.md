# FARZAM ERP — Refined Dashboard Design System
**Source reference:** Stitch screen `projects/3533924315719810829/screens/402aef7bf8944301b9f368483dd87801`
**Target:** Persian-native RTL financial management dashboard; synthetic data only.

## Design intent
Calm, high-trust, finance-first workspace. Preserve the source's deep navy rail, orange action signal, warm sand context and Peyda typography while correcting hierarchy, density, alignment, semantic states and responsive behavior.

## Brand tokens
- navy: #102333
- logoNavy: #122333 (only for exact supplied AF mark)
- orange: #FF742E
- sand: #E8DECD
- canvas: #F7F8FA
- surface: #FFFFFF
- subtle: #F1F4F6
- border: #D9E0E6
- text: #17212B
- muted: #647180
- success: #16845B
- warning: #B66A00
- danger: #B42318
- info: #2B67C7

## Typography
Use Peyda 400, 500, 600, 700, 800. Page title 24/32 weight 700; section 18/28 weight 600; body 14/24; dense tables 13/20; labels 12/18. Persian is primary. English terms, document codes and identifiers are secondary metadata in LTR isolates. Money always includes explicit ریال or تومان and tabular numerals.

## Layout
- Native RTL; fixed right rail 272px expanded, 72px collapsed; main content never sits beneath it.
- Desktop 1440 reference with 32px gutter and 12-column grid. Tablet 1024/768 uses collapsed rail and 24px gutter. Mobile 390/360 uses top bar + right drawer.
- Keep page title, period selector and primary action in one clear header row. Use a single dominant action.
- KPI row contains five prioritized metrics only: active bank, petty cash, sales, receivables, payables. Each card includes period basis, status, and drill-down affordance.
- Use a two-column second row: trend chart (8 columns) and attention queue (4 columns). Below it, source-linked recent activity and cash movement.
- No decorative equal-weight card wall; no filler charts.

## Navigation
Right rail groups: نمای کلی، فروش، خرید و تأمین‌کنندگان، مشتریان، انبار، قراردادها، خزانه‌داری، هزینه‌ها، حسابداری، حقوق، مالیات، گزارش‌ها، مرکز عامل هوشمند، تنظیمات. Active item has orange edge + icon + label; collapsed rail has tooltip on hover/focus. Mobile drawer has close button, scrim, trapped focus and persistent bottom actions for نمای کلی، فروش، خزانه‌داری، بیشتر.

## Components and states
Buttons have default/hover/pressed/focus/disabled/loading. Minimum target 44px.
Tables have filter bar, sticky header, contained overflow, aligned numeric columns, explicit currency, visible totals and pagination.
Statuses pair icon + Persian label + timestamp: پیش‌نویس، در انتظار تأیید، ثبت‌شده، ارسال‌نشده، تأییدشده، ردشده، ناموفق، نیازمند اطلاعات.
Charts show title, selected period, comparison basis, legend, axis labels, accessible summary and source-record drill-down. Never imply finalized tax or cash receipt from synthetic figures.
Unavailable and incomplete states are explicit, with a recovery action.

## Dashboard content rules
- Display synthetic example values with a visible «نمونه نمایشی» label.
- Separate invoiced sales from received cash.
- Separate bank-to-petty-cash transfer from expense.
- Show VAT as «برآورد دوره» and configurable rate, never as filed/paid.
- Every KPI and chart has a link/button to filtered source records.
- Insight copy states comparison basis, e.g. «در مقایسه با ماه قبل» and uses provisional label if records are incomplete.
- Recent activity distinguishes quote, invoice, receipt, transfer, expense and journal.

## Responsive rules
Desktop: expanded rail, 5 KPI cards, 8/4 chart and attention split.
Tablet: collapsed rail, 3 KPI cards per row, attention queue below chart.
Mobile: top bar, stacked KPI cards with horizontal snap strip, chart card with concise summary, attention cards, sticky bottom action bar; no horizontal page overflow. Complex data tables scroll inside their own container only.

## Accessibility
WCAG AA contrast, semantic landmarks, skip link, visible orange focus ring, keyboard navigation in RTL order, chart text alternative, reduced motion preference, no color-only state, dialog/drawer focus trap, Escape closes drawer, loading and async status announced.

## Audit corrections applied
1. Reduced competing KPI cards and restored clear reading order.
2. Replaced ambiguous English-first labels with Persian-first copy.
3. Added comparison basis, currency labels and synthetic-data marker to metrics.
4. Split chart and attention queue into a stable 8/4 grid with consistent section headings.
5. Added explicit unavailable, pending and external-submission states.
6. Contained all dense tables and preserved numeric alignment.
7. Added mobile drawer/bottom actions and 44px controls.
8. Removed decorative gradients, unsupported tax/API claims and fake cash implication.
