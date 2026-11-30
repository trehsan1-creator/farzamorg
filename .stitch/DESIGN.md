# FARZAM ERP Design System
**Project:** FARZAM ERP — Official Design System Showcase
**Status:** Design-system-only approval gate
**Source of truth:** `assets/brand/LOGO AF.png`, `assets/brand/palette color.png`, `assets/fonts/Peyda-*.woff2`

## 1. Product intent
A premium Persian-native RTL finance workspace for management, finance and operations. The system supports dense financial data without becoming a legacy accounting package. It must make source records, approvals, balances and audit states legible. All examples are synthetic and must never imply live financial data.

## 2. Brand identity
- Use the supplied geometric AF mark exactly as provided. Preserve its transparent background, proportions and clear space. Do not redraw, stretch, recolor, add a wordmark or add effects.
- Logo asset: `assets/brand/LOGO AF.png` (668×926 RGBA). Dominant logo pixel is `#122333`.
- Official palette reference: `assets/brand/palette color.png` (816×235 RGBA). Swatches are exactly `#102333`, `#FF742E`, `#E8DECD`.
- The distinction between palette navy `#102333` and logo navy `#122333` is intentional. Use palette navy for structural surfaces and logo navy only when preserving the supplied mark.

## 3. Visual direction
Calm, precise, high-trust and premium. Light canvas, deep navy structural rail, restrained orange action signal and warm sand context. Density is 7/10 for tables and 5/10 for overview surfaces. Variance is 3/10. Motion is restrained and purposeful. No gradients, glass effects, neon, decorative hero art or oversized marketing patterns.

## 4. Color tokens
### Brand
| Token | Value | Role |
|---|---|---|
| `brand.navy` | `#102333` | Right rail, primary structural surface, selected navigation |
| `brand.logoNavy` | `#122333` | Exact logo pixel color, protected mark usage |
| `brand.orange` | `#FF742E` | Primary action, active indicator, focus ring, selected accent |
| `brand.sand` | `#E8DECD` | Warm contextual surface, token showcase, non-critical highlight |

### Surfaces and text
| Token | Value | Role |
|---|---|---|
| `surface.canvas` | `#F7F8FA` | Application canvas |
| `surface.base` | `#FFFFFF` | Cards, forms, drawers |
| `surface.subtle` | `#F1F4F6` | Read-only fields, table headers |
| `surface.raised` | `#FFFFFF` | Dialog and menu surfaces |
| `text.strong` | `#17212B` | Primary Persian text and totals |
| `text.muted` | `#647180` | Metadata, helper text, secondary labels |
| `border.default` | `#D9E0E6` | 1px structural boundary |
| `border.strong` | `#AEBBC5` | Focus-adjacent and dense table dividers |

### Semantic states
| Token | Value | Required pairing |
|---|---|---|
| `state.success` | `#16845B` | Icon + Persian label + optional detail |
| `state.warning` | `#B66A00` | Icon + Persian label + action |
| `state.danger` | `#B42318` | Icon + Persian label + recovery path |
| `state.info` | `#2B67C7` | Icon + Persian label |

Never use color alone to communicate state. Use text, iconography and shape together. Keep all contrast at WCAG AA or better.

## 5. Typography
The official local family is Peyda. Do not substitute a generic font.

### Stitch renderer rule
Peyda is a supplied local font and is not a native option in Stitch's built-in font picker. Every Stitch HTML screen must therefore embed the licensed local Peyda WOFF2 files with `@font-face`, define `font-family: Peyda` as the first family on `html`, `body`, controls and data tables, and verify that no generated screen falls back to a generic family. The design-system typography tokens below remain the source of truth for weights and sizes. If Stitch's generated HTML omits the embedded font, patch the HTML before accepting the screen and record the verification in the project checkpoint.

