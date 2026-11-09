'use client';

import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, Modal, Input, Select, message, Tabs } from 'antd';
import { formatTL } from '@/utils/formatCurrency';
import { ProductDTO } from '@/types';

export default function InventoryPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(null);
  const [transferQty, setTransferQty] = useState('');
  const [transferDirection, setTransferDirection] = useState<'SHOP_TO_WAREHOUSE' | 'WAREHOUSE_TO_SHOP'>('WAREHOUSE_TO_SHOP');

  // Form fields for new product
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [retailPrice, setRetailPrice] = useState('');
  const [wholesalePrice, setWholesalePrice] = useState('');
  const [shopStock, setShopStock] = useState('20');
  const [warehouseStock, setWarehouseStock] = useState('50');

  const loadInventory = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/inventory');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setCategories(data.categories || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleCreateProduct = async () => {
    if (!name || !retailPrice || !categoryId) {
      message.warning('يرجى ملء اسم الصنف، الفئة، وسعر البيع');
      return;
    }
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CREATE_PRODUCT',
          name,
          barcode,
          categoryId,
          costPrice: Number(costPrice || 0),
          retailPrice: Number(retailPrice),
          wholesalePrice: wholesalePrice ? Number(wholesalePrice) : null,
          initialShopStock: Number(shopStock || 0),
          initialWarehouseStock: Number(warehouseStock || 0),
        }),
      });

      if (res.ok) {
        message.success('تمت إضافة المنتج بنجاح');
        setProductModalOpen(false);
        setName('');
        setBarcode('');
        setCostPrice('');
        setRetailPrice('');
        setWholesalePrice('');
        loadInventory();
      }
    } catch {
      message.error('فشل في حفظ المنتج الجديد');
    }
  };

  const handleTransferStock = async () => {
    if (!selectedProduct || !transferQty || Number(transferQty) <= 0) {
      message.warning('يرجى إدخال كمية صحيحة للتحويل');
      return;
    }

    const fromLoc = transferDirection === 'WAREHOUSE_TO_SHOP' ? 'WAREHOUSE' : 'SHOP';
    const toLoc = transferDirection === 'WAREHOUSE_TO_SHOP' ? 'SHOP' : 'WAREHOUSE';

    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'TRANSFER_STOCK',
          productId: selectedProduct.id,
          fromLocation: fromLoc,
          toLocation: toLoc,
          quantity: Number(transferQty),
        }),
      });

      if (res.ok) {
        message.success(`تم نقل ${transferQty} قطعة بنجاح`);
        setTransferModalOpen(false);
        setTransferQty('');
        loadInventory();
      }
    } catch {
      message.error('فشل في نقل المخزون');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Bar */}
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
              inventory_2
            </span>
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>المنتجات والمخزون</h1>
          </div>
          <p style={{ margin: '4px 0 0 0', color: 'var(--color-on-surface-variant)', fontSize: '14px' }}>
            إجمالي الأصناف المسجلة: <strong>{products.length} صنفاً</strong> • متابعة الرفوف والمستودع السريع
          </p>
        </div>

        <Button
          type="primary"
          size="large"
          icon={<span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add_circle</span>}
          onClick={() => setProductModalOpen(true)}
          style={{ height: '48px', padding: '0 24px', fontSize: '15px' }}
        >
          + إضافة صنف جديد
        </Button>
      </div>

      {/* Main Inventory Table */}
      <div
        style={{
          backgroundColor: 'var(--color-surface-container-lowest)',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid var(--color-surface-container)',
        }}
      >
        <Table
          dataSource={products}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          columns={[
            {
              title: 'اسم المنتج',
              dataIndex: 'name',
              render: (name: string, record: ProductDTO) => (
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px' }}>{name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                    {record.categoryName} • باركود: {record.barcode || '—'}
                  </div>
                </div>
              ),
            },
            {
              title: 'سعر البيع (قطعة)',
              dataIndex: 'retailPrice',
              render: (val: number) => <strong style={{ color: 'var(--color-primary)' }}>{formatTL(val)}</strong>,
            },
            {
              title: 'سعر التكلفة',
              dataIndex: 'costPrice',
              render: (val: number) => formatTL(val),
            },
            {
              title: 'مخزون المحل',
              dataIndex: 'shopStock',
              render: (val: number, record: ProductDTO) => (
                <Tag color={val <= record.minStock ? 'error' : 'success'}>
                  {val} قطعة {val <= record.minStock ? '(منخفض)' : ''}
                </Tag>
              ),
            },
            {
              title: 'مخزون المستودع',
              dataIndex: 'warehouseStock',
              render: (val: number) => <Tag color="blue">{val} قطعة</Tag>,
            },
            {
              title: 'إجمالي المخزون',
              dataIndex: 'totalStock',
              render: (val: number) => <strong>{val} قطعة</strong>,
            },
            {
              title: 'إجراءات',
              key: 'actions',
              render: (_: unknown, record: ProductDTO) => (
                <Button
                  size="small"
                  onClick={() => {
                    setSelectedProduct(record);
                    setTransferModalOpen(true);
                  }}
                  icon={<span className="material-symbols-outlined" style={{ fontSize: '16px' }}>swap_horiz</span>}
                >
                  نقل للمحل / المستودع
                </Button>
              ),
            },
          ]}
        />
      </div>

      {/* Modal: Add Product */}
      <Modal
        title="إضافة منتج جديد للبقالة"
        open={productModalOpen}
        onOk={handleCreateProduct}
        onCancel={() => setProductModalOpen(false)}
        okText="حفظ المنتج"
        cancelText="إلغاء"
        width={560}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>اسم الصنف</label>
            <Input placeholder="مثال: حليب المراعي 1 لتر" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>الباركود</label>
              <Input placeholder="امسح الباركود..." value={barcode} onChange={(e) => setBarcode(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>التصنيف</label>
              <Select
                style={{ width: '100%' }}
                placeholder="اختر التصنيف..."
                value={categoryId || undefined}
                onChange={(val) => setCategoryId(val)}
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>سعر البيع (TL)</label>
              <Input type="number" placeholder="0.00" value={retailPrice} onChange={(e) => setRetailPrice(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>سعر التكلفة (TL)</label>
              <Input type="number" placeholder="0.00" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>سعر الجملة (TL)</label>
              <Input type="number" placeholder="0.00" value={wholesalePrice} onChange={(e) => setWholesalePrice(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>كمية المحل (الرف)</label>
              <Input type="number" value={shopStock} onChange={(e) => setShopStock(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>كمية المستودع</label>
              <Input type="number" value={warehouseStock} onChange={(e) => setWarehouseStock(e.target.value)} />
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal: Transfer Stock */}
      <Modal
        title={`نقل مخزون: ${selectedProduct?.name || ''}`}
        open={transferModalOpen}
        onOk={handleTransferStock}
        onCancel={() => setTransferModalOpen(false)}
        okText="تأكيد النقل"
        cancelText="إلغاء"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 600 }}>اتجاه النقل</label>
            <Select
              style={{ width: '100%' }}
              value={transferDirection}
              onChange={(val) => setTransferDirection(val)}
              options={[
                { value: 'WAREHOUSE_TO_SHOP', label: 'من المستودع إلى رف المحل' },
                { value: 'SHOP_TO_WAREHOUSE', label: 'من رف المحل إلى المستودع' },
              ]}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 600 }}>الكمية المراد نقلها</label>
            <Input type="number" placeholder="أدخل عدد القطع..." value={transferQty} onChange={(e) => setTransferQty(e.target.value)} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
