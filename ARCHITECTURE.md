# ARCHITECTURE.md — هندسة النظام

> الإصدار: 1.0 — Phase 0 Analysis

---

## الهندسة العامة

```
┌─────────────────────────────────────────────────────┐
│                  Next.js 15 App                      │
│                  (Full-Stack)                         │
├───────────────────────┬─────────────────────────────┤
│   Client Side         │   Server Side                │
│   ─────────────────   │   ─────────────────────────  │
│   React Components    │   API Routes (Route Handlers)│
│   Zustand (UI State)  │   Server Actions             │
│   TanStack Query      │   Prisma ORM                 │
│   Ant Design (UI)     │   NextAuth.js (Auth)         │
│   SASS Modules        │   Zod (Validation)           │
└───────────────────────┴─────────────────────────────┘
                        │
                  ┌─────▼──────┐
                  │   SQLite   │
                  │  (Prisma)  │
                  └────────────┘
```

---

## طبقات التطبيق

### 1. طبقة العرض (Presentation Layer)
- **React Server Components** — للصفحات الثابتة وجلب البيانات.
- **React Client Components** — للتفاعلية (POS، Forms، Modals).
- **Ant Design** — مكتبة UI مع تخصيصات تتوافق مع `DESIGN.md`.
- **SASS Modules** — تصاميم مخصصة وـdesign tokens.

### 2. طبقة المنطق (Business Logic Layer)
- **Custom Hooks** — تحتوي state management ومنطق UI.
- **Services** — وظائف خالصة للمنطق التجاري (pricing engine, stock calculations).
- **Server Actions** — لعمليات mutations البسيطة.
- **API Routes** — للعمليات المعقدة والمتعددة الجداول (transactions).

### 3. طبقة البيانات (Data Layer)
- **Prisma Client** — ORM للتعامل مع SQLite.
- **Database Transactions** — كل عملية تمس جداول متعددة.
- **Zod Schemas** — validation على الـ server قبل DB.

---

## تدفق البيانات النموذجي

### مثال: إتمام بيعة (POS Checkout)

```
UI (CheckoutButton)
    │ dispatch
    ▼
useCheckout (hook)
    │ call
    ▼
POST /api/sales (API Route)
    │ validate
    ▼
Zod Schema Validation
    │ pass
    ▼
salesService.createSale()
    │ execute
    ▼
Prisma Transaction {
  1. create Sale record
  2. create SaleItems
  3. create SalePayments
  4. update StockLocations (decrease)
  5. create StockMovements
  6. update Customer.totalDebt (if credit)
  7. create AuditLog entry
}
    │ success
    ▼
Return Sale with invoice number
    │
    ▼
UI (Show receipt modal)
```

---

## تدفق التسعير (Pricing Engine)

```
pricingService.calculatePrice(productId, qty, customerId, unitId)
    │
    ├─ if customer.type === CONTRACTED && customer.customPrice
    │   → return customer.customPrice
    │
    ├─ if customer.type === WHOLESALE && product.wholesalePrice
    │   → return product.wholesalePrice
    │
    ├─ if PricingRule exists for qty >= rule.minQty
    │   → return rule.price (quantity-based)
    │
    └─ return product.retailPrice (default)
```

---

