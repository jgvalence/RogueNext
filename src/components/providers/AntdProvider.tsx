"use client";

import type { ReactNode } from "react";
import { App as AntdApp, ConfigProvider } from "antd";
import { AntdStyleRegistry } from "./AntdStyleRegistry";
import { rogueAntdTheme } from "@/lib/design-system/antd-theme";

interface AntdProviderProps {
  children: ReactNode;
}

export function AntdProvider({ children }: AntdProviderProps) {
  return (
    <AntdStyleRegistry>
      <ConfigProvider theme={rogueAntdTheme}>
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </AntdStyleRegistry>
  );
}
