"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useDragScroll } from "@/hooks/useDragScroll";
import ScrollFade from "./ScrollFade";

export type TabItem = {
  id: string;
  label: string;
};

export interface TabsProps {
  items: TabItem[];
  defaultActiveId?: string;
  activeId?: string; // controlled active id
  onChange?: (id: string) => void;
  className?: string;
  variant?: "default" | "scroll-anchor" | "accordion";
  backgroundColor?: string;
  getItemInactiveBackgroundColor?: (item: TabItem) => string | undefined;
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function Tabs({
  items,
  defaultActiveId,
  activeId: controlledActiveId,
  onChange,
  className,
  variant = "default",
  backgroundColor,
  getItemInactiveBackgroundColor,
}: TabsProps) {
  const initial = useMemo(() => controlledActiveId ?? defaultActiveId ?? items[0]?.id ?? "", [controlledActiveId, defaultActiveId, items]);
  const isControlled = controlledActiveId !== undefined;
  const [uncontrolledActive, setUncontrolledActive] = useState<string>(initial);
  const activeId = isControlled ? (controlledActiveId as string) : uncontrolledActive;
  const listRef = useDragScroll<HTMLDivElement>();
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isControlled) {
      setUncontrolledActive((prev) => (prev || initial));
    }
  }, [initial, isControlled]);

  useEffect(() => {
    // Scroll suave para asegurar que el tab activo esté a la vista en mobile
    if (!listRef.current || !activeBtnRef.current) return;
    const container = listRef.current;
    const btn = activeBtnRef.current;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    if (bRect.left < cRect.left || bRect.right > cRect.right) {
      const delta = bRect.left < cRect.left
        ? container.scrollLeft + (bRect.left - cRect.left) - 16
        : container.scrollLeft + (bRect.right - cRect.right) + 16;
      container.scrollTo({ left: delta, behavior: "smooth" });
    }
  }, [activeId, listRef]);

  const handleChange = (id: string) => {
    if (!isControlled) setUncontrolledActive(id);
    onChange?.(id);
    
    // Si es modo scroll-anchor, hacer scroll al elemento
    if (variant === "scroll-anchor") {
      const element = document.getElementById(id);
      if (element) {
        // Calcular offset según viewport (mobile: solo header, desktop: header + preheader)
        // const isMobile = window.innerWidth < 1024;
        const headerEl = document.querySelector("header") as HTMLElement | null;
        const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 72;
        const tabsHeight = listRef.current ? listRef.current.getBoundingClientRect().height : 48;
        const headerOffset = Math.round(headerHeight + tabsHeight + 8);
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    }
  };

  if (variant === "accordion") {
    return (
      <div className={classNames("w-full", className)}>
        <ScrollFade scrollRef={listRef} color="white">
          <div
            ref={listRef}
            role="tablist"
            aria-label="Tabs"
            className="w-full overflow-x-auto scrollbar-hide drag-scroll"
          >
          <div className="flex">
            {items.map((it) => {
              const isActive = it.id === activeId;
              const inactiveBg = getItemInactiveBackgroundColor?.(it) ?? backgroundColor;
              const basePrimaryClasses = "inline-flex items-center font-bold whitespace-nowrap transition-colors border-b-5 rounded-none cursor-pointer text-lg";
              const sizePrimaryClasses = "py-4 px-6";
              return (
                <button
                  key={it.id}
                  role="tab"
                  id={`tab-${it.id}`}
                  ref={isActive ? activeBtnRef : undefined}
                  className={classNames(
                    basePrimaryClasses,
                    sizePrimaryClasses,
                    "flex-shrink-0 h-[56px]",
                    isActive
                      ? "bg-verde-master-medium-500 text-white border-verde-master-bright-500"
                      : classNames(
                          inactiveBg ? "" : "bg-[#FCFCFC]",
                          "text-verde-master-medium-900 border-transparent"
                        )
                  )}
                  style={!isActive && inactiveBg ? { backgroundColor: inactiveBg } : undefined}
                  onClick={() => handleChange(it.id)}
                >
                  {it.label}
                </button>
              );
            })}
            </div>
          </div>
        </ScrollFade>
      </div>
    );
  }

  return (
    <section className={classNames("w-full", className)}>
      {/* Barra superior con fondo y contenedor centrado */}
      <div className="w-full max-w-content mx-auto">
        <div
          className={classNames(
            "lg:w-fit max-w-full lg:rounded-br-[32px] lg:px-10",
            backgroundColor ? "" : "bg-verde-profesional-500"
          )}
          style={backgroundColor ? { backgroundColor } : undefined}
        >
            <div
                ref={listRef}
                role="tablist"
                aria-label="Tabs"
                className={classNames(
                  "relative flex items-stretch gap-2 overflow-x-auto scrollbar-hide drag-scroll px-0 py-0 lg:px-0",
                  "scroll-smooth snap-x snap-mandatory"
                )}
              >
              {items.map((it) => {
                const isActive = it.id === activeId;
                return (
                  <button
                    key={it.id}
                    role="tab"
                    id={`tab-${it.id}`}
                    ref={isActive ? activeBtnRef : undefined}
                    className={classNames(
                      "cursor-pointer snap-start w-fit px-[26px] py-4 inline-flex items-center font-bold transition-colors duration-300",
                      "text-base lg:text-xl whitespace-nowrap",
                      isActive
                        ? "bg-white text-verde-master-dark-900 border-b-4 border-verde-master-dark-500"
                        : classNames(
                            backgroundColor ? "bg-transparent" : "bg-verde-profesional-500",
                            "text-verde-master-dark-900/80 hover:text-verde-master-dark-900 border-b-4 border-transparent"
                          ),
                      // No rounded corners per spec
                      "rounded-none"
                    )}
                    onClick={() => handleChange(it.id)}
                  >
                    {it.label}
                  </button>
                );
              })}
              </div>
          {/* Línea inferior en desktop como indicador */}
          <div className="hidden lg:block" />
        </div>
      </div>
    </section>
  );
}
