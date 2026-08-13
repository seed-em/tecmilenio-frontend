"use client";

import { useEffect, useMemo, useState } from "react";
import { useGeoLocaleContext } from "./GeoLocaleProvider";

export type Locale = "es" | "en";

function countryToLocale(cc: string | undefined): Locale | null {
  if (!cc) return null;
  const enCountries = ["US", "CA", "GB", "UK", "IE", "AU", "NZ"]; // basic mapping
  if (enCountries.includes(cc.toUpperCase())) return "en";
  return "es";
}

// Core hook with geolocation + storage logic. Used ONLY by Provider.
export function useGeoLocaleCore(initial?: Locale) {
  const [locale, _setLocale] = useState<Locale>(initial ?? "es");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const seg = typeof window !== "undefined" ? (window.location.pathname.split('/')[1] || '').toLowerCase() : '';
      if (seg === 'en' || seg === 'es') {
        setLocale(seg as Locale);
        setReady(true);
        return;
      }
    } catch {}
    try {
      const cached = typeof window !== "undefined" ? localStorage.getItem("geo-locale") : null;
      if (cached === "en" || cached === "es") {
        setLocale(cached);
        setReady(true);
        return;
      }
    } catch {}

    const browserLang = typeof navigator !== "undefined" ? navigator.language : "es";
    if (browserLang && browserLang.toLowerCase().startsWith("en")) {
      setLocale("en");
    }

    (async () => {
      try {
        const res = await fetch("https://ipapi.co/json/", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const cc: string | undefined = data?.country_code;
        const loc = countryToLocale(cc) ?? (browserLang.startsWith("en") ? "en" : "es");
        setLocale(loc);
        try { localStorage.setItem("geo-locale", loc); } catch {}
      } catch {
        // network fail => keep current locale
      } finally {
        setReady(true);
      }
    })();
    // if no async change happens, ensure ready after tick
    const t = setTimeout(() => setReady(true), 0);

    // Sync listeners across app and tabs
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'geo-locale') {
        const v = e.newValue === 'en' ? 'en' : e.newValue === 'es' ? 'es' : null;
        if (v) _setLocale((prev) => (v !== prev ? v : prev));
      }
    };
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<Locale>).detail;
      const v: Locale | null = detail === 'en' ? 'en' : detail === 'es' ? 'es' : null;
      if (v) _setLocale((prev) => (v !== prev ? v : prev));
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', onStorage);
      window.addEventListener('geo-locale-change', onCustom as EventListener);
    }

    return () => {
      clearTimeout(t);
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener('geo-locale-change', onCustom as EventListener);
      }
    };
  }, []);

  const t = useMemo(() => {
    return (key: string, fallback?: string) => fallback ?? key;
  }, []);

  const setLocale = (next: Locale) => {
    _setLocale(next);
    try { localStorage.setItem('geo-locale', next); } catch {}
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('geo-locale-change', { detail: next }));
    }
  };

  return { locale, setLocale, t, ready };
}

// Public hook for components: must be used under GeoLocaleProvider
export function useGeoLocale() {
  const ctx = useGeoLocaleContext?.();
  if (!ctx) {
    return { locale: 'es' as Locale, ready: true, setLocale: () => {}, t: (k: string, f?: string) => f ?? k };
  }
  return ctx;
}
