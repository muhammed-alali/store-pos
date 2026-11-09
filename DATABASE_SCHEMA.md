# DATABASE_SCHEMA.md — مخطط قاعدة البيانات

> الإصدار: 2.0 (PostgreSQL + Prisma Migration)
> قاعدة البيانات الحالية: PostgreSQL 16 (عبر Docker / Server)

---

## الكيانات الأساسية (Core Entities)

### 1. المستخدمون والصلاحيات

```prisma
model User {
  id          String    @id @default(cuid())
  name        String
  username    String    @unique
  password    String    // bcrypt hashed
  role        Role      @default(CASHIER)
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  sessions    Session[]
  auditLogs   AuditLog[]
}

enum Role {
  OWNER
  MANAGER
  CASHIER
  INVENTORY
}
```

---

### 2. المنتجات والمخزون

```prisma
model Category {
  id        String    @id @default(cuid())
  name      String
  icon      String?
  products  Product[]
}

model Product {
  id              String    @id @default(cuid())
  name            String
  barcode         String?   @unique
  sku             String?   @unique
  categoryId      String
  category        Category  @relation(fields: [categoryId], references: [id])
  image           String?
  costPrice       Decimal   @db.Decimal(10, 2)
  retailPrice     Decimal   @db.Decimal(10, 2)
  wholesalePrice  Decimal?  @db.Decimal(10, 2)
  minStock        Int       @default(5)
  reorderQty      Int       @default(10)
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  units           ProductUnit[]
  pricingRules    PricingRule[]
  stockLocations  StockLocation[]
  saleItems       SaleItem[]
  purchaseItems   PurchaseItem[]
  stockMovements  StockMovement[]
}

model ProductUnit {
  id            String    @id @default(cuid())
  productId     String
  product       Product   @relation(fields: [productId], references: [id])
  name          String    // e.g. "قطعة", "كرتون", "كيلو"
  conversionRate Decimal  @db.Decimal(10, 3) // كم قطعة في هذه الوحدة
  price         Decimal   @db.Decimal(10, 2)
  isDefault     Boolean   @default(false)
}

model PricingRule {
  id          String    @id @default(cuid())
  productId   String
  product     Product   @relation(fields: [productId], references: [id])
  minQty      Int       // الحد الأدنى للكمية لتطبيق السعر
  price       Decimal   @db.Decimal(10, 2)
}

model StockLocation {
  id          String    @id @default(cuid())
  productId   String
  product     Product   @relation(fields: [productId], references: [id])
  location    LocationType
  quantity    Decimal   @db.Decimal(10, 3)
  updatedAt   DateTime  @updatedAt

  @@unique([productId, location])
}

enum LocationType {
  SHOP
  WAREHOUSE
}
```

---

### 3. حركات المخزون والتعديلات

```prisma
model StockMovement {
  id            String          @id @default(cuid())
  productId     String
  product       Product         @relation(fields: [productId], references: [id])
  type          MovementType
  quantity      Decimal         @db.Decimal(10, 3) // موجب = دخول، سالب = خروج
  location      LocationType
  referenceId   String?         // معرف الفاتورة أو طلب الشراء المرتبط
  referenceType String?         // "SALE" | "PURCHASE" | "ADJUSTMENT" | "TRANSFER"
  notes         String?
  createdById   String
  createdAt     DateTime        @default(now())
}

enum MovementType {
  SALE_OUT
  PURCHASE_IN
  ADJUSTMENT
  TRANSFER_IN
  TRANSFER_OUT
  RETURN_IN
  DAMAGED
  EXPIRED
}

model StockAdjustment {
  id            String              @id @default(cuid())
  productId     String
  location      LocationType
  previousQty   Decimal             @db.Decimal(10, 3)
  actualQty     Decimal             @db.Decimal(10, 3)
  difference    Decimal             @db.Decimal(10, 3)
  reason        String
  status        AdjustmentStatus    @default(PENDING)
  requestedById String
  approvedById  String?
  approvedAt    DateTime?
  createdAt     DateTime            @default(now())
}

enum AdjustmentStatus {
  PENDING
  APPROVED
  REJECTED
}
```

---

### 4. العملاء والموردون

