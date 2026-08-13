"use client";

import { useEffect, useMemo } from "react";
import "./globals.css";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const lang = useMemo<"es" | "en">(() => {
    try {
      const seg = (typeof window !== "undefined" ? window.location.pathname.split("/")[1] : "")?.toLowerCase();
      return seg === "en" ? "en" : "es";
    } catch {
      return "es";
    }
  }, []);

  useEffect(() => {
    // Keep for debugging in dev without breaking UI
    console.error(error);
  }, [error]);

  const title = "Error 500";
  const message =
    lang === "en"
      ? "We had a problem. We’re working to fix it."
      : "Tuvimos un problema.\nEstamos trabajando en\nsolucionarlo.";

  return (
    <html lang={lang}>
      <body className="antialiased">
        <main className="w-full h-dvh">
          <section className="w-full h-full">
            <div className="w-full h-full max-w-content mx-auto px-4 lg:px-10 py-10 lg:py-16 flex justify-center items-center">
              <div className="max-w-[740px]">
                <h1 className="text-verde-master-medium-500 font-extrabold leading-tight text-[56px] md:text-[72px]">
                  {title}
                </h1>
                <p className="text-verde-master-medium-500 font-bold leading-tight text-[32px] md:text-[48px] whitespace-pre-line mt-4">
                  {message}
                </p>
              </div>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
