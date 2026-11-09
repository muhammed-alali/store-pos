import type { Metadata } from 'next';
import { AntdProvider } from '@/components/common/AntdProvider';
import '@/styles/globals.scss';

export const metadata: Metadata = {
  title: 'بقالة البركة - Store POS',
  description: 'نظام إدارة بقالة الحي البسيط والموثوق',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  );
}
