import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim() || '';
    const categoryId = searchParams.get('categoryId') || '';

    const whereClause: Record<string, unknown> = {
      isActive: true,
    };

    if (categoryId && categoryId !== 'all') {
      whereClause.categoryId = categoryId;
    }

    if (query) {
      whereClause.OR = [
        { barcode: { contains: query, mode: 'insensitive' } },
        { name: { contains: query, mode: 'insensitive' } },
        { sku: { contains: query, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        units: true,
        pricingRules: true,
        stockLocations: true,
      },
      orderBy: { name: 'asc' },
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
        units: p.units.map((u) => ({
          id: u.id,
          name: u.name,
          conversionRate: u.conversionRate,
          price: u.price,
          isDefault: u.isDefault,
        })),
        pricingRules: p.pricingRules.map((r) => ({
          id: r.id,
          minQty: r.minQty,
          price: r.price,
        })),
      };
    });

    return NextResponse.json({ products: formatted, categories });
  } catch (error) {
    console.error('Failed to fetch POS products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
