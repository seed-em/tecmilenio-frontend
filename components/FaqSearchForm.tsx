"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Button } from "@/components/ui";
import { trackSearch } from "@/lib/analytics";

export default function FaqSearchForm({
  placeholder = "Busca palabras clave",
  buttonText = "Busca en las preguntas frecuentes",
  className = "",
  value,
  onValueChange,
}: {
  placeholder?: string;
  buttonText?: string;
  className?: string;
  value?: string;
  onValueChange?: (next: string) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const qParam = (searchParams?.get("q") || "").trim();
  const initialQ = qParam;
  const [qState, setQState] = useState(initialQ);
  const q = typeof value === "string" ? value : qState;

  useEffect(() => {
    if (typeof value === "string") return;
    setQState(qParam);
  }, [qParam, value]);

  const onSubmit = (ev?: React.FormEvent) => {
    ev?.preventDefault();
    const nextQ = q.trim();
    if (nextQ) trackSearch({ search_term: nextQ, search_scope: "faq" });
    const sp = new URLSearchParams(searchParams?.toString() || "");
    if (nextQ) sp.set("q", nextQ);
    else sp.delete("q");
    const nextPath = pathname || "/";
    router.push(`${nextPath}${sp.toString() ? `?${sp.toString()}` : ""}`, { scroll: false });
  };

  const disabled = !q.trim();

  return (
    <section className={`w-full ${className}`.trim()}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="bg-verde-master-dark-500 rounded-tr-[32px] lg:rounded-tr-[56px] rounded-bl-[32px] lg:rounded-bl-[56px] py-8 lg:py-12 px-6 lg:px-[96px]">
          <form onSubmit={onSubmit} className="flex flex-col lg:flex-row gap-4 lg:gap-6 lg:items-center justify-center">
            <div className="relative flex-1 max-w-[588px] w-full">
              <input
                value={q}
                onChange={(e) => {
                  const next = e.target.value;
                  setQState(next);
                  onValueChange?.(next);
                }}
                placeholder={placeholder}
                className="w-full bg-blanco rounded-[8px] h-12 pl-4 pr-12 text-verde-master-dark-500"
                style={{ fontFamily: "var(--font-mulish)" }}
              />
              <Button
                type="submit"
                aria-label="Buscar"
                variant="primary"
                segment="view-more"
                size="medium"
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                textClassName="!px-0 !py-0 !bg-transparent !shadow-none"
                iconCircleClassName="!hidden"
                disabled={disabled}
              >
                <SearchIcon style={{ fontSize: 22 }} />
              </Button>
            </div>

            <Button
              type="submit"
              variant="primary"
              segment="default"
              size="large"
              focus="primary-a-dark"
              disabled={disabled}
              fullWidth
              iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
              className="lg:!w-auto !w-fit mx-auto lg:mx-0"
              textClassName="!text-left leading-tight !text-base py-3.5"
            >
              {buttonText}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