| Style | Family | Weight | Size / line-height | Use |
|---|---|---:|---|---|
| Display | Peyda | 800 | 32 / 40 px | Showcase title and rare high-level totals |
| Page title | Peyda | 700 | 24 / 32 px | Screen titles |
| Section title | Peyda | 600 | 18 / 28 px | Card and form sections |
| Body | Peyda | 400 | 14 / 24 px | Main Persian copy |
| Body medium | Peyda | 500 | 14 / 24 px | Labels and emphasis |
| Dense table | Peyda | 400 | 13 / 20 px | Financial rows |
| Micro label | Peyda | 600 | 12 / 18 px | Status, metadata, captions |
| Mobile title | Peyda | 700 | 20 / 28 px | Mobile page titles |

Local files and weights: `Peyda-Regular` 400, `Peyda-Medium` 500, `Peyda-SemiBold` 600, `Peyda-Bold` 700, `Peyda-ExtraBold` 800. Persian copy is RTL. Codes, UUIDs, document numbers, dates and numeric identifiers use `dir="ltr"` isolation. Money values use tabular numerals and always show explicit `ریال` or `تومان`.

## 6. Core layout tokens
- Spacing follows a strict 4/8 rhythm: 4, 8, 12, 16, 24, 32, 40, 48 px.
- Desktop gutter 32 px. Tablet gutter 24 px. Mobile gutter 16 px.
- Content max width 1440 px. Dense tables use a contained horizontal scroll region on mobile.
- Grid columns: 12 desktop, 8 tablet, 4 mobile. Prefer CSS grid and explicit tracks.
- Radius: 10 px containers and fields, 8 px compact controls, 999 px status pills.
- Borders are 1 px. Surfaces are mostly flat. Use a soft shadow only for drawers, menus and dialogs.
- Focus ring: 2 px `brand.orange` with 2 px offset. Minimum target size 44×44 px.

## 7. Right-side navigation system
### Expanded desktop
Fixed right rail, 272 px wide, `brand.navy` background. The exact logo sits in a 48 px header zone. Grouped Persian labels are right aligned with icons leading on the visual left of each item. Active item uses a lighter navy surface, 3 px orange edge indicator and bold label. Groups include نمای کلی, فروش, خرید و تأمین‌کنندگان, مشتریان, انبار, قراردادها, خزانه‌داری, هزینه‌ها, حسابداری, حقوق, مالیات, گزارش‌ها, مرکز ورود/خروج, مرکز عامل هوشمند and تنظیمات.

### Collapsed desktop/tablet
Rail is 72 px wide. Keep icons centered, hide labels, preserve active orange edge. Every icon has a tooltip on hover and focus with the full Persian label. Collapse/expand control is keyboard accessible. Preference persists per user. Transition uses 180 ms ease-out on width and opacity; never shift the main content unexpectedly.

### Mobile drawer
Use a compact top bar with logo mark, page title and menu button. Open a right-side drawer with 88% max viewport width, scrim, grouped labels and a close button. Primary destinations remain reachable from a compact bottom bar: نمای کلی, فروش, خزانه‌داری, بیشتر. Drawer focus is trapped while open, closes on Escape and returns focus to the trigger. Preserve scroll position and draft state.

## 8. Component library
### Buttons
Primary filled orange, secondary outlined navy, tertiary text, danger outlined red. Include default, hover, pressed, focus, disabled and loading states. Loading preserves label width and uses a small skeleton shimmer, never a blocking spinner.

### Inputs and forms
Top-aligned labels, visible required marker, helper text below, inline error below the control. Use Persian-native dates and explicit currency. Inline new customer/supplier/product creation opens a right drawer on desktop and a full-screen sheet on mobile without losing draft data.

### Tables
Sticky header and sticky total/footer row, numeric columns aligned consistently with tabular numerals, filters above the table, pagination below, row actions in a trailing column, keyboard row focus, empty and error states. On mobile convert to stacked record cards when relationships are simple. For accounting tables, keep horizontal scroll inside the table container only.

