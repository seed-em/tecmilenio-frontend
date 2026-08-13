"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackPageView } from "@/lib/analytics";

const HEADER_OFFSET_PX = 130;

const scrollToHashTarget = (hash: string) => {
  if (typeof window === "undefined") return;
  const id = String(hash || "").replace(/^#/, "").trim();
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
};

const scheduleHashScrollFix = () => {
  if (typeof window === "undefined") return () => {};
  const delays = [0, 100, 300, 800];
  const timers: number[] = [];

  delays.forEach((ms) => {
    timers.push(
      window.setTimeout(() => {
        scrollToHashTarget(window.location.hash);
      }, ms)
    );
  });

  return () => {
    timers.forEach((t) => window.clearTimeout(t));
  };
};

export default function NavigationTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname) return;
    const qs = searchParams?.toString();
    const current = qs ? `${pathname}?${qs}` : pathname;

    try {
      const last = sessionStorage.getItem("tm-current-path");
      if (last && last !== current) {
        sessionStorage.setItem("tm-prev-path", last);
      }
      sessionStorage.setItem("tm-current-path", current);
    } catch {
      // ignore
    }

    trackPageView(current);
  }, [pathname, searchParams]);

  useEffect(() => {
    const run = () => scheduleHashScrollFix();

    // Run after navigation/render so the element exists in the DOM.
    const cancel = scheduleHashScrollFix();

    window.addEventListener("hashchange", run);
    return () => {
      cancel();
      window.removeEventListener("hashchange", run);
    };
  }, [pathname, searchParams]);

  return null;
}
