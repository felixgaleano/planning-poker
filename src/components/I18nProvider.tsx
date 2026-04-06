"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

import {
  DEFAULT_LOCALE,
  resolveLocale,
  storeLocale,
  translate,
  type SupportedLocale,
  type TranslationKey,
} from "@/lib/i18n";

type I18nContextValue = {
  locale: SupportedLocale;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  setLocale: (locale: SupportedLocale) => void;
};

const I18nContext = createContext<I18nContextValue | null>(null);

type I18nProviderProps = {
  children: ReactNode;
};

function subscribeToLocaleChange(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("languagechange", onStoreChange);
  window.addEventListener("planning-poker:locale-change", onStoreChange);

  return () => {
    window.removeEventListener("languagechange", onStoreChange);
    window.removeEventListener("planning-poker:locale-change", onStoreChange);
  };
}

function getLocaleSnapshot(): SupportedLocale {
  if (typeof navigator === "undefined") {
    return DEFAULT_LOCALE;
  }

  return resolveLocale(navigator.languages);
}

export function I18nProvider({ children }: I18nProviderProps) {
  const locale = useSyncExternalStore(subscribeToLocaleChange, getLocaleSnapshot, () => DEFAULT_LOCALE);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: (key, params) => translate(locale, key, params),
      setLocale: (nextLocale) => {
        storeLocale(nextLocale);
        window.dispatchEvent(new Event("planning-poker:locale-change"));
      },
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used within I18nProvider.");
  }

  return context;
}
