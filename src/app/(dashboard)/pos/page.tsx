'use client';

import React, { useState } from 'react';
import { message } from 'antd';
import { ProductCatalog } from '@/components/pos/ProductCatalog';
import { CartDrawer } from '@/components/pos/CartDrawer';
import { PaymentModal } from '@/components/pos/PaymentModal';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import { useCartStore } from '@/stores/useCartStore';
import { SplitPaymentDetail, ProductDTO, ProductUnitDTO } from '@/types';

export default function PosPage() {
  const { items, customer, setCustomer, addItem, clearCart, getTotals } = useCartStore();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [latestInvoice, setLatestInvoice] = useState<{
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    creditAmount: number;
  } | null>(null);

  const totals = getTotals();

  const handleAddToCart = (product: ProductDTO, unit?: ProductUnitDTO) => {
    addItem(product, unit);
    message.success(`تمت إضافة ${product.name} إلى السلة`);
  };

  const handleConfirmPayment = async (payments: SplitPaymentDetail[], customerId: string | null) => {
    try {
      const res = await fetch('/api/pos/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          items,
          payments,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        message.error(data.error || 'فشلت عملية البيع');
        return;
      }

      setLatestInvoice({
        invoiceNumber: data.invoiceNumber,
        totalAmount: data.totalAmount,
        paidAmount: data.paidAmount,
        creditAmount: data.creditAmount,
      });

      setPaymentModalOpen(false);
      clearCart();
      setReceiptModalOpen(true);
      message.success(`تم إتمام الفاتورة ${data.invoiceNumber} بنجاح!`);
    } catch {
      message.error('حدث خطأ في الاتصال بالخادم.');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px', alignItems: 'start' }}>
      {/* Right Column: Catalog, Barcode Search, Categories */}
      <div>
        <ProductCatalog onAddToCart={handleAddToCart} />
      </div>

      {/* Left Column: Persistent Cart Drawer */}
      <div>
        <CartDrawer onOpenPayment={() => setPaymentModalOpen(true)} />
      </div>

      {/* Payment Modal */}
      <PaymentModal
        open={paymentModalOpen}
        totalAmount={totals.totalAmount}
        taxAmount={totals.taxAmount}
        subtotal={totals.subtotal}
        selectedCustomer={customer}
        onCustomerChange={setCustomer}
        onCancel={() => setPaymentModalOpen(false)}
        onConfirm={handleConfirmPayment}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        open={receiptModalOpen}
        invoiceData={latestInvoice}
        onClose={() => setReceiptModalOpen(false)}
      />
    </div>
  );
}
