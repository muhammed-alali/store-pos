---
name: Neighborhood Market System
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#3d4a42'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#6d7a72'
  outline-variant: '#bccac0'
  surface-tint: '#006c4a'
  primary: '#006948'
  on-primary: '#ffffff'
  primary-container: '#00855d'
  on-primary-container: '#f5fff7'
  inverse-primary: '#68dba9'
  secondary: '#006398'
  on-secondary: '#ffffff'
  secondary-container: '#5bb8fe'
  on-secondary-container: '#00476e'
  tertiary: '#825100'
  on-tertiary: '#ffffff'
  tertiary-container: '#a36700'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#85f8c4'
  primary-fixed-dim: '#68dba9'
  on-primary-fixed: '#002114'
  on-primary-fixed-variant: '#005137'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#93ccff'
  on-secondary-fixed: '#001d31'
  on-secondary-fixed-variant: '#004b73'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display:
    fontFamily: IBM Plex Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 48px
  display-mobile:
    fontFamily: IBM Plex Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 38px
  headline-lg:
    fontFamily: IBM Plex Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 34px
  headline-lg-mobile:
    fontFamily: IBM Plex Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-md:
    fontFamily: IBM Plex Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: IBM Plex Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  label-md:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  numeric-currency:
    fontFamily: IBM Plex Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system is crafted specifically for independent neighborhood grocers (بقالة الحي). The users are practical, fast-paced store owners who need effortless speed, crystal clarity, and zero cognitive friction while operating a counter register, checking supplier deliveries, or auditing stock levels.

The aesthetic marries **Radical Minimalism** with **Warm Everyday Tactility**:
- **Clarity over Complexity:** High contrast text, legible hierarchy, and minimal visual noise eliminate errors during peak transaction rushes.
- **RTL-Native Architecture:** Conceived from the ground up for right-to-left layout and Arabic reading flow, respecting natural optical weight and terminal curves.
- **Approachable Trust:** Soft natural sage tones reflect freshness, wholesome staples, and honest community trade, steering clear of cold corporate fintech aesthetics.

## Colors

The palette grounds the interface in fresh market greens and calming, warm stone neutrals:

- **Primary (`#059669` - Fresh Sage Emerald):** Applied to primary checkout actions, completed transactions, and positive inventory states. Reflects fresh greens and reliability.
- **Secondary (`#0284C7` - Cool Transit Slate/Cyan):** Used selectively for supplier orders, delivery status badges, and secondary contextual utilities.
- **Tertiary (`#F59E0B` - Amber Honey):** Reserved for low-stock thresholds, pending credit balances (سجل الديون), and warnings.
- **Neutral (`#64748B` - Warm Slate):** Forms secondary labels, quiet borders, and non-distracting UI chrome.
- **Backgrounds:** Canvas renders in `#F8FAFC`, paired with crisp `#FFFFFF` surfaces to keep items visibly organized in bright, fluorescent store lighting.
- **Critical Danger:** Accent red (`#DC2626`) is isolated purely for product removals, out-of-stock notices, and negative balances.

## Typography

The typography uses the Arabic master styling of **IBM Plex Sans**, chosen for its tall x-height, open counter shapes, and zero-fatigue readability under rapid scanning.

- **Numerics & Currency:** Prices and inventory counts use bold tabular styling so currency marks and quantities align cleanly in receipts and stock tables.
- **Arabic Text Rhythm:** Line-heights are set wider than standard Latin baselines (`1.4` to `1.55`) to prevent diacritics and ligatures from crowding each other.
- **RTL Alignment Rules:** All text blocks, item names, and descriptions align strictly to the right. Price values and metrics sit at the left edge of cards and lists for natural ocular pairing.

## Layout & Spacing

The layout employs an intentional, fluid responsive grid that flexes between counter tablet setups and hand-held smartphones used while restocking aisles.