## بنية الملفات التفصيلية

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx              # AppShell (Sidebar + Header)
│   │   ├── page.tsx                # Dashboard
│   │   ├── pos/
│   │   │   └── page.tsx            # POS/Sales
│   │   ├── inventory/
│   │   │   ├── page.tsx            # Products list
│   │   │   ├── [id]/page.tsx       # Product detail
│   │   │   └── adjustments/page.tsx
│   │   ├── accounts/
│   │   │   ├── page.tsx            # Customers & Suppliers tabs
│   │   │   ├── customers/[id]/page.tsx
│   │   │   ├── suppliers/[id]/page.tsx
│   │   │   └── purchase-orders/
│   │   └── finance/
│   │       ├── page.tsx            # Cash + Expenses tabs
│   │       └── reports/page.tsx
│   │
│   └── api/
│       ├── auth/[...nextauth]/route.ts
│       ├── products/route.ts
│       ├── sales/route.ts
│       ├── customers/route.ts
│       ├── suppliers/route.ts
│       ├── purchase-orders/route.ts
│       ├── inventory/route.ts
│       ├── expenses/route.ts
│       └── reports/route.ts
│
├── components/
│   ├── common/
│   │   ├── AppButton/
│   │   │   ├── AppButton.tsx
│   │   │   ├── AppButton.module.scss
│   │   │   └── index.ts
│   │   ├── AppInput/
│   │   ├── AppModal/
│   │   ├── AppTable/
│   │   ├── MetricCard/
│   │   ├── StatusBadge/
│   │   └── ConfirmDialog/
│   │
│   ├── layout/
│   │   ├── AppSidebar/
│   │   ├── AppHeader/
│   │   └── AppShell/
│   │
│   ├── pos/
│   │   ├── ProductSearch/
│   │   ├── CartItem/
│   │   ├── CartSummary/
│   │   ├── PaymentPanel/
│   │   └── ReceiptModal/
│   │
│   ├── inventory/
│   │   ├── ProductForm/
│   │   ├── ProductCard/
│   │   ├── StockBadge/
│   │   └── AdjustmentForm/
│   │
│   ├── accounts/
│   │   ├── CustomerCard/
│   │   ├── SupplierCard/
│   │   ├── DebtSummary/
│   │   └── PaymentForm/
│   │
│   └── finance/
│       ├── ExpenseForm/
│       ├── CashSummary/
│       └── ReportCard/
│
├── hooks/
│   ├── useCart.ts
│   ├── usePricing.ts
│   ├── useProducts.ts
│   ├── useCustomers.ts
│   ├── useInventory.ts
│   └── usePermissions.ts
│
├── services/
│   ├── pricingService.ts       # Pure pricing logic
│   ├── stockService.ts         # Stock calculations
│   ├── saleService.ts          # Sale business logic
│   ├── reportService.ts        # Report generation
│   └── auditService.ts         # Audit logging
│
├── stores/
│   ├── cartStore.ts            # POS cart state
│   ├── authStore.ts            # Current user/session
│   └── uiStore.ts              # Global UI state
│
├── types/
│   ├── product.ts
│   ├── sale.ts
│   ├── customer.ts
│   ├── supplier.ts
│   ├── inventory.ts
│   ├── finance.ts
│   └── auth.ts
│
├── utils/
│   ├── formatCurrency.ts       # تنسيق العملة
│   ├── formatDate.ts           # تنسيق التاريخ (هجري/ميلادي)
│   ├── calculateTotals.ts      # حسابات المجاميع
│   └── generateInvoiceNo.ts    # توليد رقم الفاتورة
│
├── styles/
│   ├── _variables.scss         # CSS custom properties من DESIGN.md
│   ├── _mixins.scss
│   ├── _typography.scss
│   └── globals.scss
│
└── lib/
    ├── prisma.ts               # Prisma client singleton
    ├── auth.ts                 # NextAuth config
    └── validations/            # Zod schemas
        ├── product.ts
        ├── sale.ts
        └── customer.ts
```

---

## قرارات هندسية رئيسية

| القرار | الاختيار | السبب |
|--------|----------|-------|
| Routing | App Router (Next.js 15) | Server Components، أداء أفضل |
| State Management | Zustand + TanStack Query | بسيط، لا boilerplate زائد |
| Database | SQLite + Prisma | بسيط للنشر المحلي، قابل للترقية |
| Styling | SASS + antd ConfigProvider | Design tokens من DESIGN.md + مكونات جاهزة |
| Validation | Zod | Type-safe, مشترك بين client/server |
| Auth | NextAuth v5 | Credentials provider كافٍ للاستخدام المحلي |
