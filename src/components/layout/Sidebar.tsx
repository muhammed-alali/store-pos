"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import styles from "./Sidebar.module.scss";

interface NavItem {
  key: string;
  label: string;
  sublabel: string;
  href: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    key: "dashboard",
    label: "الرئيسية",
    sublabel: "Genel Bakış",
    href: "/",
    icon: "home",
  },
  {
    key: "pos",
    label: "الكاشير والمبيعات",
    sublabel: "Satış / POS",
    href: "/pos",
    icon: "shopping_cart",
  },
  {
    key: "inventory",
    label: "المنتجات والمخزون",
    sublabel: "Ürünler ve Stok",
    href: "/inventory",
    icon: "inventory_2",
  },
  {
    key: "accounts",
    label: "الحسابات والديون",
    sublabel: "Cari Hesaplar",
    href: "/accounts",
    icon: "account_balance_wallet",
  },
  {
    key: "finance",
    label: "الكاشا والمصاريف",
    sublabel: "Kasa ve Giderler",
    href: "/finance",
    icon: "payments",
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div>
        <div className={styles.brandSection}>
          <div className={styles.brandAvatar}>ب</div>
          <div className={styles.brandInfo}>
            <span className={styles.brandTitle}>بقالة البركة</span>
            <span className={styles.brandSubtitle}>
              نظام إدارة بقالة • Store-POS
            </span>
          </div>
        </div>

        <nav className={styles.navContainer}>
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.key}
                href={item.href}
                className={clsx(
                  styles.navItem,
                  isActive && styles.navItemActive,
                )}
              >
                <span
                  className={clsx("material-symbols-outlined", styles.navIcon)}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className={styles.bottomSection}>
        <div className={styles.cashierCard}>
          <div className={styles.cashierRow}>
            <div className={styles.cashierStatus}>
              <span className={styles.statusDot} />
              <span>أبو أحمد (الكاشير)</span>
            </div>
            <span className={styles.shiftBadge}>نشط الآن</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
