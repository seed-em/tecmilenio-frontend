"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useDragScroll } from "@/hooks/useDragScroll";
import { useTabScroll } from "@/hooks/useTabScroll";
import ScrollFade from "@/components/ui/ScrollFade";
import { TabButtons } from "./TabButtons";
import type { ButtonSegment } from "@/components/ui/Button";
import { addTargetBlankToExternalLinks } from "@/helpers/htmlContent";
import SafeHtml from "@/components/ui/SafeHtml";

export type SecondaryTabItem = {
  id: string;
  label: string;
  content: string;
  primaryButton?: TabButtonConfig;
  secondaryButton?: TabButtonConfig;
};

export type PrimaryTabItem = {
  id: string;
  label: string;
  content?: string;
  secondary?: SecondaryTabItem[];
  primaryButton?: TabButtonConfig;
  secondaryButton?: TabButtonConfig;
};

export type TabButtonConfig = {
  text: string;
  href?: string;
  download?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  segment?: ButtonSegment;
};

export interface TabsWithSecondaryPanelProps {
  title?: string;
  subtitle?: string;
  tabs: PrimaryTabItem[];
  primaryButton?: TabButtonConfig;
  secondaryButton?: TabButtonConfig;
}

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function TabsWithSecondaryPanel({
  title,
  subtitle,
  tabs,
  primaryButton,
  secondaryButton,
}: TabsWithSecondaryPanelProps) {
  const [activePrimary, setActivePrimary] = useState<string>(tabs[0]?.id ?? "");
  const [activeSecondary, setActiveSecondary] = useState<Record<string, string>>({});

  const primaryScrollRef = useDragScroll<HTMLDivElement>();
  const secondaryMobileScrollRef = useDragScroll<HTMLDivElement>();

  const activePrimaryBtnRef = useRef<HTMLButtonElement | null>(null);
  const activeSecondaryBtnRef = useRef<HTMLButtonElement | null>(null);

  const currentPrimary = useMemo(
    () => tabs.find((t) => t.id === activePrimary) ?? tabs[0],
    [tabs, activePrimary]
  );

  const secondaryItems = useMemo(() => currentPrimary?.secondary ?? [], [currentPrimary]);

  const currentSecondaryId = useMemo(
    () => activeSecondary[currentPrimary?.id ?? ""] ?? secondaryItems[0]?.id ?? "",
    [activeSecondary, currentPrimary, secondaryItems]
  );

  const contentHtml = useMemo(() => {
    if (secondaryItems.length > 0) {
      return secondaryItems.find((s) => s.id === currentSecondaryId)?.content ?? "";
    }
    return currentPrimary?.content ?? "";
  }, [secondaryItems, currentSecondaryId, currentPrimary]);

  const hasSecondary = secondaryItems.length > 0;

  const { primary: activePrimaryBtn, secondary: activeSecondaryBtn } = useMemo(() => {
    let primary = currentPrimary?.primaryButton ?? primaryButton;
    let secondary = currentPrimary?.secondaryButton ?? secondaryButton;
    if (hasSecondary) {
      const sec = secondaryItems.find((s) => s.id === currentSecondaryId);
      primary = sec?.primaryButton ?? primary;
      secondary = sec?.secondaryButton ?? secondary;
    }
    return { primary, secondary };
  }, [hasSecondary, secondaryItems, currentSecondaryId, currentPrimary, primaryButton, secondaryButton]);

  useEffect(() => {
    if (!currentPrimary) return;
    setActiveSecondary((prev) => ({
      ...prev,
      [currentPrimary.id]: prev[currentPrimary.id] || secondaryItems[0]?.id || "",
    }));
  }, [currentPrimary, secondaryItems]);

  useTabScroll(primaryScrollRef, activePrimaryBtnRef, activePrimary);
  useTabScroll(secondaryMobileScrollRef, activeSecondaryBtnRef, currentSecondaryId);

  if (!tabs.length) return null;

  const setSecondary = (primaryId: string, secondaryId: string) =>
    setActiveSecondary((prev) => ({ ...prev, [primaryId]: secondaryId }));

  const buttons = <TabButtons primaryButton={activePrimaryBtn} secondaryButton={activeSecondaryBtn} />;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10 py-8 lg:py-12">
        {title && (
          <h5 className="text-verde-master-dark-500 leading-tight lg:px-8 py-4 lg:py-6">
            {title}
          </h5>
        )}

        {subtitle && (
          <p className="text-verde-master-medium-500 font-bold text-base lg:text-lg lg:px-8 py-4 lg:py-0 lg:pb-6 mb-8 lg:mb-6">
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

        {/* Mobile: secondary tabs appear below primary tabs */}
        {hasSecondary && (
          <ScrollFade scrollRef={secondaryMobileScrollRef} color="white">
            <div
              ref={secondaryMobileScrollRef}
              className="lg:hidden w-full overflow-x-auto scrollbar-hide drag-scroll"
              aria-label="Subcategorías"
            >
              <div className="flex">
                {secondaryItems.map((s) => {
                  const isActive = s.id === currentSecondaryId;
                  return (
                    <button
                      key={s.id}
                      ref={isActive ? activeSecondaryBtnRef : undefined}
                      className={cx(
                        "inline-flex items-center font-bold whitespace-nowrap transition-colors rounded-none cursor-pointer",
                        "h-[56px] px-6 flex-shrink-0",
                        isActive
                          ? "bg-verde-profesional-500 text-verde-master-medium-500"
                          : "bg-white text-verde-master-medium-900 hover:bg-verde-profesional-50"
                      )}
                      onClick={() => setSecondary(currentPrimary.id, s.id)}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollFade>
        )}

        {/* Mobile content */}
        <div className="lg:hidden mt-6">
          {contentHtml && (
            <SafeHtml
              as="div"
              className="prose prose-sm max-w-none text-verde-master-dark-500 text-base tecmi-link tecmi-link-light"
              style={{ fontFamily: "var(--font-mulish)" }}
              html={addTargetBlankToExternalLinks(contentHtml)}
            />
          )}
          {buttons}
        </div>

        {/* Desktop: secondary panel slides in from left, content on right */}
        <div className={cx("hidden lg:flex overflow-hidden", !hasSecondary ? "gap-0" : "gap-6")}>
          {/* Secondary panel - horizontal slide animation */}
          <div
            className={cx(
              "flex-shrink-0 overflow-hidden transition-all duration-300 ease-in-out",
              hasSecondary ? "max-w-[300px] opacity-100" : "max-w-0 opacity-0 pointer-events-none"
            )}
          >
            <div className="w-[300px] flex flex-col pr-0 mr-6">
              {secondaryItems.map((s) => {
                const isActive = s.id === currentSecondaryId;
                return (
                  <button
                    key={s.id}
                    className={cx(
                      "w-full px-6 py-[18px] text-center font-bold transition-colors text-base leading-snug cursor-pointer",
                      isActive
                        ? "bg-verde-profesional-500 text-verde-master-medium-500"
                        : "bg-transparent text-verde-master-medium-900 hover:bg-verde-profesional-50"
                    )}
                    onClick={() => setSecondary(currentPrimary.id, s.id)}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className={cx("flex-1 min-w-0 py-4 px-8", !hasSecondary && "px-8")}>
            {contentHtml && (
              <SafeHtml
                as="div"
                className="prose prose-sm max-w-none text-verde-master-dark-500 text-base tecmi-link tecmi-link-light"
                style={{ fontFamily: "var(--font-mulish)" }}
                html={addTargetBlankToExternalLinks(contentHtml)}
              />
            )}
            {buttons}
          </div>
        </div>
      </div>
    </section>
  );
}
