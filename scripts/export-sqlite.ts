import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function exportAll() {
  console.log('Exporting all data from SQLite...');

  const data = {
    users: await prisma.user.findMany(),
    categories: await prisma.category.findMany(),
    products: await prisma.product.findMany(),
    productUnits: await prisma.productUnit.findMany(),
    pricingRules: await prisma.pricingRule.findMany(),
    stockLocations: await prisma.stockLocation.findMany(),
    customers: await prisma.customer.findMany(),
    suppliers: await prisma.supplier.findMany(),
    sales: await prisma.sale.findMany({ include: { items: true, payments: true } }),
    saleReturns: await prisma.saleReturn.findMany({ include: { items: true } }),
    customerPayments: await prisma.customerPayment.findMany(),
    supplierPayments: await prisma.supplierPayment.findMany(),
    purchaseOrders: await prisma.purchaseOrder.findMany({ include: { items: true, receipts: true } }),
    cashSessions: await prisma.cashSession.findMany(),
    expenses: await prisma.expense.findMany(),
    stockMovements: await prisma.stockMovement.findMany(),
    stockAdjustments: await prisma.stockAdjustment.findMany({ include: { items: true } }),
    auditLogs: await prisma.auditLog.findMany(),
  };

  const outputPath = path.join(process.cwd(), 'prisma', 'sqlite_dump.json');
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`Exported successfully to ${outputPath}`);
}

exportAll()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
