import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const counts = {
    users: await prisma.user.count(),
    categories: await prisma.category.count(),
    products: await prisma.product.count(),
    productUnits: await prisma.productUnit.count(),
    pricingRules: await prisma.pricingRule.count(),
    stockLocations: await prisma.stockLocation.count(),
    customers: await prisma.customer.count(),
    suppliers: await prisma.supplier.count(),
    sales: await prisma.sale.count(),
    saleItems: await prisma.saleItem.count(),
    salePayments: await prisma.salePayment.count(),
    saleReturns: await prisma.saleReturn.count(),
    purchaseOrders: await prisma.purchaseOrder.count(),
    cashSessions: await prisma.cashSession.count(),
    expenses: await prisma.expense.count(),
    auditLogs: await prisma.auditLog.count(),
  };

  console.log('SQLITE_COUNTS:', JSON.stringify(counts, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
