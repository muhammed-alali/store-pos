import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { CheckoutPayload } from '@/types';
import { calculateTaxBreakdown, validateSplitPayments } from '@/utils/tax';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutPayload;
    const { customerId, items, payments, notes } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'السلة فارغة، لا يمكن إتمام البيع.' }, { status: 400 });
    }

    if (!payments || payments.length === 0) {
      return NextResponse.json({ error: 'يجب تحديد طريقة دفع واحدة على الأقل.' }, { status: 400 });
    }

    const grossTotal = items.reduce((sum, item) => sum + item.totalPrice, 0);

    // Validate payments sum equals gross total
    if (!validateSplitPayments(grossTotal, payments)) {
      return NextResponse.json(
        { error: 'مجموع الدفعات لا يتطابق تماماً مع إجمالي الفاتورة.' },
        { status: 400 }
      );
    }

    // Check for CREDIT payment requirement
    const creditPayment = payments.find((p) => p.method === 'CREDIT');
    if (creditPayment && creditPayment.amount > 0 && !customerId) {
      return NextResponse.json(
        { error: 'البيع بالآجل (الدفتر) يتطلب اختيار عميل مسجل في النظام.' },
        { status: 400 }
      );
    }

    // Tax calculation
    const taxInfo = calculateTaxBreakdown(grossTotal, 0.20);
    const paidAmount = payments
      .filter((p) => p.method !== 'CREDIT')
      .reduce((sum, p) => sum + p.amount, 0);
    const creditAmount = creditPayment ? creditPayment.amount : 0;

    // Database Transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Generate sequential Invoice Number
      const count = await tx.sale.count();
      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;

      // 2. Create Sale Record
      const sale = await tx.sale.create({
        data: {
          invoiceNumber,
          customerId: customerId || null,
          subtotal: taxInfo.subtotal,
          taxAmount: taxInfo.taxAmount,
          totalAmount: grossTotal,
          paidAmount,
          creditAmount,
          status: 'COMPLETED',
          notes: notes || null,
          cashierId: 'cashier1',
          cashierName: 'أبو أحمد (الكاشير)',
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              unitName: item.selectedUnit.name,
              conversionRate: item.selectedUnit.conversionRate,
              qty: item.qty,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
              taxRate: item.taxRate || 0.20,
              isManualPrice: item.appliedPricingType === 'MANUAL',
              manualPriceReason: item.manualPriceReason || null,
            })),
          },
          payments: {
            create: payments.map((p) => ({
              method: p.method,
              amount: p.amount,
            })),
          },
        },
      });

      // 3. Deduct Stock & Record Movement
      for (const item of items) {
        const baseQtyDeduction = item.qty * (item.selectedUnit.conversionRate || 1);

        // Update Shop Stock
        await tx.stockLocation.upsert({
          where: {
            productId_location: {
              productId: item.productId,
              location: 'SHOP',
            },
          },
          update: {
            quantity: { decrement: baseQtyDeduction },
          },
          create: {
            productId: item.productId,
            location: 'SHOP',
            quantity: -baseQtyDeduction,
          },
        });

        // Record stock movement
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'SALE_OUT',
            quantity: -baseQtyDeduction,
            location: 'SHOP',
            referenceId: sale.id,
            referenceType: 'SALE',
            createdById: 'cashier1',
            notes: `فاتورة مبيعات ${invoiceNumber}`,
          },
        });
      }

      // 4. Update Customer Debt if Credit
      if (creditAmount > 0 && customerId) {
        await tx.customer.update({
          where: { id: customerId },
          data: {
            totalDebt: { increment: creditAmount },
          },
        });
      }

      // 5. Audit Log
      await tx.auditLog.create({
        data: {
          userId: 'cashier1',
          action: 'SALE_CREATE',
          entityType: 'Sale',
          entityId: sale.id,
          details: JSON.stringify({ invoiceNumber, grossTotal, creditAmount }),
        },
      });

      return sale;
    });

    return NextResponse.json({
      success: true,
      saleId: result.id,
      invoiceNumber: result.invoiceNumber,
      totalAmount: result.totalAmount,
      paidAmount: result.paidAmount,
      creditAmount: result.creditAmount,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'حدث خطأ أثناء إتمام عملية البيع.' }, { status: 500 });
  }
}
