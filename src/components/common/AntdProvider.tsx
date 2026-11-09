'use client';

import React from 'react';
import { ConfigProvider, App } from 'antd';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import arEG from 'antd/locale/ar_EG';

export function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider
        direction="rtl"
        locale={arEG}
        theme={{
          token: {
            fontFamily: 'IBM Plex Sans, -apple-system, sans-serif',
            colorPrimary: '#006948',
            colorSuccess: '#006948',
            colorWarning: '#825100',
            colorError: '#ba1a1a',
            colorInfo: '#006398',
            colorBgBase: '#f8f9ff',
            colorTextBase: '#0b1c30',
            borderRadius: 8,
            controlHeight: 44,
          },
          components: {
            Button: {
              controlHeight: 46,
              borderRadius: 8,
              fontWeight: 600,
            },
            Input: {
              controlHeight: 46,
              borderRadius: 8,
            },
            Select: {
              controlHeight: 46,
              borderRadius: 8,
            },
            Card: {
              borderRadiusLG: 12,
            },
            Table: {
              borderRadiusLG: 12,
              headerBg: '#eff4ff',
              headerColor: '#0b1c30',
            },
          },
        }}
      >
        <App>{children}</App>
      </ConfigProvider>
    </AntdRegistry>
  );
}
