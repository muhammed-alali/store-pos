'use client';

import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Input, Select, message, Tag } from 'antd';
import { formatTL } from '@/utils/formatCurrency';
import { MetricCard } from '@/components/common/MetricCard';
import { ExpenseDTO } from '@/types';

export default function FinancePage() {
  const [financeData, setFinanceData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [closeShiftModalOpen, setCloseShiftModalOpen] = useState(false);

  // Form states
  const [expName, setExpName] = useState('');
  const [expCategory, setExpCategory] = useState('مستلزمات ونظافة');
  const [expAmount, setExpAmount] = useState('');
  const [expMethod, setExpMethod] = useState('CASH');
  const [countedCash, setCountedCash] = useState('');

  const loadFinance = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/finance');
      if (res.ok) {
        const data = await res.json();
        setFinanceData(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFinance();
  }, []);

  const handleCreateExpense = async () => {
    if (!expName || !expAmount || Number(expAmount) <= 0) {
      message.warning('يرجى إدخال اسم المصروف ومبلغه');
      return;
    }

    try {
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CREATE_EXPENSE',
          name: expName,
          category: expCategory,
          amount: Number(expAmount),
          method: expMethod,
        }),
      });

      if (res.ok) {
        message.success('تم تسجيل المصروف بنجاح');
        setExpenseModalOpen(false);
        setExpName('');
        setExpAmount('');
        loadFinance();
      }
    } catch {
      message.error('فشل في حفظ المصروف');
    }
  };

  const handleCloseShift = async () => {
    if (!countedCash || Number(countedCash) < 0) {
      message.warning('يرجى إدخال مبلغ النقد المعدود بالصندوق');
      return;
    }

    try {
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CLOSE_SHIFT',
          closingCash: Number(countedCash),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        message.success(`تم إغلاق الوردية بنجاح! الفارق: ${formatTL(data.difference)}`);
        setCloseShiftModalOpen(false);
        setCountedCash('');
        loadFinance();
      } else {
        message.error(data.error);
      }
    } catch {
      message.error('فشل في إغلاق الوردية');
    }
  };

  const summary = financeData?.drawerSummary || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Banner */}
      <div
        style={{
          backgroundColor: 'var(--color-surface-container-lowest)',
          padding: '20px 24px',
          borderRadius: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          border: '1px solid var(--color-surface-container)',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: '28px' }}>
              payments
            </span>
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>الكاشا والمصاريف اليومية</h1>
          </div>
          <p style={{ margin: '4px 0 0 0', color: 'var(--color-on-surface-variant)', fontSize: '14px' }}>
            متابعة النقد الفعلي بالصندوق، المصروفات، وإغلاق الورديات بكل دقة.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Button
            size="large"
            icon={<span className="material-symbols-outlined" style={{ fontSize: '20px' }}>receipt_long</span>}
            onClick={() => setExpenseModalOpen(true)}
            style={{ height: '48px', fontSize: '15px' }}
          >
            + تسجيل مصروف
          </Button>

          <Button
            type="primary"
            size="large"
            icon={<span className="material-symbols-outlined" style={{ fontSize: '20px' }}>point_of_sale</span>}
            onClick={() => setCloseShiftModalOpen(true)}
            style={{ height: '48px', padding: '0 24px', fontSize: '15px' }}
          >
            إغلاق الوردية وجرد الصندوق
          </Button>
        </div>
      </div>

      {/* Cash Flow Bento Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <MetricCard
          title="النقد الفعلي المحسوب بالدرج"
          value={formatTL(summary.currentCalculatedCash || 0)}
          currency=""
          icon="point_of_sale"
          iconColor="var(--color-primary)"
          iconBg="var(--color-primary-fixed)"
          footerText="جاهز لتسليم الوردية"
          footerBadge="مطابق"
        />

        <MetricCard
          title="الرصيد الافتتاحي للوردية"
          value={formatTL(summary.openingCash || 500)}
          currency=""
          icon="savings"
          iconColor="var(--color-secondary)"
          iconBg="var(--color-secondary-fixed)"
          footerText="رصيد بداية الوردية"
        />

        <MetricCard
          title="المقبوضات النقدية اليوم (كاش)"
          value={formatTL(summary.cashSales || 0)}
          currency=""
          icon="add_card"
          iconColor="var(--color-primary)"
          iconBg="var(--color-primary-fixed)"
          footerText="من مبيعات POS النقدية"
        />

        <MetricCard
          title="المصروفات النقدية المسجلة"
          value={formatTL(summary.expensesCash || 0)}
          currency=""
          icon="receipt_long"
          iconColor="var(--color-error)"
          iconBg="var(--color-error-container)"
          footerText="خارجة من الصندوق"
        />
      </div>

      {/* Expenses Table */}
      <div
        style={{
          backgroundColor: 'var(--color-surface-container-lowest)',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid var(--color-surface-container)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, margin: 0 }}>سجل المصروفات اليومية</h2>
        </div>

        <Table
          dataSource={financeData?.expenses || []}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 8 }}
          columns={[
            {
              title: 'بيان المصروف',
              dataIndex: 'name',
              render: (name: string, record: ExpenseDTO) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                    {record.category}
                  </div>
                </div>
              ),
            },
            {
              title: 'المبلغ',
              dataIndex: 'amount',
              render: (val: number) => <strong style={{ color: 'var(--color-error)' }}>{formatTL(val)}</strong>,
            },
            {
              title: 'طريقة الدفع',
              dataIndex: 'method',
              render: (m: string) => <Tag color={m === 'CASH' ? 'green' : 'blue'}>{m === 'CASH' ? 'نقداً (من الدرج)' : 'بطاقة'}</Tag>,
            },
            {
              title: 'التاريخ',
              dataIndex: 'date',
              render: (d: string) => new Date(d).toLocaleDateString('ar-EG'),
            },
          ]}
        />
      </div>

      {/* Modal: New Expense */}
      <Modal
        title="تسجيل مصروف جديد"
        open={expenseModalOpen}
        onOk={handleCreateExpense}
        onCancel={() => setExpenseModalOpen(false)}
        okText="حفظ المصروف"
        cancelText="إلغاء"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>بيان المصروف</label>
            <Input placeholder="مثال: فاتورة كهرباء، صيانة ثلاجة، أكياس" value={expName} onChange={(e) => setExpName(e.target.value)} />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>التصنيف</label>
            <Select
              style={{ width: '100%' }}
              value={expCategory}
              onChange={(val) => setExpCategory(val)}
              options={[
                { value: 'مستلزمات ونظافة', label: 'مستلزمات ونظافة' },
                { value: 'فواتير ومرافق', label: 'فواتير ومرافق' },
                { value: 'صيانة وتصليح', label: 'صيانة وتصليح' },
                { value: 'سحوبات المالك', label: 'سحوبات المالك' },
                { value: 'أخرى', label: 'أخرى' },
              ]}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>المبلغ (TL)</label>
            <Input type="number" prefix="TL" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>طريقة الصرف</label>
            <Select
              style={{ width: '100%' }}
              value={expMethod}
              onChange={(val) => setExpMethod(val)}
              options={[
                { value: 'CASH', label: 'نقداً من الصندوق (يخصم من الكاش)' },
                { value: 'CARD', label: 'بطاقة بنكية' },
              ]}
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Close Shift */}
      <Modal
        title="إغلاق الوردية ومطابقة النقد الفعلي"
        open={closeShiftModalOpen}
        onOk={handleCloseShift}
        onCancel={() => setCloseShiftModalOpen(false)}
        okText="تأكيد إغلاق الوردية"
        cancelText="إلغاء"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--color-surface-container-low)' }}>
            <span>المبلغ المتوقع بالصندوق حسب العمليات: </span>
            <strong style={{ color: 'var(--color-primary)', fontSize: '16px' }}>
              {formatTL(summary.currentCalculatedCash || 0)}
            </strong>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>
              المبلغ الفعلي المعدود باليد (TL)
            </label>
            <Input
              type="number"
              placeholder="0.00"
              prefix="TL"
              value={countedCash}
              onChange={(e) => setCountedCash(e.target.value)}
            />
          </div>

          {countedCash && (
            <div style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
              الفارق المحسوب:{' '}
              <strong>
                {formatTL(Number(countedCash) - (summary.currentCalculatedCash || 0))}
              </strong>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
