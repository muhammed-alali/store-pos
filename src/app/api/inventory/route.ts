import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        units: true,
        pricingRules: true,
        stockLocations: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });

    const formatted = products.map((p) => {
      const shopStock = p.stockLocations.find((l) => l.location === 'SHOP')?.quantity || 0;
      const warehouseStock = p.stockLocations.find((l) => l.location === 'WAREHOUSE')?.quantity || 0;
      return {
        id: p.id,
        name: p.name,
        barcode: p.barcode,
        sku: p.sku,
        categoryId: p.categoryId,
        categoryName: p.category.name,
        costPrice: p.costPrice,
        retailPrice: p.retailPrice,
        wholesalePrice: p.wholesalePrice,
        taxRate: p.taxRate,
        minStock: p.minStock,
        reorderQty: p.reorderQty,
        isActive: p.isActive,
        totalStock: shopStock + warehouseStock,
        shopStock,
        warehouseStock,
        units: p.units,
        pricingRules: p.pricingRules,
      };
    });

    return NextResponse.json({ products: formatted, categories });
  } catch (error) {
    console.error('Failed to load inventory:', error);
    return NextResponse.json({ error: 'Failed to load inventory' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    // Action 1: Create New Product
    if (action === 'CREATE_PRODUCT') {
      const {
        name,
        barcode,
        sku,
        categoryId,
        costPrice,
        retailPrice,
        wholesalePrice,
        taxRate,
        minStock,
        reorderQty,
        initialShopStock,
        initialWarehouseStock,
        units,
      } = body;

      const created = await prisma.$transaction(async (tx) => {
        const product = await tx.product.create({
          data: {
            name,
            barcode: barcode || null,
            sku: sku || null,
            categoryId,
            costPrice: Number(costPrice || 0),
            retailPrice: Number(retailPrice || 0),
            wholesalePrice: wholesalePrice ? Number(wholesalePrice) : null,
            taxRate: Number(taxRate ?? 0.20),
            minStock: Number(minStock || 5),
            reorderQty: Number(reorderQty || 10),
            stockLocations: {
              create: [
                { location: 'SHOP', quantity: Number(initialShopStock || 0) },
                { location: 'WAREHOUSE', quantity: Number(initialWarehouseStock || 0) },
              ],
            },
            units: {
              create: units && units.length > 0
                ? units.map((u: { name: string; conversionRate: number; price: number; isDefault?: boolean }) => ({
                    name: u.name,
                    conversionRate: Number(u.conversionRate || 1),
                    price: Number(u.price),
                    isDefault: Boolean(u.isDefault),
                  }))
                : [
                    {
                      name: 'قطعة',
                      conversionRate: 1,
                      price: Number(retailPrice || 0),
                      isDefault: true,
                    },
                  ],
            },
          },
        });

        // Audit Log
        await tx.auditLog.create({
          data: {
            userId: 'cashier1',
            action: 'PRODUCT_CREATE',
            entityType: 'Product',
            entityId: product.id,
            details: JSON.stringify({ name, retailPrice, barcode }),
          },
        });

        return product;
      });

      return NextResponse.json({ success: true, product: created });
    }

    // Action 2: Stock Transfer between Shop and Warehouse (Rule INV-03)
    if (action === 'TRANSFER_STOCK') {
      const { productId, fromLocation, toLocation, quantity } = body;
      const qty = Number(quantity);

      if (!productId || qty <= 0 || fromLocation === toLocation) {
        return NextResponse.json({ error: 'بيانات النقل غير صالحة' }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        // Decrease source
        await tx.stockLocation.upsert({
          where: { productId_location: { productId, location: fromLocation } },
          update: { quantity: { decrement: qty } },
          create: { productId, location: fromLocation, quantity: -qty },
        });

        // Increase target
        await tx.stockLocation.upsert({
          where: { productId_location: { productId, location: toLocation } },
          update: { quantity: { increment: qty } },
          create: { productId, location: toLocation, quantity: qty },
        });

        // Log movement
        await tx.stockMovement.create({
          data: {
            productId,
            type: 'TRANSFER_IN',
            quantity: qty,
            location: toLocation,
            createdById: 'cashier1',
            notes: `نقل من ${fromLocation === 'SHOP' ? 'المحل' : 'المستودع'} إلى ${toLocation === 'SHOP' ? 'المحل' : 'المستودع'}`,
          },
        });
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (error) {
    console.error('Inventory action error:', error);
    return NextResponse.json({ error: 'حدث خطأ في عملية المخزون' }, { status: 500 });
  }
}
