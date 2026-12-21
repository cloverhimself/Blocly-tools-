"use client";

import { type ReactNode } from "react";
import { I18nProvider } from "../src/lib/i18n";
import { OfflineToolsProvider } from "../src/components/OfflineTools";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <OfflineToolsProvider>{children}</OfflineToolsProvider>
    </I18nProvider>
  );
}
