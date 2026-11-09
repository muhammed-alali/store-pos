'use client';

import React from 'react';
import { Modal, Button } from 'antd';
import { formatTL } from '@/utils/formatCurrency';

interface ReceiptModalProps {
  open: boolean;
  invoiceData: {
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    creditAmount: number;
  } | null;
  onClose: () => void;
}

export function ReceiptModal({ open, invoiceData, onClose }: ReceiptModalProps) {
  if (!invoiceData) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          إغلاق
        </Button>,
        <Button key="print" type="primary" onClick={handlePrint}>
          طباعة الإيصال
        </Button>,
      ]}
      width={420}
    >
      <div
        id="pos-receipt"
        style={{
          textAlign: 'center',
          padding: '16px',
          fontFamily: 'monospace',
          color: '#000',
        }}
      >
        <h2 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>بقالة البركة</h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '12px' }}>حي الياسمين • المتجر الرئيسي</p>
        <div style={{ borderBottom: '1px dashed #000', margin: '8px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', margin: '4px 0' }}>
          <span>رقم الفاتورة:</span>
          <strong>{invoiceData.invoiceNumber}</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', margin: '4px 0' }}>
          <span>التاريخ والوقت:</span>
          <span>{new Date().toLocaleString('ar-EG')}</span>
        </div>

        <div style={{ borderBottom: '1px dashed #000', margin: '8px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold', margin: '8px 0' }}>
          <span>المبلغ الإجمالي (شامل KDV):</span>
          <span>{formatTL(invoiceData.totalAmount)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', margin: '4px 0' }}>
          <span>المسدد نقداً / بطاقة:</span>
          <span>{formatTL(invoiceData.paidAmount)}</span>
        </div>

        {invoiceData.creditAmount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', margin: '4px 0', color: '#825100' }}>
            <span>المتبقي على الحساب (آجل):</span>
            <strong>{formatTL(invoiceData.creditAmount)}</strong>
          </div>
        )}

        <div style={{ borderBottom: '1px dashed #000', margin: '12px 0' }} />
        <p style={{ fontSize: '12px', margin: 0 }}>شكراً لتسوقكم من بقالة البركة! أهلاً وسهلاً بكم دائماً.</p>
      </div>
    </Modal>
  );
}