```prisma
model Customer {
  id            String          @id @default(cuid())
  name          String
  phone         String?
  type          CustomerType    @default(REGULAR)
  customPrice   Decimal?        @db.Decimal(10, 2) // للتجار المتعاقدين
  totalDebt     Decimal         @db.Decimal(10, 2) @default(0)
  isActive      Boolean         @default(true)
  notes         String?
  createdAt     DateTime        @default(now())

  sales         Sale[]
  payments      CustomerPayment[]
}

enum CustomerType {
  REGULAR
  WHOLESALE
  CONTRACTED
}

model Supplier {
  id            String    @id @default(cuid())
  name          String
  phone         String?
  email         String?
  address       String?
  totalDebt     Decimal   @db.Decimal(10, 2) @default(0) // ما علينا للمورد
  isActive      Boolean   @default(true)
  notes         String?
  createdAt     DateTime  @default(now())

  purchaseOrders  PurchaseOrder[]
  payments        SupplierPayment[]
}
```

---

### 5. المبيعات وفواتير البيع

```prisma
model Sale {
  id              String        @id @default(cuid())
  invoiceNumber   String        @unique // INV-2024-0001
  customerId      String?
  customer        Customer?     @relation(fields: [customerId], references: [id])
  subtotal        Decimal       @db.Decimal(10, 2)
  totalAmount     Decimal       @db.Decimal(10, 2)
  paidAmount      Decimal       @db.Decimal(10, 2)
  creditAmount    Decimal       @db.Decimal(10, 2) @default(0)
  status          SaleStatus    @default(COMPLETED)
  notes           String?
  cashierId       String
  createdAt       DateTime      @default(now())

  items           SaleItem[]
  payments        SalePayment[]
  returns         SaleReturn[]
}

enum SaleStatus {
  COMPLETED
  CANCELLED
  PARTIALLY_RETURNED
  FULLY_RETURNED
}

model SaleItem {
  id          String    @id @default(cuid())
  saleId      String
  sale        Sale      @relation(fields: [saleId], references: [id])
  productId   String
  product     Product   @relation(fields: [productId], references: [id])
  unitId      String?   // ProductUnit المستخدمة
  unitName    String    // اسم الوحدة مُخزّن للأرشيف
  qty         Decimal   @db.Decimal(10, 3)
  unitPrice   Decimal   @db.Decimal(10, 2)
  totalPrice  Decimal   @db.Decimal(10, 2)
  costPrice   Decimal   @db.Decimal(10, 2) // لحساب الربح
  isManualPrice Boolean @default(false)
  manualPriceReason String?
}

model SalePayment {
  id          String        @id @default(cuid())
  saleId      String
  sale        Sale          @relation(fields: [saleId], references: [id])
  method      PaymentMethod
  amount      Decimal       @db.Decimal(10, 2)
}

enum PaymentMethod {
  CASH
  CARD
  TRANSFER
  CREDIT
}

model CustomerPayment {
  id          String    @id @default(cuid())
  customerId  String
  customer    Customer  @relation(fields: [customerId], references: [id])
  amount      Decimal   @db.Decimal(10, 2)
  method      PaymentMethod
  notes       String?
  createdById String
  createdAt   DateTime  @default(now())
}
```

---

### 6. المرتجعات

```prisma
model SaleReturn {
  id              String        @id @default(cuid())
  saleId          String
  sale            Sale          @relation(fields: [saleId], references: [id])
  reason          String
  refundMethod    PaymentMethod
  refundAmount    Decimal       @db.Decimal(10, 2)
  status          ReturnStatus  @default(PENDING)
  createdById     String
  createdAt       DateTime      @default(now())

  items           ReturnItem[]
}

enum ReturnStatus {
  PENDING
  APPROVED
  REFUNDED
}

model ReturnItem {
  id            String        @id @default(cuid())
  returnId      String
  return        SaleReturn    @relation(fields: [returnId], references: [id])
  saleItemId    String
  qty           Decimal       @db.Decimal(10, 3)
  condition     ItemCondition
  enterStock    Boolean       @default(false) // هل يدخل المخزون؟ (بعد المراجعة)
}

enum ItemCondition {
  GOOD
  DAMAGED
  EXPIRED
}
```

