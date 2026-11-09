"use client";

import React from "react";
import { useRouter } from "next/navigation";
import styles from "./Header.module.scss";

export function Header() {
  const router = useRouter();

  // Today formatted in Arabic
  const todayFormatted = new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const handleQuickSearch = () => {
    router.push("/pos");
  };

  return (
    <header className={styles.header}>
      <div className={styles.rightGroup}>
        <div className={styles.dateBadge}>
          <span
            className="material-symbols-outlined"
            style={{ color: "var(--color-primary)", fontSize: "20px" }}
          >
            calendar_today
          </span>
          <span>{todayFormatted}</span>
        </div>
      </div>

      <div className={styles.leftGroup}>
        <button
          type="button"
          className={styles.searchTrigger}
          onClick={handleQuickSearch}
          title="الانتقال إلى الكاشير والبحث"
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: "18px" }}
          >
            search
          </span>
          <span>بحث سريع بالباركود أو الاسم...</span>
          <span className={styles.kbd}>F2</span>
        </button>
      </div>
    </header>
  );
}
