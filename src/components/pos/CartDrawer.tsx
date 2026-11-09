'use client';

import React from 'react';
import { Button, Select, Tag } from 'antd';
import { useCartStore } from '@/stores/useCartStore';
import { formatTL } from '@/utils/formatCurrency';

interface CartDrawerProps {
  onOpenPayment: () => void;
}

export function CartDrawer({ onOpenPayment }: CartDrawerProps) {
  const { items, customer, updateQty, removeItem, clearCart, getTotals } = useCartStore();
  const totals = getTotals();

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface-container-lowest)',
        borderRadius: '16px',
        border: '1px solid var(--color-surface-container)',
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 100px)',
        position: 'sticky',
        top: '80px',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--color-surface-container)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'var(--color-surface-container-low)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>
            shopping_cart
          </span>
          <span style={{ fontWeight: 700, fontSize: '16px' }}>
            سلة المشتريات ({totals.itemCount})
          </span>
        </div>

        {items.length > 0 && (
          <Button type="text" danger size="small" onClick={clearCart}>
            إفراغ السلة
          </Button>
        )}
      </div>

      {/* Customer Notice if selected */}
      {customer && (
        <div
          style={{
            padding: '8px 16px',
            backgroundColor: 'rgba(0, 99, 152, 0.08)',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--color-surface-container)',
          }}
        >
          <span>
            عميل محدد: <strong>{customer.name}</strong>
          </span>
          <Tag color="blue">{customer.type === 'WHOLESALE' ? 'سعر جملة' : customer.type === 'CONTRACTED' ? 'سعر متعاقد' : 'عادي'}</Tag>
        </div>
      )}

      {/* Cart Items List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {items.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'var(--color-on-surface-variant)',
              gap: '12px',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '48px', color: 'var(--color-surface-container-high)' }}>
              add_shopping_cart
            </span>
            <span style={{ fontSize: '14px' }}>السلة فارغة حالياً</span>
            <span style={{ fontSize: '12px' }}>امسح الباركود أو اختر أصنافاً لإضافتها</span>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={`${item.productId}-${item.selectedUnit.id}`}
              style={{
                backgroundColor: 'var(--color-surface-container-low)',
                borderRadius: '10px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: '14px', display: 'block' }}>
                    {item.productName}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                    سعر الوحدة ({item.selectedUnit.name}): {formatTL(item.unitPrice)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.selectedUnit.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-error)',
                    cursor: 'pointer',
                    padding: '2px',
                  }}
                  title="حذف الصنف"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
                </button>
              </div>

              {/* Stepper + Total */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => updateQty(item.productId, item.selectedUnit.id, item.qty - 1)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '6px',
                      border: '1px solid var(--color-surface-container-high)',
                      backgroundColor: 'var(--color-surface-container-lowest)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                    }}
                  >
                    -
                  </button>

                  <span style={{ minWidth: '32px', textAlign: 'center', fontWeight: 700, fontSize: '15px' }}>
                    {item.qty}
                  </span>

                  <button
                    type="button"
                    onClick={() => updateQty(item.productId, item.selectedUnit.id, item.qty + 1)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '6px',
                      border: '1px solid var(--color-surface-container-high)',
                      backgroundColor: 'var(--color-surface-container-lowest)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                    }}
                  >
                    +
                  </button>
                </div>

                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {formatTL(item.totalPrice)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer & Totals */}
      <div
        style={{
          padding: '16px 20px',
          borderTop: '1px solid var(--color-surface-container)',
          backgroundColor: 'var(--color-surface-container-low)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
          <span>المجموع الصافي:</span>
          <span>{formatTL(totals.subtotal)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
          <span>ضريبة القيمة المضافة (20% KDV):</span>
          <span>{formatTL(totals.taxAmount)}</span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '18px',
            fontWeight: 700,
            color: 'var(--color-on-surface)',
            paddingTop: '6px',
            borderTop: '1px dashed var(--color-outline-variant)',
          }}
        >
          <span>الإجمالي النهائي:</span>
          <span style={{ color: 'var(--color-primary)' }}>{formatTL(totals.totalAmount)}</span>
        </div>

        <Button
          type="primary"
          size="large"
          disabled={items.length === 0}
          onClick={onOpenPayment}
          style={{
            height: '52px',
            fontSize: '16px',
            fontWeight: 700,
            marginTop: '6px',
            backgroundColor: 'var(--color-primary)',
          }}
        >
          الدفع / إتمام البيع ({formatTL(totals.totalAmount)})
        </Button>
      </div>
    </div>
  );
}
