'use client';

import React, { useState, useEffect } from 'react';
import { Modal, Select, Input, Button, message, Alert } from 'antd';
import { CustomerDTO, SplitPaymentDetail } from '@/types';
import { formatTL } from '@/utils/formatCurrency';
import Decimal from 'decimal.js';

interface PaymentModalProps {
  open: boolean;
  totalAmount: number;
  taxAmount: number;
  subtotal: number;
  selectedCustomer: CustomerDTO | null;
  onCustomerChange: (customer: CustomerDTO | null) => void;
  onCancel: () => void;
  onConfirm: (payments: SplitPaymentDetail[], customerId: string | null) => Promise<void>;
}

export function PaymentModal({
  open,
  totalAmount,
  taxAmount,
  subtotal,
  selectedCustomer,
  onCustomerChange,
  onCancel,
  onConfirm,
}: PaymentModalProps) {
  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [cashAmount, setCashAmount] = useState<string>(String(totalAmount));
  const [cardAmount, setCardAmount] = useState<string>('0');
  const [transferAmount, setTransferAmount] = useState<string>('0');
  const [creditAmount, setCreditAmount] = useState<string>('0');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setCashAmount(String(totalAmount));
      setCardAmount('0');
      setTransferAmount('0');
      setCreditAmount('0');

      fetch('/api/accounts')
        .then((res) => res.json())
        .then((data) => {
          if (data.customers) setCustomers(data.customers);
        })
        .catch(() => {});
    }
  }, [open, totalAmount]);

  const currentSum = new Decimal(Number(cashAmount || 0))
    .plus(new Decimal(Number(cardAmount || 0)))
    .plus(new Decimal(Number(transferAmount || 0)))
    .plus(new Decimal(Number(creditAmount || 0)));

  const difference = new Decimal(totalAmount).minus(currentSum).toNumber();
  const isBalanced = Math.abs(difference) <= 0.01;

  const handleCheckout = async () => {
    if (!isBalanced) {
      message.error(`مجموع الدفعات لا يساوي الفاتورة! الفارق: ${formatTL(difference)}`);
      return;
    }

    const creditNum = Number(creditAmount || 0);
    if (creditNum > 0 && !selectedCustomer) {
      message.error('البيع بالآجل يتطلب اختيار عميل مسجل في النظام.');
      return;
    }

    const payments: SplitPaymentDetail[] = [];
    if (Number(cashAmount) > 0) payments.push({ method: 'CASH', amount: Number(cashAmount) });
    if (Number(cardAmount) > 0) payments.push({ method: 'CARD', amount: Number(cardAmount) });
    if (Number(transferAmount) > 0) payments.push({ method: 'TRANSFER', amount: Number(transferAmount) });
    if (creditNum > 0) payments.push({ method: 'CREDIT', amount: creditNum });

    try {
      setSubmitting(true);
      await onConfirm(payments, selectedCustomer ? selectedCustomer.id : null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="إتمام عملية البيع والدفع"
      open={open}
      onCancel={onCancel}
      footer={null}
      width={560}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
        {/* Total Summary Header */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-container-low)',
            padding: '16px',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <span style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
              المجموع الصافي (بدون ضريبة): {formatTL(subtotal)} | الضريبة (20% KDV): {formatTL(taxAmount)}
            </span>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)', marginTop: '2px' }}>
              المبلغ الإجمالي المستحق
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
            {formatTL(totalAmount)}
          </div>
        </div>

        {/* Customer Selector */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
            العميل (اختياري للنقدي، إلزامي للآجل)
          </label>
          <Select
            showSearch
            allowClear
            style={{ width: '100%' }}
            placeholder="اختر عميلاً من دفتر الحي..."
            optionFilterProp="label"
            value={selectedCustomer?.id}
            onChange={(val) => {
              const cust = customers.find((c) => c.id === val) || null;
              onCustomerChange(cust);
            }}
            options={customers.map((c) => ({
              value: c.id,
              label: `${c.name} (دين حالي: ${formatTL(c.totalDebt)})`,
            }))}
          />
        </div>

        {/* Payment Methods Breakdown */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              نقداً (كاش)
            </label>
            <Input
              type="number"
              prefix="TL"
              value={cashAmount}
              onChange={(e) => setCashAmount(e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              بطاقة بنكية (POS Card)
            </label>
            <Input
              type="number"
              prefix="TL"
              value={cardAmount}
              onChange={(e) => setCardAmount(e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              حوالة بنكية
            </label>
            <Input
              type="number"
              prefix="TL"
              value={transferAmount}
              onChange={(e) => setTransferAmount(e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px', color: 'var(--color-tertiary)' }}>
              على الحساب (الدفتر / آجل)
            </label>
            <Input
              type="number"
              prefix="TL"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
            />
          </div>
        </div>

        {/* Difference Alert */}
        {!isBalanced && (
          <Alert
            type="warning"
            showIcon
            message={`المتبقي لتغطية الفاتورة: ${formatTL(difference)}`}
          />
        )}

        {/* Action Button */}
        <Button
          type="primary"
          size="large"
          disabled={!isBalanced || submitting}
          loading={submitting}
          onClick={handleCheckout}
          style={{ height: '52px', fontSize: '16px', fontWeight: 700, marginTop: '8px' }}
        >
          تأكيد الدفع وطباعة الفاتورة ({formatTL(totalAmount)})
        </Button>
      </div>
    </Modal>
  );
}
