import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Sales today
    const salesToday = await prisma.sale.findMany({
      where: {
        createdAt: { gte: today },
        status: 'COMPLETED',
      },
    });

    const todaySales = salesToday.reduce((sum, s) => sum + s.totalAmount, 0);
    const cashReceived = salesToday.reduce((sum, s) => sum + s.paidAmount, 0);
    const creditSales = salesToday.reduce((sum, s) => sum + s.creditAmount, 0);

    // Debts
    const customers = await prisma.customer.findMany({
      select: { totalDebt: true },
    });
    const customerDebts = customers.reduce((sum, c) => sum + c.totalDebt, 0);

    const suppliers = await prisma.supplier.findMany({
      select: { totalDebt: true },
    });
    const supplierDebts = suppliers.reduce((sum, s) => sum + s.totalDebt, 0);

    // Inventory status
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: { stockLocations: true },
    });

    const totalProductsCount = products.length;
    const lowStockItems: Array<{ id: string; name: string; currentStock: number; minStock: number }> = [];

    for (const p of products) {
      const stock = p.stockLocations.reduce((sum, loc) => sum + loc.quantity, 0);
      if (stock <= p.minStock) {
        lowStockItems.push({
          id: p.id,
          name: p.name,
          currentStock: stock,
          minStock: p.minStock,
        });
      }
    }

    // Recent Sales
    const recentSales = await prisma.sale.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: { customer: true },
    });

    const formattedSales = recentSales.map((s) => ({
      id: s.id,
      invoiceNumber: s.invoiceNumber,
      totalAmount: s.totalAmount,
      paidAmount: s.paidAmount,
      creditAmount: s.creditAmount,
      customerName: s.customer?.name || null,
      createdAt: s.createdAt.toISOString(),
      status: s.status,
    }));

    return NextResponse.json({
      todaySales,
      cashReceived,
      creditSales,
      customerDebts,
      supplierDebts,
      totalProductsCount,
      lowStockCount: lowStockItems.length,
      recentSales: formattedSales,
      lowStockItems,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
  }
}