- **Form Factors:**
  - **Mobile (Single Handheld):** 4-column layout with `margin-mobile: 1rem` and `gutter-mobile: 0.75rem`. Focuses on quick barcode lookup and single-column shelf scanning.
  - **Tablet (Point of Sale Counter):** Split layout (8-column catalog/product grid + 4-column persistent register cart) with standard `1rem` gutters.
  - **Desktop (Backoffice & Inventory):** 12-column layout with capped container widths (`1280px`), maximizing whitespace rather than stretching tables needlessly.
- **Touch-First Tap Targets:** Component internal heights are generous (minimum `48px`, ideal `56px` for primary actions) to support fast fingertips, wet hands, or gloved inventory checks.

## Elevation & Depth

Depth is kept remarkably quiet to avoid visual clutter and eye strain across 12-hour shifts.

- **Base Surfaces:** Flat background (`#F8FAFC`) with elevated cards (`#FFFFFF`) framed by a soft, hairline stroke (`#E2E8F0`, 1px solid).
- **Resting Elevation:** Cards feature an ambient shadow: `0 1px 3px 0 rgba(15, 23, 42, 0.05)`.
- **Active / Flyout Elevation (Cart & Drawers):** Quick-order drawers and popovers float slightly higher with `0 8px 24px -4px rgba(15, 23, 42, 0.08)`.
- **No Heavy Black Drop Shadows:** All shadows carry slate-tinted ambient diffusions to preserve an airy, approachable demeanor.

## Shapes

The design system embraces balanced, friendly contours (`roundedness: 2` — `8px / 0.5rem` base corner radius):

- **Cards & Data Modules:** `rounded-lg` (16px / 1rem) creates softened corners that feel modern, safe, and hospitable.
- **Buttons, Steppers, & Search Fields:** `rounded-md` (8px / 0.5rem) keeps interaction zones distinct and tactile.
- **Pills & Status Tags:** Fully rounded pill shapes (`9999px`) are reserved exclusively for stock chips, category pills, and payment statuses.

## Components

### Buttons
- **Primary (الدفع / إتمام الطلب):** Deep emerald background (`#059669`), white bold text, minimum height `52px`. Gentle active press feedback (`transform: scale(0.98)`).
- **Secondary (إلغاء / تعليق الفاتورة):** Soft slate tint (`#F1F5F9`), slate text (`#334155`), borderless.
- **Destructive (حذف صنف):** Crisp white fill with soft crimson border (`#FECACA`) and crimson label (`#DC2626`).

### Metric Cards (بطاقات المؤشرات)
- Container: Clean white background with `#E2E8F0` border and 16px padding.
- Visual Anchor: Icon placed in a soft sage or amber badge (top right), value rendered in `numeric-currency` (top left or baseline right), accompanied by a friendly Arabic caption below.

### POS Cart Layout (شريط سلة البيع)
- Pinned to the left side on tablet landscape (right side remains catalog selection).
- Line items feature single-tap quantity counter pills (`+` and `-`) with min `40px` touch areas.
- Clear gross total, VAT summary, and oversized green checkout trigger at the bottom.

### Inputs & Barcode Scanner Fields
- Height of `48px` to `52px`, placeholder aligned right with generous padding (`16px`).
- Border state shifts from neutral `#CBD5E1` to active focus `#059669` with a subtle `2px` ring halo.
- Trailing actions (barcode icon or clear text) sit on the far left.

### Category Chips & Filters
- Horizontal scrollable row, unselected items feature `#FFFFFF` fill with `#E2E8F0` borders.
- Selected chip transitions to solid `#059669` fill with white text.

### Debt Ledger & Inventory Lists (دفتر الحساب والمخزون)
- Clutter-free layout: No alternating zebra striping; uses pure white rows separated by delicate `1px` borders (`#F1F5F9`).
- Statuses highlighted through subdued badge tags (e.g., "مسدد", "متبقي", "منخفض").