---

### 7. المشتريات والموردون

```prisma
model PurchaseOrder {
  id              String              @id @default(cuid())
  orderNumber     String              @unique
  supplierId      String
  supplier        Supplier            @relation(fields: [supplierId], references: [id])
  expectedDate    DateTime?
  status          PurchaseStatus      @default(PENDING)
  notes           String?
  createdById     String
  createdAt       DateTime            @default(now())

  items           PurchaseOrderItem[]
  receipts        GoodsReceipt[]
}

enum PurchaseStatus {
  PENDING
  PARTIALLY_RECEIVED
  FULLY_RECEIVED
  CANCELLED
}

model PurchaseOrderItem {
  id          String        @id @default(cuid())
  orderId     String
  order       PurchaseOrder @relation(fields: [orderId], references: [id])
  productId   String
  product     Product       @relation(fields: [productId], references: [id])
  qty         Decimal       @db.Decimal(10, 3)
  unitCost    Decimal       @db.Decimal(10, 2)
  receivedQty Decimal       @db.Decimal(10, 3) @default(0)
}

model GoodsReceipt {
  id          String        @id @default(cuid())
  orderId     String
  order       PurchaseOrder @relation(fields: [orderId], references: [id])
  receivedById String
  notes       String?
  createdAt   DateTime      @default(now())

  items       GoodsReceiptItem[]
}

model GoodsReceiptItem {
  id              String        @id @default(cuid())
  receiptId       String
  receipt         GoodsReceipt  @relation(fields: [receiptId], references: [id])
  productId       String
  orderedQty      Decimal       @db.Decimal(10, 3)
  acceptedQty     Decimal       @db.Decimal(10, 3)
  damagedQty      Decimal       @db.Decimal(10, 3) @default(0)
  rejectedQty     Decimal       @db.Decimal(10, 3) @default(0)
  actualUnitCost  Decimal       @db.Decimal(10, 2)
  location        LocationType  @default(SHOP)
}

model SupplierPayment {
  id          String    @id @default(cuid())
  supplierId  String
  supplier    Supplier  @relation(fields: [supplierId], references: [id])
  amount      Decimal   @db.Decimal(10, 2)
  method      PaymentMethod
  notes       String?
  createdById String
  createdAt   DateTime  @default(now())
}
```

---

### 8. المالية والمصاريف

```prisma
model CashSession {
  id              String    @id @default(cuid())
  openedById      String
  openingCash     Decimal   @db.Decimal(10, 2)
  closingCash     Decimal?  @db.Decimal(10, 2)
  expectedCash    Decimal?  @db.Decimal(10, 2)
  difference      Decimal?  @db.Decimal(10, 2)
  openedAt        DateTime  @default(now())
  closedAt        DateTime?
  notes           String?
}

model Expense {
  id          String    @id @default(cuid())
  name        String
  category    String
  amount      Decimal   @db.Decimal(10, 2)
  date        DateTime  @default(now())
  method      PaymentMethod
  notes       String?
  attachment  String?   // file path
  createdById String
  createdAt   DateTime  @default(now())
}

model AuditLog {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  action      String    // "STOCK_ADJUST", "PRICE_CHANGE", "SALE_CANCEL"...
  entityType  String    // "Product", "Sale", "Customer"...
  entityId    String
  oldValue    Json?
  newValue    Json?
  reason      String?
  createdAt   DateTime  @default(now())
}
```

---

## العلاقات الرئيسية (ERD Summary)

```
User ──< Sale (cashier)
User ──< AuditLog
Customer ──< Sale
Customer ──< CustomerPayment
Supplier ──< PurchaseOrder
Supplier ──< SupplierPayment
Product ──< ProductUnit
Product ──< PricingRule
Product ──< StockLocation (SHOP | WAREHOUSE)
Product ──< SaleItem
Product ──< PurchaseOrderItem
Sale ──< SaleItem
Sale ──< SalePayment
Sale ──< SaleReturn
SaleReturn ──< ReturnItem
PurchaseOrder ──< PurchaseOrderItem
PurchaseOrder ──< GoodsReceipt
GoodsReceipt ──< GoodsReceiptItem
CashSession (independent per shift)
Expense (independent per entry)
```
