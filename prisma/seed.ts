import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial grocery store data...');

  // 1. Create Default Users
  const cashier = await prisma.user.upsert({
    where: { username: 'cashier1' },
    update: {},
    create: {
      name: 'أبو أحمد (الكاشير)',
      username: 'cashier1',
      password: 'password123',
      pinCode: '1234',
      role: 'CASHIER',
    },
  });

  const owner = await prisma.user.upsert({
    where: { username: 'owner' },
    update: {},
    create: {
      name: 'صاحب المحل',
      username: 'owner',
      password: 'adminpassword',
      pinCode: '0000',
      role: 'OWNER',
    },
  });

  // 2. Initial Categories
  const dairyCat = await prisma.category.upsert({
    where: { name: 'ألبان وأجبان' },
    update: {},
    create: { name: 'ألبان وأجبان', icon: 'egg_alt', sortOrder: 1 },
  });

  const bakeryCat = await prisma.category.upsert({
    where: { name: 'مخبوزات وطازج' },
    update: {},
    create: { name: 'مخبوزات وطازج', icon: 'bakery_dining', sortOrder: 2 },
  });

  const drinksCat = await prisma.category.upsert({
    where: { name: 'مشروبات ومياه' },
    update: {},
    create: { name: 'مشروبات ومياه', icon: 'local_drink', sortOrder: 3 },
  });

  const cannedCat = await prisma.category.upsert({
    where: { name: 'معلبات وزيوت' },
    update: {},
    create: { name: 'معلبات وزيوت', icon: 'kitchen', sortOrder: 4 },
  });

  // 3. Products matching DOMAIN_RULES and mockups
  // Product 1: حليب المراعي 1 لتر
  const milk = await prisma.product.upsert({
    where: { barcode: '628100701001' },
    update: {},
    create: {
      name: 'حليب المراعي كامل الدسم 1 لتر',
      barcode: '628100701001',
      sku: 'DRY-MLK-01',
      categoryId: dairyCat.id,
      costPrice: 20.0,
      retailPrice: 26.0,
      wholesalePrice: 23.5,
      taxRate: 0.20,
      minStock: 10,
      reorderQty: 24,
      units: {
        create: [
          { name: 'حبة', conversionRate: 1, price: 26.0, isDefault: true },
          { name: 'كرتونة (12 حبة)', conversionRate: 12, price: 280.0, isDefault: false },
        ],
      },
      pricingRules: {
        create: [{ minQty: 6, price: 24.5 }],
      },
      stockLocations: {
        create: [
          { location: 'SHOP', quantity: 28 },
          { location: 'WAREHOUSE', quantity: 72 },
        ],
      },
    },
  });

  // Product 2: مياه معدنية 500 مل (Example from Prompt)
  const water = await prisma.product.upsert({
    where: { barcode: '869050011223' },
    update: {},
    create: {
      name: 'مياه معدنية طبيعية 500 مل',
      barcode: '869050011223',
      sku: 'BEV-WTR-500',
      categoryId: drinksCat.id,
      costPrice: 6.5,
      retailPrice: 10.0,
      wholesalePrice: 8.5,
      taxRate: 0.20,
      minStock: 24,
      reorderQty: 48,
      units: {
        create: [
          { name: 'حبة', conversionRate: 1, price: 10.0, isDefault: true },
          { name: 'كرتون (12 حبة)', conversionRate: 12, price: 102.0, isDefault: false },
        ],
      },
      pricingRules: {
        create: [{ minQty: 12, price: 9.0 }],
      },
      stockLocations: {
        create: [
          { location: 'SHOP', quantity: 45 },
          { location: 'WAREHOUSE', quantity: 120 },
        ],
      },
    },
  });

  // Product 3: خبز صمون طازج
  await prisma.product.upsert({
    where: { barcode: '100000000001' },
    update: {},
    create: {
      name: 'خبز صمون تركي طازج',
      barcode: '100000000001',
      sku: 'BKR-BRD-01',
      categoryId: bakeryCat.id,
      costPrice: 5.0,
      retailPrice: 8.0,
      taxRate: 0.10,
      minStock: 15,
      reorderQty: 30,
      units: {
        create: [{ name: 'ربطة', conversionRate: 1, price: 8.0, isDefault: true }],
      },
      stockLocations: {
        create: [
          { location: 'SHOP', quantity: 35 },
          { location: 'WAREHOUSE', quantity: 0 },
        ],
      },
    },
  });

  // 4. Initial Customers (from Mockup _1)
  await prisma.customer.upsert({
    where: { id: 'cust-abu-fahad' },
    update: {},
    create: {
      id: 'cust-abu-fahad',
      name: 'أبو فهد (فيلا 12)',
      phone: '0501234567',
      address: 'حي الياسمين - فيلا 12',
      type: 'REGULAR',
      totalDebt: 180.0,
      creditLimit: 1000.0,
      notes: 'جار دائم موثوق',
    },
  });

  await prisma.customer.upsert({
    where: { id: 'cust-um-khalid' },
    update: {},
    create: {
      id: 'cust-um-khalid',
      name: 'أم خالد (شقة 4)',
      phone: '0559876543',
      address: 'العمارة المجاورة - شقة 4',
      type: 'REGULAR',
      totalDebt: 95.0,
      creditLimit: 500.0,
      notes: 'تسدد بداية كل شهر',
    },
  });

  // 5. Initial Supplier (from Mockup _2)
  await prisma.supplier.upsert({
    where: { id: 'sup-almarai' },
    update: {},
    create: {
      id: 'sup-almarai',
      name: 'شركة الألبان الوطنية',
      companyName: 'الألبان المتحدة',
      phone: '02125550199',
      address: 'المنطقة الصناعية - إسطنبول',
      totalDebt: 1200.0,
      notes: 'توريد كل ثلاثاء وخميس صباحاً',
    },
  });

  // 6. Active Cash Session (Shift)
  const existingSession = await prisma.cashSession.findFirst({
    where: { status: 'OPEN' },
  });

  if (!existingSession) {
    await prisma.cashSession.create({
      data: {
        openedById: cashier.id,
        shiftNumber: 4,
        openingCash: 500.0,
        expectedCash: 1450.0,
        status: 'OPEN',
      },
    });
  }

  console.log('Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
