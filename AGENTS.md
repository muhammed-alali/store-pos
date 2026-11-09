# AGENTS.md — دليل المشروع الدائم

## الهوية
- **اسم المشروع:** نظام إدارة بقالة الحي (Store-POS)
- **الهدف:** نظام إدارة خفيف وموثوق لبقالة صغيرة يستبدل الدفاتر اليدوية.
- **اللغة الأولية للواجهة:** العربية (RTL) مع دعم مستقبلي للتركية والإنجليزية.
- **العملة:** تركية ليرة (TL) بشكل افتراضي قابل للتعديل.

---

## Stack التقني المعتمد
| الطبقة | التقنية |
|--------|---------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict, no `any`) |
| UI Library | Ant Design (antd) v5 |
| Styling | SASS Modules + CSS Variables (design tokens) |
| State | Zustand (client) + React Query / TanStack Query (server) |
| Database | SQLite (via Prisma) → قابل للترقية لـ PostgreSQL |
| Auth | NextAuth.js v5 |
| Forms | React Hook Form + Zod |
| Icons | Material Symbols (consistent with design mockups) |
| Fonts | IBM Plex Sans |
| i18n | next-intl |

---

## قواعد التطوير الثابتة

### Clean Code & SOLID
- **S** — كل مكوِّن/وحدة مسؤولة عن مهمة واحدة فقط.
- **O** — المكونات قابلة للتوسع بدون تعديل الكود القائم.
- **L** — الأنواع الفرعية تعمل بديلاً عن الأنواع الأساسية.
- **I** — interfaces صغيرة ومحددة بدلاً من interface ضخمة.
- **D** — الاعتماد على abstractions لا implementations.

### قواعد الملفات
- لا يتجاوز أي ملف **300 سطر** (عند التجاوز: تقسيم الملف).
- كل وحدة في مجلدها: `components/`, `hooks/`, `utils/`, `types/`, `styles/`, `services/`.
- لا `any` في TypeScript إلا مع تعليق توضيحي مبرر.
- لا منطق عمل في مكونات UI — المنطق في `hooks/` أو `services/`.

### قواعد أمان البيانات
- كل عملية مالية أو مخزنية = database transaction.
- كل عملية حساسة = سجل في audit_log.
- لا حذف صامت للمبيعات — فقط إلغاء موثق.
- لا مخزون يرتفع بدون استلام فعلي مؤكد.

---

## تعليمات بداية كل جلسة
1. اقرأ `AGENTS.md` (هذا الملف).
2. اقرأ `PROGRESS.md` لمعرفة آخر حالة.
3. اقرأ `DECISIONS.md` للقرارات المعتمدة.
4. اقرأ `OPEN_QUESTIONS.md` للأسئلة المعلقة.
5. لا تبدأ بالكود قبل فهم السياق الكامل.

---

## بنية المجلدات المعتمدة
```
store-pos/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # صفحات تسجيل الدخول
│   │   ├── (dashboard)/        # الصفحات الرئيسية (layout مشترك)
│   │   │   ├── page.tsx        # Dashboard
│   │   │   ├── pos/            # نقطة البيع
│   │   │   ├── inventory/      # المنتجات والمخزون
│   │   │   ├── accounts/       # العملاء والموردون
│   │   │   └── finance/        # الكاشا والمصاريف
│   │   └── api/                # API Routes
│   ├── components/
│   │   ├── common/             # مكونات مشتركة (Button, Input, Modal...)
│   │   ├── layout/             # Sidebar, Header, AppShell
│   │   ├── dashboard/          # مكونات الداشبورد
│   │   ├── pos/                # مكونات POS
│   │   ├── inventory/          # مكونات المخزون
│   │   ├── accounts/           # مكونات الحسابات
│   │   └── finance/            # مكونات المالية
│   ├── hooks/                  # Custom hooks
│   ├── services/               # Business logic + API calls
│   ├── stores/                 # Zustand stores
│   ├── types/                  # TypeScript types & interfaces
│   ├── utils/                  # Pure utility functions
│   ├── styles/                 # SASS variables, mixins, globals
│   │   ├── _variables.scss     # Design tokens (from DESIGN.md)
│   │   ├── _mixins.scss        # Reusable mixins
│   │   └── globals.scss        # Global styles
│   └── lib/                    # Prisma client, auth config...
├── prisma/
│   └── schema.prisma
├── public/
├── DESIGN.md                   # مصدر الحقيقة للتصميم (لا تعدّله)
├── AGENTS.md                   # هذا الملف
├── REQUIREMENTS.md
├── DOMAIN_RULES.md
├── DATABASE_SCHEMA.md
├── ARCHITECTURE.md
├── USER_FLOWS.md
├── DECISIONS.md
├── OPEN_QUESTIONS.md
├── PROGRESS.md
└── TEST_PLAN.md
```
