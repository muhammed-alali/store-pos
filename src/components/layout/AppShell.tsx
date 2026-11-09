'use client';

import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import styles from './AppShell.module.scss';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.shell}>
      <Sidebar />
      <Header />
      <main className={styles.mainContent}>{children}</main>
    </div>
  );
}
