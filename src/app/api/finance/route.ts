import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const activeSession = await prisma.cashSession.findFirst({
      where: { status: 'OPEN' },
      orderBy: { openedAt: 'desc' },
      include: { openedBy: { select: { name: true, role: true } } },
    });

    const expenses = await prisma.expense.findMany({
      orderBy: { date: 'desc' },
      take: 20,
    });

    // Calculate actual cash in drawer based on opening cash + cash sales - cash expenses
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const cashSalesToday = await prisma.salePayment.aggregate({
      where: {
        method: 'CASH',
        createdAt: { gte: today },
      },
      _sum: { amount: true },
    });

    const cashExpensesToday = await prisma.expense.aggregate({
      where: {
        method: 'CASH',
        createdAt: { gte: today },
      },
      _sum: { amount: true },
    });

    const customerCashCollectedToday = await prisma.customerPayment.aggregate({
      where: {
        method: 'CASH',
        createdAt: { gte: today },
      },
      _sum: { amount: true },
    });

    const openingCash = activeSession?.openingCash || 500;
    const totalCashIn = (cashSalesToday._sum.amount || 0) + (customerCashCollectedToday._sum.amount || 0);
    const totalCashOut = cashExpensesToday._sum.amount || 0;
    const calculatedCashInDrawer = openingCash + totalCashIn - totalCashOut;

    return NextResponse.json({
      activeSession,
      expenses,
      drawerSummary: {
        openingCash,
        cashSales: cashSalesToday._sum.amount || 0,
        customerCashCollected: customerCashCollectedToday._sum.amount || 0,
        expensesCash: totalCashOut,
        currentCalculatedCash: calculatedCashInDrawer,
      },
    });
  } catch (error) {
    console.error('Failed to load finance data:', error);
    return NextResponse.json({ error: 'Failed to load finance data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, name, category, amount, method, notes, closingCash } = body;

    // 1. Record New Expense
    if (action === 'CREATE_EXPENSE') {
      const expense = await prisma.expense.create({
        data: {
          name,
          category: category || 'عام',
          amount: Number(amount),
          method: method || 'CASH',
          notes: notes || null,
          createdById: 'cashier1',
        },
      });
      return NextResponse.json({ success: true, expense });
    }

    // 2. Shift Cash Closing (Rule FIN-04)
    if (action === 'CLOSE_SHIFT') {
      const activeSession = await prisma.cashSession.findFirst({
        where: { status: 'OPEN' },
      });

      if (!activeSession) {
        return NextResponse.json({ error: 'لا توجد وردية نشطة لإغلاقها.' }, { status: 400 });
      }

      const countedCash = Number(closingCash);
      const expectedCash = activeSession.expectedCash || 1450;
      const difference = countedCash - expectedCash;

      const closed = await prisma.cashSession.update({
        where: { id: activeSession.id },
        data: {
          closingCash: countedCash,
          difference,
          status: 'CLOSED',
          closedAt: new Date(),
          notes: notes || null,
        },
      });

      // Automatically open a new shift with the closing cash
      await prisma.cashSession.create({
        data: {
          openedById: activeSession.openedById,
          shiftNumber: activeSession.shiftNumber + 1,
          openingCash: countedCash,
          status: 'OPEN',
        },
      });

      return NextResponse.json({ success: true, session: closed, difference });
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (error) {
    console.error('Finance action error:', error);
    return NextResponse.json({ error: 'حدث خطأ في معالجة العملية المالية.' }, { status: 500 });
  }
}
