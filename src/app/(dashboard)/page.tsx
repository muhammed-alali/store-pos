"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Table, Modal, Input, message } from "antd";
import { MetricCard } from "@/components/common/MetricCard";
import { formatTL } from "@/utils/formatCurrency";
import { DashboardSummary } from "@/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch {
      message.error("تعذر تحميل بيانات لوحة التحكم");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateExpense = async () => {
    if (!expenseName || !expenseAmount) {
      message.warning("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    try {
      const res = await fetch("/api/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_EXPENSE",
          name: expenseName,
          amount: Number(expenseAmount),
          category: "مصروفات عامة",
        }),
      });
      if (res.ok) {
        message.success("تم تسجيل المصروف بنجاح");
        setExpenseModalOpen(false);
        setExpenseName("");
        setExpenseAmount("");
        loadData();
      }
    } catch {
      message.error("حدث خطأ أثناء حفظ المصروف");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Welcome Banner with Quick Actions */}
      <div
        style={{
          backgroundColor: "var(--color-surface-container-lowest)",
          padding: "24px",
          borderRadius: "16px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          border: "1px solid var(--color-surface-container)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "14px",
              backgroundColor: "var(--color-primary-fixed)",
              color: "var(--color-on-primary-fixed-variant)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "32px" }}
            >
              storefront
            </span>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h1
                style={{
                  fontSize: "22px",
                  fontWeight: 700,
                  margin: 0,
                  color: "var(--color-on-surface)",
                }}
              >
                صباح الخير والبركة يا أبا أحمد!
              </h1>
              <span
                style={{
                  fontSize: "12px",
                  backgroundColor: "rgba(0, 105, 72, 0.1)",
                  color: "var(--color-primary)",
                  padding: "2px 10px",
                  borderRadius: "9999px",
                  fontWeight: 600,
                }}
              >
                يوم موفق
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                color: "var(--color-on-surface-variant)",
                marginTop: "4px",
              }}
            >
              نظرة عامة على مبيعات اليوم، حالة الصندوق، والديون المستحقة.
            </p>
          </div>
        </div>

        {/* 4 Quick Actions */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Link href="/pos">
            <Button
              type="primary"
              size="large"
              icon={
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "20px" }}
                >
                  point_of_sale
                </span>
              }
              style={{ height: "48px", padding: "0 24px", fontSize: "15px" }}
            >
              + بيع جديد (الكاشير)
            </Button>
          </Link>

          <Link href="/inventory">
            <Button
              size="large"
              icon={
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "20px", color: "var(--color-primary)" }}
                >
                  add_box
                </span>
              }
              style={{ height: "48px", fontSize: "15px" }}
            >
              + إضافة منتج
            </Button>
          </Link>

          <Button
            size="large"
            icon={
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "20px", color: "var(--color-secondary)" }}
              >
                receipt_long
              </span>
            }
            onClick={() => setExpenseModalOpen(true)}
            style={{ height: "48px", fontSize: "15px" }}
          >
            + تسجيل مصروف
          </Button>

          <Link href="/accounts">
            <Button
              size="large"
              icon={
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "20px", color: "var(--color-tertiary)" }}
                >
                  payments
                </span>
              }
              style={{ height: "48px", fontSize: "15px" }}
            >
              تحصيل دفعة عميل
            </Button>
          </Link>
        </div>
      </div>

      {/* Bento Grid: 5 Essential Metrics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
        }}
      >
        <MetricCard
          title="مبيعات اليوم الإجمالية"
          value={data?.todaySales ? formatTL(data.todaySales) : "0.00 TL"}
          currency=""
          icon="shopping_cart"
          iconColor="var(--color-primary)"
          iconBg="var(--color-primary-fixed)"
          footerText="تشمل النقدي والبطاقة والآجل"
          footerBadge="مباشر"
        />

        <MetricCard
          title="النقد المستلم بالصندوق"
          value={data?.cashReceived ? formatTL(data.cashReceived) : "0.00 TL"}
          currency=""
          icon="payments"
          iconColor="var(--color-secondary)"
          iconBg="var(--color-secondary-fixed)"
          footerText="المقبوض الفعلي بالكاش"
          footerBadge="مطابق"
          footerBadgeColor="var(--color-secondary)"
        />

        <MetricCard
          title="مبيعات الآجل (الدفتر)"
          value={data?.creditSales ? formatTL(data.creditSales) : "0.00 TL"}
          currency=""
          icon="assignment_ind"
          iconColor="var(--color-tertiary)"
          iconBg="var(--color-tertiary-fixed)"
          footerText="مسجلة على حساب الجيران"
          footerBadge="مؤجل"
          footerBadgeColor="var(--color-tertiary)"
        />

        <MetricCard
          title="إجمالي ديون العملاء"
          value={data?.customerDebts ? formatTL(data.customerDebts) : "0.00 TL"}
          currency=""
          icon="contacts"
          iconColor="var(--color-error)"
          iconBg="var(--color-error-container)"
          footerText="لدى جيران الحي"
          footerBadge="تحصيل مستمر"
          footerBadgeColor="var(--color-error)"
        />

        <MetricCard
          title="مستحقات الموردين"
          value={data?.supplierDebts ? formatTL(data.supplierDebts) : "0.00 TL"}
          currency=""
          icon="local_shipping"
          iconColor="var(--color-tertiary)"
          iconBg="var(--color-surface-container-high)"
          footerText="لشركات الألبان والمواد"
          footerBadge="خلال أيام"
        />
      </div>

      {/* Split Section: Recent Transactions & Low Stock Alerts */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Recent Transactions */}
        <div
          style={{
            backgroundColor: "var(--color-surface-container-lowest)",
            padding: "20px",
            borderRadius: "16px",
            border: "1px solid var(--color-surface-container)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                className="material-symbols-outlined"
                style={{ color: "var(--color-primary)" }}
              >
                receipt
              </span>
              <h2 style={{ fontSize: "17px", fontWeight: 700, margin: 0 }}>
                آخر الفواتير والعمليات
              </h2>
            </div>
            <Link
              href="/pos"
              style={{
                fontSize: "13px",
                color: "var(--color-secondary)",
                fontWeight: 600,
              }}
            >
              عرض الكل في الكاشير ←
            </Link>
          </div>

          <Table
            dataSource={data?.recentSales || []}
            rowKey="id"
            pagination={false}
            size="small"
            columns={[
              {
                title: "رقم الفاتورة",
                dataIndex: "invoiceNumber",
                render: (val: string) => (
                  <span style={{ fontWeight: 600, fontFamily: "monospace" }}>
                    {val}
                  </span>
                ),
              },
              {
                title: "العميل",
                dataIndex: "customerName",
                render: (val: string | null) => val || "زبون عام (نقدي)",
              },
              {
                title: "الإجمالي",
                dataIndex: "totalAmount",
                render: (val: number) => (
                  <span style={{ fontWeight: 700 }}>{formatTL(val)}</span>
                ),
              },
              {
                title: "الآجل",
                dataIndex: "creditAmount",
                render: (val: number) =>
                  val > 0 ? (
                    <span
                      style={{
                        color: "var(--color-tertiary)",
                        fontWeight: 600,
                      }}
                    >
                      {formatTL(val)}
                    </span>
                  ) : (
                    <span style={{ color: "var(--color-on-surface-variant)" }}>
                      —
                    </span>
                  ),
              },
            ]}
          />
        </div>

        {/* Low Stock Alerts */}
        <div
          style={{
            backgroundColor: "var(--color-surface-container-lowest)",
            padding: "20px",
            borderRadius: "16px",
            border: "1px solid var(--color-surface-container)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                className="material-symbols-outlined"
                style={{ color: "var(--color-tertiary)" }}
              >
                warning
              </span>
              <h2 style={{ fontSize: "17px", fontWeight: 700, margin: 0 }}>
                تنبيهات انخفاض المخزون
              </h2>
            </div>
            <Link
              href="/inventory"
              style={{
                fontSize: "13px",
                color: "var(--color-secondary)",
                fontWeight: 600,
              }}
            >
              إدارة المخزون والرفوف ←
            </Link>
          </div>

          {data?.lowStockItems && data.lowStockItems.length > 0 ? (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {data.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    borderRadius: "8px",
                    backgroundColor: "var(--color-surface-container-low)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{
                        color: "var(--color-tertiary)",
                        fontSize: "20px",
                      }}
                    >
                      inventory_2
                    </span>
                    <span style={{ fontWeight: 600 }}>{item.name}</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        color: "var(--color-on-surface-variant)",
                      }}
                    >
                      المتبقي:{" "}
                      <strong style={{ color: "var(--color-error)" }}>
                        {item.currentStock}
                      </strong>{" "}
                      (الحد الأدنى: {item.minStock})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "32px 16px",
                color: "var(--color-on-surface-variant)",
                fontSize: "14px",
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: "36px",
                  color: "var(--color-primary)",
                  display: "block",
                  marginBottom: "8px",
                }}
              >
                check_circle
              </span>
              جميع المنتجات متوفرة بمستويات آمنة على الرفوف
            </div>
          )}
        </div>
      </div>

      {/* Modal: Quick Expense */}
      <Modal
        title="تسجيل مصروف يومي من الصندوق"
        open={expenseModalOpen}
        onOk={handleCreateExpense}
        onCancel={() => setExpenseModalOpen(false)}
        okText="حفظ المصروف"
        cancelText="إلغاء"
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            marginTop: "16px",
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              بيان المصروف (الاسم)
            </label>
            <Input
              placeholder="مثال: أكياس تعبئة، فواتير ماء، وجبة خفيفة"
              value={expenseName}
              onChange={(e) => setExpenseName(e.target.value)}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              المبلغ (TL)
            </label>
            <Input
              type="number"
              placeholder="0.00"
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              prefix="TL"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
