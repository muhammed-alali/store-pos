import React from 'react';
import styles from './MetricCard.module.scss';

export interface MetricCardProps {
  title: string;
  value: string | number;
  currency?: string;
  icon: string;
  iconColor?: string;
  iconBg?: string;
  footerText?: string;
  footerBadge?: string;
  footerBadgeColor?: string;
}

export function MetricCard({
  title,
  value,
  currency = 'TL',
  icon,
  iconColor = 'var(--color-primary)',
  iconBg = 'var(--color-primary-fixed)',
  footerText,
  footerBadge,
  footerBadgeColor = 'var(--color-primary)',
}: MetricCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.topRow}>
        <div className={styles.textGroup}>
          <span className={styles.title}>{title}</span>
          <div className={styles.value}>
            <span>{value}</span>
            {currency && <span className={styles.currency}>{currency}</span>}
          </div>
        </div>

        <div className={styles.iconWrapper} style={{ backgroundColor: iconBg, color: iconColor }}>
          <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>
            {icon}
          </span>
        </div>
      </div>

      {(footerText || footerBadge) && (
        <div className={styles.bottomNote}>
          {footerText && <span>{footerText}</span>}
          {footerBadge && (
            <span style={{ color: footerBadgeColor, fontWeight: 600 }}>{footerBadge}</span>
          )}
        </div>
      )}
    </div>
  );
}
