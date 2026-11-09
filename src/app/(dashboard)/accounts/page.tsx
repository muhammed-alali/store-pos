'use client';

import React, { useState, useEffect } from 'react';
import { Tabs, Table, Button, Tag, Modal, Input, Select, message } from 'antd';
import { formatTL } from '@/utils/formatCurrency';
import { CustomerDTO, SupplierDTO } from '@/types';

export default function AccountsPage() {
  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierDTO[]>([]);
  const [loading, setLoading] = useState(false);

  // Modals
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [payCustomerModalOpen, setPayCustomerModalOpen] = useState(false);
  const [paySupplierModalOpen, setPaySupplierModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDTO | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierDTO | null>(null);

  // Form states
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custType, setCustType] = useState('REGULAR');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/accounts');
      if (res.ok) {
        const data = await res.json();
        setCustomers(data.customers || []);
        setSuppliers(data.suppliers || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleCreateCustomer = async () => {
    if (!custName) {
      message.warning('يرجى إدخال اسم العميل');
      return;
    }
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CREATE_CUSTOMER',
          name: custName,
          phone: custPhone,
          address: custAddress,
          type: custType,
        }),
      });

      if (res.ok) {
        message.success('تمت إضافة العميل إلى الدفتر بنجاح');
        setCustomerModalOpen(false);
        setCustName('');
        setCustPhone('');
        setCustAddress('');
        loadAccounts();
      }
    } catch {
      message.error('فشل في حفظ العميل');
    }
  };

  const handleCollectCustomerPayment = async () => {
    if (!selectedCustomer || !paymentAmount || Number(paymentAmount) <= 0) {
      message.warning('يرجى إدخال مبلغ صحيح');
      return;
    }

    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'COLLECT_CUSTOMER_PAYMENT',
          customerId: selectedCustomer.id,
          amount: Number(paymentAmount),
          notes: paymentNotes,
        }),
      });

      if (res.ok) {
        message.success(`تم تسجيل دفعة بقيمة ${formatTL(Number(paymentAmount))} بنجاح`);
        setPayCustomerModalOpen(false);
        setPaymentAmount('');
        setPaymentNotes('');
        loadAccounts();
      }
    } catch {
      message.error('فشل في تسجيل الدفعة');
    }
  };

  const handlePaySupplier = async () => {
    if (!selectedSupplier || !paymentAmount || Number(paymentAmount) <= 0) {
      message.warning('يرجى إدخال مبلغ صحيح');
      return;
    }

    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'PAY_SUPPLIER',
          supplierId: selectedSupplier.id,
          amount: Number(paymentAmount),
          notes: paymentNotes,
        }),
      });

      if (res.ok) {
        message.success(`تم سداد ${formatTL(Number(paymentAmount))} للمورد`);
        setPaySupplierModalOpen(false);
        setPaymentAmount('');
        setPaymentNotes('');
        loadAccounts();
      }
    } catch {
      message.error('فشل في تسجيل دفعة المورد');
    }
  };

  const totalCustomerDebt = customers.reduce((sum, c) => sum + c.totalDebt, 0);
  const totalSupplierDebt = suppliers.reduce((sum, s) => sum + s.totalDebt, 0);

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
              account_balance_wallet
            </span>
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>الحسابات والديون (Cari Hesaplar)</h1>
          </div>
          <p style={{ margin: '4px 0 0 0', color: 'var(--color-on-surface-variant)', fontSize: '14px' }}>
            إدارة دفتر جيران الحي ومستحقات الموردين وموازنة الذمم بسهولة تامة.
          </p>
        </div>

        <Button
          type="primary"
          size="large"
          icon={<span className="material-symbols-outlined" style={{ fontSize: '20px' }}>person_add</span>}
          onClick={() => setCustomerModalOpen(true)}
          style={{ height: '48px', padding: '0 24px', fontSize: '15px' }}
        >
          + إضافة عميل جديد
        </Button>
      </div>

      {/* Tabs: Customers & Suppliers */}
      <div
        style={{
          backgroundColor: 'var(--color-surface-container-lowest)',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid var(--color-surface-container)',
        }}
      >
        <Tabs
          defaultActiveKey="customers"
          items={[
            {
              key: 'customers',
              label: (
                <span style={{ fontSize: '15px', fontWeight: 600 }}>
                  ديون العملاء (دفتر الحي) • إجمالي: {formatTL(totalCustomerDebt)}
                </span>
              ),
              children: (
                <Table
                  dataSource={customers}
                  rowKey="id"
                  loading={loading}
                  columns={[
                    {
                      title: 'اسم الجار / العميل',
                      dataIndex: 'name',
                      render: (name: string, record: CustomerDTO) => (
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '15px' }}>{name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                            {record.phone || 'بدون هاتف'} • {record.address || 'حي الياسمين'}
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: 'نوع العميل',
                      dataIndex: 'type',
                      render: (type: string) => (
                        <Tag color={type === 'WHOLESALE' ? 'blue' : type === 'CONTRACTED' ? 'purple' : 'green'}>
                          {type === 'WHOLESALE' ? 'تاجر جملة' : type === 'CONTRACTED' ? 'متعاقد' : 'جار دائم'}
                        </Tag>
                      ),
                    },
                    {
                      title: 'المبلغ المتبقي (الآجل)',
                      dataIndex: 'totalDebt',
                      render: (debt: number) => (
                        <strong style={{ color: debt > 0 ? 'var(--color-error)' : 'var(--color-primary)', fontSize: '16px' }}>
                          {formatTL(debt)}
                        </strong>
                      ),
                    },
                    {
                      title: 'إجراءات',
                      key: 'actions',
                      render: (_: unknown, record: CustomerDTO) => (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <Button
                            type="primary"
                            size="small"
                            onClick={() => {
                              setSelectedCustomer(record);
                              setPaymentAmount(String(record.totalDebt));
                              setPayCustomerModalOpen(true);
                            }}
                            icon={<span className="material-symbols-outlined" style={{ fontSize: '16px' }}>price_check</span>}
                          >
                            تسجيل تسديد
                          </Button>
                        </div>
                      ),
                    },
                  ]}
                />
              ),
            },
            {
              key: 'suppliers',
              label: (
                <span style={{ fontSize: '15px', fontWeight: 600 }}>
                  مستحقات الموردين • إجمالي: {formatTL(totalSupplierDebt)}
                </span>
              ),
              children: (
                <Table
                  dataSource={suppliers}
                  rowKey="id"
                  loading={loading}
                  columns={[
                    {
                      title: 'المورد',
                      dataIndex: 'name',
                      render: (name: string, record: SupplierDTO) => (
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '15px' }}>{name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                            {record.companyName} • هاتف: {record.phone || '—'}
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: 'مستحقات المورد المؤجلة',
                      dataIndex: 'totalDebt',
                      render: (debt: number) => (
                        <strong style={{ color: 'var(--color-tertiary)', fontSize: '16px' }}>
                          {formatTL(debt)}
                        </strong>
                      ),
                    },
                    {
                      title: 'إجراءات',
                      key: 'actions',
                      render: (_: unknown, record: SupplierDTO) => (
                        <Button
                          size="small"
                          onClick={() => {
                            setSelectedSupplier(record);
                            setPaymentAmount(String(record.totalDebt));
                            setPaySupplierModalOpen(true);
                          }}
                          icon={<span className="material-symbols-outlined" style={{ fontSize: '16px' }}>payments</span>}
                        >
                          سداد للمورد
                        </Button>
                      ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </div>

      {/* Modal: New Customer */}
      <Modal
        title="إضافة عميل جديد لدفتر الحي"
        open={customerModalOpen}
        onOk={handleCreateCustomer}
        onCancel={() => setCustomerModalOpen(false)}
        okText="حفظ العميل"
        cancelText="إلغاء"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>اسم الجار / العميل</label>
            <Input placeholder="مثال: أبو فهد (فيلا 12)" value={custName} onChange={(e) => setCustName(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>رقم الهاتف</label>
            <Input placeholder="0501234567" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>العنوان / الشقة</label>
            <Input placeholder="العمارة المجاورة، شقة 4" value={custAddress} onChange={(e) => setCustAddress(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>نوع العميل</label>
            <Select
              style={{ width: '100%' }}
              value={custType}
              onChange={(val) => setCustType(val)}
              options={[
                { value: 'REGULAR', label: 'عميل عادي (جار بالحي)' },
                { value: 'WHOLESALE', label: 'عميل جملة' },
                { value: 'CONTRACTED', label: 'تاجر متعاقد' },
              ]}
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Collect Customer Payment */}
      <Modal
        title={`تسجيل تسديد من: ${selectedCustomer?.name || ''}`}
        open={payCustomerModalOpen}
        onOk={handleCollectCustomerPayment}
        onCancel={() => setPayCustomerModalOpen(false)}
        okText="تأكيد الاستلام"
        cancelText="إلغاء"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--color-surface-container-low)' }}>
            <span>الدين الحالي المتبقي: </span>
            <strong style={{ color: 'var(--color-error)' }}>{formatTL(selectedCustomer?.totalDebt || 0)}</strong>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>المبلغ المدفوع (TL)</label>
            <Input type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} prefix="TL" />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>ملاحظات</label>
            <Input placeholder="مثال: دفعة نقدية باليد" value={paymentNotes} onChange={(e) => setPaymentNotes(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* Modal: Pay Supplier */}
      <Modal
        title={`سداد مستحقات للمورد: ${selectedSupplier?.name || ''}`}
        open={paySupplierModalOpen}
        onOk={handlePaySupplier}
        onCancel={() => setPaySupplierModalOpen(false)}
        okText="تأكيد السداد"
        cancelText="إلغاء"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--color-surface-container-low)' }}>
            <span>إجمالي المستحق للمورد: </span>
            <strong style={{ color: 'var(--color-tertiary)' }}>{formatTL(selectedSupplier?.totalDebt || 0)}</strong>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>المبلغ المسدد (TL)</label>
            <Input type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} prefix="TL" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
