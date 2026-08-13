"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowForward } from "@mui/icons-material";

export interface ColumnItem {
  title?: string;
  subtitle?: string;
  body?: string;
  html?: string;
  react?: React.ReactNode;
}

 export interface ColumnsScrollerProps {
   columns: ColumnItem[];
   className?: string;
   mobileScrollMinColumns?: number;
   scrollerGapClassName?: string;
   scrollerItemMinWidthClassName?: string;
   scrollerItemMinWidthSmClassName?: string;
   scrollerItemDesktopWidthClassName?: string;
   styleComponent?: string;
 }

export default function ColumnsScroller({
  columns,
  className,
  mobileScrollMinColumns,
  scrollerGapClassName,
  scrollerItemMinWidthClassName,
  scrollerItemMinWidthSmClassName,
  scrollerItemDesktopWidthClassName,
  styleComponent
}: ColumnsScrollerProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0); // 0..1

  // Update progress on scroll
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 0 ? el.scrollLeft / max : 0;
      setProgress(p);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const onResize = () => onScroll();
    window.addEventListener("resize", onResize);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Drag handler on knob
  useEffect(() => {
    const track = trackRef.current;
    const scroller = scrollerRef.current;
    if (!track || !scroller) return;

    let dragging = false;
    const getPctFromEvent = (clientX: number) => {
      const rect = track.getBoundingClientRect();
      const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
      return rect.width > 0 ? x / rect.width : 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      e.preventDefault();
      track.setPointerCapture?.(e.pointerId);
      const pct = getPctFromEvent(e.clientX);
      const max = scroller.scrollWidth - scroller.clientWidth;
      scroller.scrollTo({ left: max * pct, behavior: "auto" });
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      e.preventDefault();
      const pct = getPctFromEvent(e.clientX);
      const max = scroller.scrollWidth - scroller.clientWidth;
      scroller.scrollTo({ left: max * pct, behavior: "auto" });
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      track.releasePointerCapture?.(e.pointerId);
    };

    track.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      track.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const knobStyle = useMemo(() => ({
    left: `calc(${progress * 100}% - 20px)`, // 20px = half of 40px knob width to keep centered without clipping
  }), [progress]);

  const progressStyle = useMemo(() => ({ width: `${progress * 100}%` }), [progress]);

  const isOverflow = columns.length > 3;
  const shouldMobileScroll =
    typeof mobileScrollMinColumns === "number" &&
    mobileScrollMinColumns > 0 &&
    columns.length >= mobileScrollMinColumns &&
    !isOverflow;

  const renderGrid = () => {
    // Sin overflow: grid responsive: 1 col en mobile, N cols en desktop (N=columns.length, máx 3)
    const n = Math.min(columns.length, 3);
    const gridColsClass = n === 1
      ? "lg:grid-cols-1"
      : n === 2
      ? "lg:grid-cols-2"
      : "lg:grid-cols-3";
    return (
      <div className={className}>
        <div className={`grid grid-cols-1 ${gridColsClass} gap-6`}>
          {columns.map((col, idx) => (
            <div key={idx} className="mb-4 lg:mb-10">
              {col.title && (
                <h6 className="text-xl font-bold text-verde-master-dark-900 mb-2 h-[72px] lg:h-[90px] line-clamp-3">{col.title}</h6>
              )}
              {col.subtitle && (
                <p className="text-verde-master-dark-900/80 mb-4" style={{ fontFamily: 'var(--font-mulish)' }}>{col.subtitle}</p>
              )}
              {col.react ? (
                <>{col.react}</>
              ) : col.html ? (
                <div dangerouslySetInnerHTML={{ __html: col.html }} />
              ) : col.body ? (
                <p className="text-verde-master-dark-900 h-[75px] line-clamp-3" style={{ fontFamily: 'var(--font-mulish)' }}>{col.body}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderScroller = () => (
    <div className={className}>
      {/* Horizontal scroller (native scrollbar hidden) */}
      <div ref={scrollerRef} className={`overflow-x-auto scrollbar-hide ${styleComponent || ''}`}>
        <div className={`flex ${scrollerGapClassName || "gap-6"} mb-[32px] pr-6 lg:pr-8`}>
          {columns.map((col, idx) => (
            <div
              key={idx}
              className={`${scrollerItemMinWidthClassName || "min-w-[280px]"} relative ${scrollerItemMinWidthSmClassName || "sm:min-w-[320px]"} ${scrollerItemDesktopWidthClassName || "lg:w-[calc((100%-3rem)/3)] lg:flex-none"}`}
            >
              {col.title && (
                <h6 className="text-xl font-bold text-verde-master-dark-900 mb-2 h-[72px] lg:h-[90px] line-clamp-3">{col.title}</h6>
              )}
              {col.subtitle && (
                <p className="text-verde-master-dark-900/80 mb-4" style={{ fontFamily: 'var(--font-mulish)' }}>{col.subtitle}</p>
              )}
              {col.react ? (
                <>{col.react}</>
              ) : col.html ? (
                <div dangerouslySetInnerHTML={{ __html: col.html }} />
              ) : col.body ? (
                <p className="text-verde-master-dark-900 h-[75px] line-clamp-3" style={{ fontFamily: 'var(--font-mulish)' }}>{col.body}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* Progress track with draggable knob */}
      <div className="relative h-[48px] px-6 lg:px-8 mt-[16px]">
        <div ref={trackRef} className="relative h-4 touch-none">
          {/* background line */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] bg-tono-grises-100" />
          {/* progress line (left of knob) */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] bg-verde-master-dark-500" style={progressStyle} />
          {/* knob */}
          <button
            type="button"
            aria-label="Scroll"
            className="absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 border-verde-master-dark-900 bg-blanco text-verde-master-dark-900 flex items-center justify-center shadow-sm touch-none select-none"
            style={knobStyle}
          >
            <ArrowForward fontSize="small" />
          </button>
        </div>
      </div>
    </div>
  );

  if (shouldMobileScroll) {
    return (
      <div className={`${className} pl-4 lg:pl-0`}>
        <div className="lg:hidden">{renderScroller()}</div>
        <div className="hidden lg:block">{renderGrid()}</div>
      </div>
    );
  }

  if (!isOverflow) return renderGrid();

  // Con overflow: carrusel + perilla
  return renderScroller();
}
