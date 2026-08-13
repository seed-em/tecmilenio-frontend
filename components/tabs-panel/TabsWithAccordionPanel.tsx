"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useDragScroll } from "@/hooks/useDragScroll";
import { useTabScroll } from "@/hooks/useTabScroll";
import ScrollFade from "@/components/ui/ScrollFade";
import { TabButtons } from "./TabButtons";
import type { ButtonSegment } from "@/components/ui/Button";
import { addTargetBlankToExternalLinks } from "@/helpers/htmlContent";
import SafeHtml from "@/components/ui/SafeHtml";

export type AccordionTabButtonConfig = {
  text: string;
  href?: string;
  download?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  segment?: ButtonSegment;
};

export type AccordionPanelItem = {
  id: string;
  title: string;
  content: string;
  defaultOpen?: boolean;
  primaryButton?: AccordionTabButtonConfig;
  secondaryButton?: AccordionTabButtonConfig;
};

export type AccordionPrimaryTab = {
  id: string;
  label: string;
  accordionItems: AccordionPanelItem[];
};

export interface TabsWithAccordionPanelProps {
  title?: string;
  subtitle?: string;
  tabs: AccordionPrimaryTab[];
  allowMultiple?: boolean;
}

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function TabsWithAccordionPanel({
  title,
  subtitle,
  tabs,
  allowMultiple = false,
}: TabsWithAccordionPanelProps) {
  const [activePrimary, setActivePrimary] = useState<string>(tabs[0]?.id ?? "");
  const [openItems, setOpenItems] = useState<Set<string>>(() => {
    const defaults = new Set<string>();
    tabs[0]?.accordionItems.forEach((item) => {
      if (item.defaultOpen) defaults.add(item.id);
    });
    return defaults;
  });

  const primaryScrollRef = useDragScroll<HTMLDivElement>();
  const activePrimaryBtnRef = useRef<HTMLButtonElement | null>(null);

  const currentTab = useMemo(
    () => tabs.find((t) => t.id === activePrimary) ?? tabs[0],
    [tabs, activePrimary]
  );

  // Reset open items when switching primary tab, keeping defaultOpen items
  useEffect(() => {
    if (!currentTab) return;
    setOpenItems(() => {
      const defaults = new Set<string>();
      currentTab.accordionItems.forEach((item) => {
        if (item.defaultOpen) defaults.add(item.id);
      });
      return defaults;
    });
  }, [activePrimary, currentTab]);

  useTabScroll(primaryScrollRef, activePrimaryBtnRef, activePrimary);

  const toggleItem = (id: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (!allowMultiple) next.clear();
        next.add(id);
      }
      return next;
    });
  };

  if (!tabs.length) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto py-8 lg:py-12 px-4 lg:px-10">
        {title && (
          <h5 className="text-verde-master-dark-500 leading-tight px-4 lg:px-8 py-6">
            {title}
          </h5>
        )}

        {subtitle && (
          <p className="text-verde-master-medium-500 font-bold text-base lg:text-lg px-4 lg:px-8 pb-6">
            {subtitle}
          </p>
        )}

        {/* Primary tabs */}
        <ScrollFade scrollRef={primaryScrollRef} color="white">
          <div
            ref={primaryScrollRef}
            role="tablist"
            aria-label="Secciones"
            className="w-full overflow-x-auto scrollbar-hide drag-scroll"
          >
            <div className="flex">
              {tabs.map((tab) => {
                const isActive = tab.id === activePrimary;
                return (
                  <button
                    key={tab.id}
                    ref={isActive ? activePrimaryBtnRef : undefined}
                    role="tab"
                    aria-selected={isActive}
                    className={cx(
                      "inline-flex items-center font-bold whitespace-nowrap transition-colors border-b-[5px] rounded-none cursor-pointer text-lg",
                      "h-[56px] px-6 flex-shrink-0",
                      isActive
                        ? "bg-verde-master-medium-500 text-white border-verde-master-bright-500"
                        : "bg-[#FCFCFC] text-verde-master-medium-900 border-transparent hover:bg-verde-master-medium-50"
                    )}
                    onClick={() => setActivePrimary(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollFade>

        {/* Accordion items */}
        <div className="w-full bg-blanco">
          {(currentTab?.accordionItems ?? []).map((item) => {
            const isOpen = openItems.has(item.id);

            const accordionButtons = <TabButtons primaryButton={item.primaryButton} secondaryButton={item.secondaryButton} />;

            return (
              <div
                key={item.id}
                id={item.id}
                className="border-t-4 border-verde-master-dark-900 transition-all duration-300"
              >
                {/* Accordion header */}
                <div className={cx("relative", isOpen ? "bg-tono-grises-50" : "bg-blanco")}>
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="w-full cursor-pointer px-4 lg:px-8 py-6 pr-20 text-left transition-all duration-200"
                    aria-expanded={isOpen}
                    aria-controls={`accordion-content-${item.id}`}
                  >
                    <h4 className="text-verde-master-dark-500 max-w-[197px] lg:max-w-full pr-10 lg:pr-0">
                      {item.title}
                    </h4>
                  </button>

                  {/* Toggle icon */}
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={cx(
                      "absolute top-1/2 -translate-y-1/2 cursor-pointer right-6 lg:right-8 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-3 transition-all duration-300",
                      isOpen
                        ? "bg-verde-master-dark-500 border-verde-master-dark-500 text-blanco"
                        : "bg-blanco border-verde-master-dark-500 text-verde-master-dark-500"
                    )}
                    aria-label={isOpen ? "Cerrar" : "Abrir"}
                  >
                    <ArrowDownwardIcon
                      className={cx(
                        "text-[28px] transition-transform duration-500 ease-in-out",
                        isOpen ? "rotate-180" : "rotate-0"
                      )}
                    />
                  </button>
                </div>

                {/* Accordion content */}
                <div
                  id={`accordion-content-${item.id}`}
                  className={cx(
                    "transition-all duration-500 ease-in-out overflow-hidden",
                    isOpen
                      ? "max-h-[5000px] opacity-100"
                      : "max-h-0 opacity-0 pointer-events-none"
                  )}
                  aria-hidden={!isOpen}
                >
                  <div className="px-4 lg:px-8 pb-8 bg-tono-grises-50">
                    {item.content && (
                      <SafeHtml
                        as="div"
                        className="prose prose-sm max-w-none text-verde-master-dark-500 text-base tecmi-link tecmi-link-light"
                        style={{ fontFamily: "var(--font-mulish)" }}
                        html={addTargetBlankToExternalLinks(item.content)}
                      />
                    )}
                    {accordionButtons}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
