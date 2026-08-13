"use client";

import { useCallback, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

interface UseTurnstileOptions {
  /** The Turnstile action name, e.g. "submit-planning-form" */
  action: string;
  /** Timeout in ms to wait for the Turnstile callback before giving up. Default: 8000 */
  timeoutMs?: number;
  /** Turnstile widget execution mode. Use 'render' for visible widget. */
  execution?: "render" | "execute";
  /** Turnstile widget appearance. Use 'always' for visible widget. */
  appearance?: "always" | "interaction-only";
  /** Turnstile widget size. */
  size?: "normal" | "compact";
}

interface UseTurnstileReturn {
  /** Call this to get a fresh Turnstile token. Resets + executes the widget each time. */
  getToken: () => Promise<string>;
  /** Call this to clear the current token (e.g. on form reset). */
  resetToken: () => void;
  /** Latest successful Turnstile token. Empty/null means not validated/expired/errored. */
  token: string | null;
  /**
   * Render this component in your JSX. It must be **always mounted** (not inside
   * conditional rendering) so the ref stays valid across form steps.
   */
  TurnstileWidget: React.ReactNode;
}

/**
 * Generic hook that encapsulates Cloudflare Turnstile logic for any form.
 *
 * Solves the following problems present in inline implementations:
 * 1. **Stale closure over `turnstileToken` state** – The old `setTimeout` fallback
 *    captured a stale `turnstileToken` via the `useCallback` dependency, so after
 *    the token was consumed or expired the fallback resolved with `''`.
 * 2. **Double-resolve race condition** – Both `onSuccess` and the `setTimeout`
 *    could resolve the same promise. We now track resolution with a `settled` flag.
 * 3. **Missing `onError` handler** – If the widget errored, the promise just hung
 *    until the timeout and then resolved with an empty/stale token.
 *
 * Usage:
 * ```tsx
 * const { getToken, resetToken, TurnstileWidget } = useTurnstile({
 *   action: "submit-my-form",
 * });
 *
 * // In your submit handler:
 * const token = await getToken();
 *
 * // In your reset handler:
 * resetToken();
 *
 * // In your JSX (always mounted, outside conditional rendering):
 * {TurnstileWidget}
 * ```
 */
export function useTurnstile({
  action,
  timeoutMs = 8000,
  execution = "render",
  appearance = "always",
  size = "normal",
}: UseTurnstileOptions): UseTurnstileReturn {
  const turnstileRef = useRef<TurnstileInstance | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const promiseRef = useRef<{
    resolve: (token: string) => void;
    reject: (reason?: unknown) => void;
    settled: boolean;
  } | null>(null);
  const latestTokenRef = useRef<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Update the ref so callbacks never read stale values.
  const updateToken = useCallback((token: string | null) => {
    latestTokenRef.current = token;
    setToken(token);
  }, []);

  const handleSuccess = useCallback(
    (token: string) => {
      updateToken(token);
      clearPendingTimeout();
      const pending = promiseRef.current;
      if (pending && !pending.settled) {
        pending.settled = true;
        pending.resolve(token);
      }
      promiseRef.current = null;
    },
    [clearPendingTimeout, updateToken],
  );

  const handleExpire = useCallback(() => {
    updateToken(null);
    clearPendingTimeout();
    const pending = promiseRef.current;
    if (pending && !pending.settled) {
      pending.settled = true;
      pending.resolve(""); // resolve empty so callers can check `if (!token)`
    }
    promiseRef.current = null;
  }, [clearPendingTimeout, updateToken]);

  const handleError = useCallback(() => {
    updateToken(null);
    clearPendingTimeout();
    const pending = promiseRef.current;
    if (pending && !pending.settled) {
      pending.settled = true;
      pending.resolve(""); // resolve empty – callers treat empty as failure
    }
    promiseRef.current = null;
  }, [clearPendingTimeout, updateToken]);

  /**
   * Request a fresh Turnstile token.
   * - If the widget ref is unavailable (unmounted), resolves with the last
   *   known token (or empty string).
   * - Otherwise resets + executes the widget and waits for the `onSuccess`
   *   callback, with a timeout safety net.
   */
  const getToken = useCallback((): Promise<string> => {
    return new Promise<string>((resolve) => {
      if (!turnstileRef.current) {
        // Widget not mounted – best-effort fallback
        resolve(latestTokenRef.current || "");
        return;
      }

      if (latestTokenRef.current) {
        resolve(latestTokenRef.current);
        return;
      }

      // If there's still a pending promise that hasn't settled, settle it so the
      // previous caller is never left awaiting forever (e.g. double submit).
      const previous = promiseRef.current;
      if (previous && !previous.settled) {
        previous.settled = true;
        previous.resolve("");
      }

      const entry = { resolve, reject: () => resolve(""), settled: false };
      promiseRef.current = entry;

      try {
        turnstileRef.current.reset();
        if (execution === "execute") {
          turnstileRef.current.execute();
        }
      } catch {
        // If reset/execute throws (e.g. widget in bad state), resolve empty.
        if (!entry.settled) {
          entry.settled = true;
          resolve("");
        }
        promiseRef.current = null;
        return;
      }

      // Safety-net timeout: if neither onSuccess, onExpire, nor onError fire
      // within the timeout window, resolve empty so the caller isn't stuck.
      const timeoutId = setTimeout(() => {
        if (!entry.settled) {
          entry.settled = true;
          resolve("");
        }
        if (promiseRef.current === entry) {
          promiseRef.current = null;
        }
      }, timeoutMs);

      timeoutRef.current = timeoutId;
    });
  }, [execution, timeoutMs]);

  const resetToken = useCallback(() => {
    updateToken(null);
    clearPendingTimeout();
    // Also settle any pending promise so no caller stays awaiting forever.
    const pending = promiseRef.current;
    if (pending && !pending.settled) {
      pending.settled = true;
      pending.resolve("");
    }
    promiseRef.current = null;
  }, [clearPendingTimeout, updateToken]);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  if (!siteKey && process.env.NODE_ENV !== "production") {
    console.warn(
      "[useTurnstile] Missing NEXT_PUBLIC_TURNSTILE_SITE_KEY: the widget cannot issue tokens.",
    );
  }

  const TurnstileWidget = (
    <Turnstile
      ref={turnstileRef}
      siteKey={siteKey}
      options={{
        action,
        execution,
        appearance,
        size,
      }}
      onSuccess={handleSuccess}
      onExpire={handleExpire}
      onError={handleError}
    />
  );

  return { getToken, resetToken, token, TurnstileWidget };
}
