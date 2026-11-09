import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const customers = await prisma.customer.findMany({
      where: { isActive: true },
      orderBy: { totalDebt: 'desc' },
      include: {
        sales: {
          take: 3,
          orderBy: { createdAt: 'desc' },
          select: { id: true, invoiceNumber: true, totalAmount: true, createdAt: true },
        },
      },
    });

    const suppliers = await prisma.supplier.findMany({
      where: { isActive: true },
      orderBy: { totalDebt: 'desc' },
      include: {
        purchaseOrders: {
          take: 3,
          orderBy: { createdAt: 'desc' },
          select: { id: true, orderNumber: true, totalAmount: true, status: true, createdAt: true },
        },
      },
    });

    return NextResponse.json({ customers, suppliers });
  } catch (error) {
    console.error('Failed to load accounts:', error);
    return NextResponse.json({ error: 'Failed to load accounts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, customerId, supplierId, amount, method, notes, name, phone, address, type } = body;

    // 1. Create new customer
    if (action === 'CREATE_CUSTOMER') {
      const newCustomer = await prisma.customer.create({
        data: {
          name,
          phone: phone || null,
          address: address || null,
          type: type || 'REGULAR',
          totalDebt: 0,
          notes: notes || null,
        },
      });
      return NextResponse.json({ success: true, customer: newCustomer });
    }

    // 2. Customer Debt Payment Collection
    if (action === 'COLLECT_CUSTOMER_PAYMENT') {
      if (!customerId || !amount || amount <= 0) {
        return NextResponse.json({ error: 'بيانات الدفعة غير صالحة' }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        await tx.customerPayment.create({
          data: {
            customerId,
            amount: Number(amount),
            method: method || 'CASH',
            notes: notes || null,
            createdById: 'cashier1',
          },
        });

        await tx.customer.update({
          where: { id: customerId },
          data: {
            totalDebt: { decrement: Number(amount) },
          },
        });

        await tx.auditLog.create({
          data: {
            userId: 'cashier1',
            action: 'CUSTOMER_PAYMENT_COLLECT',
            entityType: 'Customer',
            entityId: customerId,
            details: JSON.stringify({ amount, method }),
          },
        });
      });

      return NextResponse.json({ success: true });
    }

    // 3. Supplier Debt Payment
    if (action === 'PAY_SUPPLIER') {
      if (!supplierId || !amount || amount <= 0) {
        return NextResponse.json({ error: 'بيانات دفعة المورد غير صالحة' }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        await tx.supplierPayment.create({
          data: {
            supplierId,
            amount: Number(amount),
            method: method || 'CASH',
            notes: notes || null,
            createdById: 'cashier1',
          },
        });

        await tx.supplier.update({
          where: { id: supplierId },
          data: {
            totalDebt: { decrement: Number(amount) },
          },
        });
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (error) {
    console.error('Account action error:', error);
    return NextResponse.json({ error: 'حدث خطأ أثناء معالجة العملية.' }, { status: 500 });
  }
}
