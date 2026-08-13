"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useDragScroll } from "@/hooks/useDragScroll";
import ScrollFade from "./ScrollFade";

export interface SecondaryTabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface PrimaryTabItem {
  id: string;
  label: string;
  secondary?: SecondaryTabItem[];
  content?: React.ReactNode; // optional content if no secondary tabs
}

export interface TabsNestedProps {
  primary: PrimaryTabItem[];
  defaultPrimaryId?: string;
  defaultSecondaryId?: string;
  className?: string;
}

function classNames(...p: Array<string | false | undefined>) {
  return p.filter(Boolean).join(" ");
}

export default function TabsNested({
  primary,
  defaultPrimaryId,
  defaultSecondaryId,
  className,
}: TabsNestedProps) {
  const initialPrimary = useMemo(() => defaultPrimaryId ?? primary[0]?.id ?? "", [defaultPrimaryId, primary]);
  const [activePrimary, setActivePrimary] = useState<string>(initialPrimary);
  const [activeSecondary, setActiveSecondary] = useState<Record<string, string>>({});

  const primaryRef = useDragScroll<HTMLDivElement>();
  const secondaryRef = useDragScroll<HTMLDivElement>();
  const checkRef = useRef<HTMLDivElement | null>(null);
  const activePrimaryRef = useRef<HTMLButtonElement | null>(null);
  const activeSecondaryRef = useRef<HTMLButtonElement | null>(null);
  const [distributePrimary, setDistributePrimary] = useState(false);
  const [distributeSecondary, setDistributeSecondary] = useState(false);

  useEffect(() => {
    setActivePrimary((prev) => prev || initialPrimary);
  }, [initialPrimary]);

  const currentPrimary = useMemo(
    () => primary.find((p) => p.id === activePrimary) ?? primary[0],
    [primary, activePrimary]
  );
  const secondaryItems = useMemo(() => currentPrimary?.secondary ?? [], [currentPrimary]);
  const currentSecondaryId = activeSecondary[currentPrimary?.id ?? ""] ?? (secondaryItems[0]?.id ?? defaultSecondaryId ?? "");
  const currentSecondary = secondaryItems.find((s) => s.id === currentSecondaryId);

  // ensure secondary active per primary
  useEffect(() => {
    if (!currentPrimary) return;
    setActiveSecondary((prev) => ({
      ...prev,
      [currentPrimary.id]: prev[currentPrimary.id] || (secondaryItems[0]?.id ?? ""),
    }));
  }, [currentPrimary, secondaryItems]);

  // simple auto-scroll into view active buttons on change
  useEffect(() => {
    const scrollIntoView = (container: HTMLDivElement | null, btn: HTMLButtonElement | null) => {
      if (!container || !btn) return;
      const c = container.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      if (b.left < c.left || b.right > c.right) {
        const delta = b.left < c.left ? container.scrollLeft + (b.left - c.left) - 16 : container.scrollLeft + (b.right - c.right) + 16;
        container.scrollTo({ left: delta, behavior: "smooth" });
      }
    };
    scrollIntoView(primaryRef.current, activePrimaryRef.current);
    scrollIntoView(secondaryRef.current, activeSecondaryRef.current);
  }, [activePrimary, currentSecondaryId, currentPrimary, secondaryItems, primaryRef, secondaryRef]);

  // Detect overflow to decide whether to distribute width equally or use content width
  useEffect(() => {
    const check = () => {
      const pr = checkRef.current;
      if (pr) setDistributePrimary(pr.scrollWidth <= pr.clientWidth + 1);
      const sr = secondaryRef.current;
      if (sr) setDistributeSecondary(sr.scrollWidth <= sr.clientWidth + 1);
    };
    check();
    const onResize = () => check();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [primary.length, activePrimary, secondaryItems.length, secondaryRef]);

  const onePrimary = primary.length === 1;

  return (
    <div className={classNames("w-full", className)}>
      {/* Primary bar */}
      <ScrollFade scrollRef={primaryRef} color="white">
        <div
          className="w-full overflow-x-auto scrollbar-hide drag-scroll"
          ref={primaryRef}
        >
          <div ref={checkRef}>
          <div className={classNames("flex", (onePrimary || distributePrimary) && "justify-stretch")}> 
            {primary.map((p) => {
            const isActive = p.id === activePrimary;
            const basePrimaryClasses = "inline-flex items-center font-bold whitespace-nowrap transition-colors border-b-5 rounded-none cursor-pointer text-lg";
            const sizePrimaryClasses = "h-[56px] px-6";
              return (
                <button
                  key={p.id}
                  ref={isActive ? activePrimaryRef : undefined}
                  className={classNames(
                    basePrimaryClasses,
                    sizePrimaryClasses,
                    onePrimary || distributePrimary ? "flex-1 basis-0 justify-center" : "flex-shrink-0",
                    isActive
                      ? "bg-verde-master-medium-500 text-white border-verde-master-bright-500"
                      : "bg-[#FCFCFC] text-verde-master-medium-900 border-transparent"
                  )}
                  onClick={() => setActivePrimary(p.id)}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          </div>
        </div>
      </ScrollFade>

      {/* Secondary bar (optional) */}
      {secondaryItems.length > 0 && (
        <ScrollFade scrollRef={secondaryRef} color="white">
          <div
            className="w-full overflow-x-auto scrollbar-hide drag-scroll"
            ref={secondaryRef}
          >
          <div className={classNames("flex", distributeSecondary && "justify-stretch")}> 
            {secondaryItems.map((s) => {
              const isActive = s.id === currentSecondaryId;
              const baseSecondaryClasses = "inline-flex items-center font-bold whitespace-nowrap transition-colors rounded-none cursor-pointer";
              const sizeSecondaryClasses = "h-[56px] px-6";
              return (
                <button
                  key={s.id}
                  ref={isActive ? activeSecondaryRef : undefined}
                  className={classNames(
                    baseSecondaryClasses,
                    sizeSecondaryClasses,
                    distributeSecondary ? "flex-1 basis-0 justify-center" : "flex-shrink-0",
                    isActive
                      ? "bg-verde-profesional-500 text-verde-master-medium-500 border-verde-master-medium-900"
                      : "bg-white text-verde-master-medium-900"
                  )}
                  onClick={() => setActiveSecondary((prev) => ({ ...prev, [currentPrimary.id]: s.id }))}
                >
                  {s.label}
                </button>
              );
            })}
            </div>
          </div>
        </ScrollFade>
      )}

      {/* Content */}
      <>
        {secondaryItems.length > 0 ? currentSecondary?.content : currentPrimary?.content}
      </>
    </div>
  );
}
