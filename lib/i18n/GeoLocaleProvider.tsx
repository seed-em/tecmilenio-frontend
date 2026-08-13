"use client";

import React, { createContext, useContext, useMemo } from "react";
import { useGeoLocaleCore, type Locale } from "./useGeoLocale";

type GeoLocaleContextValue = {
  locale: Locale;
  ready: boolean;
  setLocale: (loc: Locale) => void;
  t: (key: string, fallback?: string) => string;
};

const GeoLocaleContext = createContext<GeoLocaleContextValue | null>(null);

export function GeoLocaleProvider({ children, initialLocale }: { children: React.ReactNode; initialLocale?: Locale }) {
  const { locale, ready, setLocale, t } = useGeoLocaleCore(initialLocale);
  const value = useMemo(() => ({ locale, ready, setLocale, t }), [locale, ready, setLocale, t]);
  return <GeoLocaleContext.Provider value={value}>{children}</GeoLocaleContext.Provider>;
}

export function useGeoLocaleContext() {
  return useContext(GeoLocaleContext);
}
