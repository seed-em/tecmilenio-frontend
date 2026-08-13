"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGeoLocale, type Locale } from "./useGeoLocale";

export type ResourceState<T> = {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  locale: Locale;
  ready: boolean;
};

/**
 * Generic hook to fetch a resource that depends on locale.
 * - Waits for useGeoLocale.ready
 * - Includes locale in deps
 * - Provides refetch and stable states
 */
export function useLocaleResource<T>(key: string, fetcher: (lang: Locale) => Promise<T>, options?: { immediate?: boolean }): ResourceState<T> {
  const { locale, ready } = useGeoLocale();
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!!(options?.immediate ?? true));
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const doFetch = useCallback(async () => {
    if (!ready) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current(locale);
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }, [locale, ready]);

  useEffect(() => {
    if (options?.immediate === false) return;
    doFetch().catch(() => {
      // noop
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, ready, key]);

  return useMemo(() => ({ data, isLoading, error, refetch: doFetch, locale, ready }), [data, isLoading, error, doFetch, locale, ready]);
}
