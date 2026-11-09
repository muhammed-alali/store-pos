import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function importData() {
  console.log('--- Starting Migration from SQLite Dump to PostgreSQL ---');
  const dumpPath = path.join(process.cwd(), 'prisma', 'sqlite_dump.json');

  if (!fs.existsSync(dumpPath)) {
    throw new Error(`Dump file not found at ${dumpPath}`);
  }

  const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));

  // 1. Users
  console.log(`Migrating ${dump.users?.length || 0} users...`);
  for (const user of dump.users || []) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: {
        id: user.id,
        name: user.name,
        username: user.username,
        password: user.password,
        pinCode: user.pinCode,
        role: user.role,
        isActive: user.isActive,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt),
      },
    });
  }

  // 2. Categories
  console.log(`Migrating ${dump.categories?.length || 0} categories...`);
  for (const cat of dump.categories || []) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: {
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
        createdAt: new Date(cat.createdAt),
      },
    });
  }

  // 3. Products
  console.log(`Migrating ${dump.products?.length || 0} products...`);
  for (const p of dump.products || []) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        name: p.name,
        barcode: p.barcode,
        sku: p.sku,
        categoryId: p.categoryId,
        image: p.image,
        costPrice: p.costPrice,
        retailPrice: p.retailPrice,
        wholesalePrice: p.wholesalePrice,
        taxRate: p.taxRate,
        minStock: p.minStock,
        reorderQty: p.reorderQty,
        isActive: p.isActive,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
      },
    });
  }

  // 4. Product Units
  console.log(`Migrating ${dump.productUnits?.length || 0} product units...`);
  for (const u of dump.productUnits || []) {
    await prisma.productUnit.upsert({
      where: { id: u.id },
      update: {},
      create: {
        id: u.id,
        productId: u.productId,
        name: u.name,
        conversionRate: u.conversionRate,
        price: u.price,
        isDefault: u.isDefault,
      },
    });
  }

  // 5. Pricing Rules
  console.log(`Migrating ${dump.pricingRules?.length || 0} pricing rules...`);
  for (const r of dump.pricingRules || []) {
    await prisma.pricingRule.upsert({
      where: { id: r.id },
      update: {},
      create: {
        id: r.id,
        productId: r.productId,
        minQty: r.minQty,
        price: r.price,
      },
    });
  }

  // 6. Stock Locations
  console.log(`Migrating ${dump.stockLocations?.length || 0} stock locations...`);
  for (const loc of dump.stockLocations || []) {
    await prisma.stockLocation.upsert({
      where: {
        productId_location: {
          productId: loc.productId,
          location: loc.location,
        },
      },
      update: {},
      create: {
        id: loc.id,
        productId: loc.productId,
        location: loc.location,
        quantity: loc.quantity,
        updatedAt: new Date(loc.updatedAt),
      },
    });
  }

  // 7. Customers
  console.log(`Migrating ${dump.customers?.length || 0} customers...`);
  for (const c of dump.customers || []) {
    await prisma.customer.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        name: c.name,
        phone: c.phone,
        address: c.address,
        type: c.type,
        customPrice: c.customPrice,
        totalDebt: c.totalDebt,
        creditLimit: c.creditLimit,
        notes: c.notes,
        isActive: c.isActive,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
      },
    });
  }

  // 8. Suppliers
  console.log(`Migrating ${dump.suppliers?.length || 0} suppliers...`);
  for (const s of dump.suppliers || []) {
    await prisma.supplier.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        name: s.name,
        phone: s.phone,
        companyName: s.companyName,
        email: s.email,
        address: s.address,
        totalDebt: s.totalDebt,
        notes: s.notes,
        isActive: s.isActive,
        createdAt: new Date(s.createdAt),
        updatedAt: new Date(s.updatedAt),
      },
    });
  }

  // 9. Cash Sessions
  console.log(`Migrating ${dump.cashSessions?.length || 0} cash sessions...`);
  for (const cs of dump.cashSessions || []) {
    await prisma.cashSession.upsert({
      where: { id: cs.id },
      update: {},
      create: {
        id: cs.id,
        openedById: cs.openedById,
        shiftNumber: cs.shiftNumber,
        openingCash: cs.openingCash,
        closingCash: cs.closingCash,
        expectedCash: cs.expectedCash,
        difference: cs.difference,
        status: cs.status,
        openedAt: new Date(cs.openedAt),
        closedAt: cs.closedAt ? new Date(cs.closedAt) : null,
        notes: cs.notes,
      },
    });
  }

  // 10. Expenses
  for (const exp of dump.expenses || []) {
    await prisma.expense.upsert({
      where: { id: exp.id },
      update: {},
      create: {
        id: exp.id,
        name: exp.name,
        category: exp.category,
        amount: exp.amount,
        method: exp.method,
        date: new Date(exp.date),
        notes: exp.notes,
        attachment: exp.attachment,
        createdById: exp.createdById,
        createdAt: new Date(exp.createdAt),
      },
    });
  }

  // Verification Counts
  const postCounts = {
    users: await prisma.user.count(),
    categories: await prisma.category.count(),
    products: await prisma.product.count(),
    productUnits: await prisma.productUnit.count(),
    pricingRules: await prisma.pricingRule.count(),
    stockLocations: await prisma.stockLocation.count(),
    customers: await prisma.customer.count(),
    suppliers: await prisma.supplier.count(),
    cashSessions: await prisma.cashSession.count(),
  };

  console.log('--- Migration Verification Counts ---');
  console.table([
    { Entity: 'Users', SQLite: dump.users?.length || 0, PostgreSQL: postCounts.users },
    { Entity: 'Categories', SQLite: dump.categories?.length || 0, PostgreSQL: postCounts.categories },
    { Entity: 'Products', SQLite: dump.products?.length || 0, PostgreSQL: postCounts.products },
    { Entity: 'Product Units', SQLite: dump.productUnits?.length || 0, PostgreSQL: postCounts.productUnits },
    { Entity: 'Pricing Rules', SQLite: dump.pricingRules?.length || 0, PostgreSQL: postCounts.pricingRules },
    { Entity: 'Stock Locations', SQLite: dump.stockLocations?.length || 0, PostgreSQL: postCounts.stockLocations },
    { Entity: 'Customers', SQLite: dump.customers?.length || 0, PostgreSQL: postCounts.customers },
    { Entity: 'Suppliers', SQLite: dump.suppliers?.length || 0, PostgreSQL: postCounts.suppliers },
    { Entity: 'Cash Sessions', SQLite: dump.cashSessions?.length || 0, PostgreSQL: postCounts.cashSessions },
  ]);

  console.log('Data migration to PostgreSQL completed successfully!');
}

importData()
  .catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
