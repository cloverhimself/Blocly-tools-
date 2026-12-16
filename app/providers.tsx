"use client";

import { type ReactNode, useEffect } from "react";
import { I18nProvider } from "../src/lib/i18n";

function CacheCleanup() {
  useEffect(() => {
    const cleanup = async () => {
      try {
        if ("serviceWorker" in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          await Promise.all(registrations.map((registration) => registration.unregister()));
        }

        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((key) => caches.delete(key)));
        }
      } catch {
        // Cache cleanup is best-effort and should never block the app.
      }
    };

    cleanup();
  }, []);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <CacheCleanup />
      {children}
    </I18nProvider>
  );
}