### Cards and KPI blocks
Use bordered surfaces for operational metrics, never decorative equal-weight card walls. Show metric name, value, comparison basis and drill-down affordance. If data is missing, use explicit unavailable state rather than fabricated numbers.

### Status patterns
Status badge combines icon, label and optional timestamp. Required examples include پیش‌نویس, در انتظار تأیید, ثبت‌شده, ارسال‌نشده, تأییدشده, ردشده, ناموفق, نیازمند اطلاعات and بسته‌شده.

### Drawers and dialogs
Drawers enter from the right. Dialogs reserve a clear title, context, primary action, cancel action and recovery guidance. Destructive actions require a confirmation phrase or second step. Dialog focus is trapped and returns to the invoking control.

### Charts
Use one orange series for emphasis, navy for comparison, sand for contextual bands and neutral gridlines. Every chart has title, period basis, legend, axis labels, accessible summary and a source-record drill-down. Never show a false precision or an unlabeled comparison period.

### Financial records
Quote, official invoice, receipt, progress statement, purchase, expense, transfer, cheque, journal, payroll and VAT period are distinct record types. Display proposed versus committed effects clearly. Agent actions show evidence, matched entity, short Persian rationale, rule version, warnings, approval state and actual committed result.

## 9. Responsive behavior
- 1440 px desktop: expanded right rail, two-column workspace, dense tables, sticky totals.
- 1024/768 px tablet: collapsed rail by default, two-column forms where readable, preserve core totals.
- 390/360 px mobile: drawer navigation, stacked forms, scrollable KPI strip, cards for simple rows, contained table scroll for complex accounting data, sticky bottom action bar.
- Reduce spacing proportionally while maintaining 44 px targets. Do not hide critical actions behind hover on touch devices.

## 10. Showcase screen specification
The Stitch showcase is a design-system artifact, not an ERP page. It contains:
1. Official AF logo with clear-space annotation.
2. Brand swatches for all four source colors with hex values and source distinction.
3. Peyda type specimens for all five supplied weights and the full hierarchy.
4. Spacing, radius, border, elevation and focus tokens.
5. Buttons, inputs, badges, table row, KPI block, chart grammar, dialog and drawer examples in default/hover/focus/disabled/error states.
6. Three navigation artboards side by side: expanded desktop, collapsed desktop with tooltip, mobile open drawer.
7. Persian RTL mixed-script samples with Jalali date, document code and explicit currency.
8. Responsive annotations for 1440, 1024 and 390 widths.

## 11. Accessibility and interaction
Keyboard order follows RTL reading order and visible focus. Use semantic landmarks, labels, live regions for async status, reduced-motion preference and text alternatives for charts. Never rely on hover only. Disabled controls explain why when the reason is material. Preserve draft data on validation failure, drawer close and responsive transition.

## 12. UI/UX review gate
- Persian is the primary reading layer. English terms are secondary metadata and must not compete with Persian headings.
- Section headings occupy a full-width row with at least 1.7 line-height, 16px internal spacing and 24px separation from the previous section.
- Every dense region must use `min-width: 0`, controlled wrapping and contained overflow. No title, table header or status badge may clip or overlap.
- Desktop specimens use a 12-column alignment grid. Mobile specimens preserve 44px touch targets, visible close actions and a clear primary action area.
- Tables use fixed numeric alignment, explicit currency labels, stable column widths and a visible total row. KPI examples show comparison basis and unavailable states.
- Color swatches, typography specimens and component states use compact Persian-first labels with technical metadata in a quieter visual tier.
- A review pass must inspect the rendered screenshot and the downloaded HTML. A successful MCP response alone is not evidence that the new screen file is active.

## 13. Anti-patterns
Never invent brand colors, fonts, logo variants, financial balances or legal submission claims. Never use generic fonts, gradients, glass effects, neon, emoji, fake metrics, decorative dashboard filler or color-only statuses. Never treat invoice creation as cash receipt, bank-to-petty-cash transfer as expense, or an unapproved progress claim as a receivable.
