"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import CloseIcon from "@mui/icons-material/Close";
import { Paginator } from "./ui";

type MosaicImage = {
  id: string;
  src: string;
  alt?: string;
  description?: string;
};

const patternClassName = (row: "top" | "bottom", index: number): string => {
  const pos = ((index % 5) + 5) % 5;
  if (row === "top") {
    switch (pos) {
      case 0:
        return "w-[256px] h-[256px] rounded-tl-[56px]";
      case 1:
        return "w-[312px] h-[312px]";
      case 2:
        return "w-[196px] h-[196px]";
      case 3:
        return "w-[312px] h-[312px]";
      case 4:
        return "w-[256px] h-[256px]";
      default:
        return "w-[312px] h-[312px]";
    }
  }

  switch (pos) {
    case 0:
      return "w-[256px] h-[256px] rounded-bl-[56px]";
    case 1:
      return "w-[312px] h-[312px]";
    case 2:
      return "w-[196px] h-[196px]";
    case 3:
      return "w-[312px] h-[312px]";
    case 4:
      return "w-[256px] h-[256px]";
    default:
      return "w-[312px] h-[312px]";
  }
};

export default function GeneralGallery({
  title,
  topRow,
  bottomRow,
}: {
  title: string;
  topRow: MosaicImage[];
  bottomRow: MosaicImage[];
}) {
  const topRowRef = useRef<HTMLDivElement | null>(null);
  const bottomRowRef = useRef<HTMLDivElement | null>(null);
  const dragMovedRef = useRef(false);
  const dragStartXRef = useRef(0);

  const windowHandlersRef = useRef<{
    move: ((ev: PointerEvent) => void) | null;
    up: ((ev: PointerEvent) => void) | null;
  }>({ move: null, up: null });

  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    startScrollLeft: number;
    invert: boolean;
    el: HTMLDivElement | null;
  }>({ isDown: false, startX: 0, startScrollLeft: 0, invert: false, el: null });

  const normalizedTop = useMemo(() => topRow || [], [topRow]);
  const normalizedBottom = useMemo(() => bottomRow || [], [bottomRow]);
  const allImages = useMemo(() => [...normalizedTop, ...normalizedBottom], [normalizedTop, normalizedBottom]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const [topLoadedCount, setTopLoadedCount] = useState(0);
  const [bottomLoadedCount, setBottomLoadedCount] = useState(0);

  useEffect(() => {
    setTopLoadedCount(0);
  }, [normalizedTop.length]);

  useEffect(() => {
    setBottomLoadedCount(0);
  }, [normalizedBottom.length]);

  const isTopReady = normalizedTop.length === 0 || topLoadedCount >= normalizedTop.length;
  const isBottomReady = normalizedBottom.length === 0 || bottomLoadedCount >= normalizedBottom.length;
  const isGalleryReady = isTopReady && isBottomReady;

  useLayoutEffect(() => {
    if (!isTopReady) return;
    const el = topRowRef.current;
    if (!el) return;
    el.scrollLeft = 0;
  }, [isTopReady, normalizedTop.length]);

  useLayoutEffect(() => {
    if (!isBottomReady) return;
    const el = bottomRowRef.current;
    if (!el) return;
    el.scrollLeft = 0;
  }, [isBottomReady, normalizedBottom.length]);

  const onPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    scrollEl: HTMLDivElement | null,
    invert: boolean
  ) => {
    if (!scrollEl) return;

    if (windowHandlersRef.current.move) {
      window.removeEventListener("pointermove", windowHandlersRef.current.move);
      windowHandlersRef.current.move = null;
    }
    if (windowHandlersRef.current.up) {
      window.removeEventListener("pointerup", windowHandlersRef.current.up);
      windowHandlersRef.current.up = null;
    }

    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: scrollEl.scrollLeft,
      invert,
      el: scrollEl,
    };

    const onMove = (ev: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st.isDown || !st.el) return;
      const dx = ev.clientX - st.startX;
      if (!dragMovedRef.current && Math.abs(ev.clientX - dragStartXRef.current) > 5) {
        dragMovedRef.current = true;
      }
      const next = st.invert ? st.startScrollLeft + dx : st.startScrollLeft - dx;
      st.el.scrollLeft = next;
    };

    const onUp = () => {
      dragStateRef.current.isDown = false;
      if (windowHandlersRef.current.move) {
        window.removeEventListener("pointermove", windowHandlersRef.current.move);
        windowHandlersRef.current.move = null;
      }
      if (windowHandlersRef.current.up) {
        window.removeEventListener("pointerup", windowHandlersRef.current.up);
        windowHandlersRef.current.up = null;
      }
    };

    windowHandlersRef.current.move = onMove;
    windowHandlersRef.current.up = onUp;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  useEffect(() => {
    const handlers = windowHandlersRef.current;
    return () => {
      if (handlers.move) {
        window.removeEventListener("pointermove", handlers.move);
        handlers.move = null;
      }
      if (handlers.up) {
        window.removeEventListener("pointerup", handlers.up);
        handlers.up = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const safeActiveIndex = useMemo(() => {
    if (allImages.length === 0) return 0;
    return Math.min(Math.max(activeIndex, 0), allImages.length - 1);
  }, [activeIndex, allImages.length]);

  const activeImage = useMemo(() => {
    return allImages[safeActiveIndex];
  }, [allImages, safeActiveIndex]);

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto">
        <div className="lg:grid lg:grid-cols-12 lg:pr-10">
          {/* Title */}
          <div className="lg:col-span-4 flex max-w-[95%] w-fit lg:w-full lg:max-w-full">
            <div className="bg-verde-master-dark-500 text-blanco rounded-tr-[32px] lg:rounded-tr-[56px] pl-6 lg:pl-8 pr-8 lg:pr-10 py-4 lg:py-6 lg:min-h-[312px] lg:flex lg:items-end lg:px-10 w-full h-full">
              <h3 className="font-extrabold leading-[0.95] whitespace-pre-line">
                {title}
              </h3>
            </div>
          </div>

          {/* Top row (inverted) */}
          <div className="lg:col-span-8 lg:order-first">
            <div
              ref={topRowRef}
              className={`flex flex-row-reverse overflow-x-auto scrollbar-hide items-end select-none w-full cursor-grab active:cursor-grabbing transition-opacity duration-200 ${
                isGalleryReady ? "opacity-100" : "opacity-100"
              }`}
              style={{ touchAction: "pan-x" }}
              onPointerDown={(e) => onPointerDown(e, topRowRef.current, false)}
            >
              {normalizedTop.map((img, idx) => (
                <div
                  key={img.id}
                  className={`relative shrink-0 overflow-hidden cursor-grab active:cursor-grabbing ${patternClassName(
                    "top",
                    Math.max(0, normalizedTop.length - 1 - idx)
                  )}`}
                  onClick={() => {
                    if (dragMovedRef.current) return;
                    setActiveIndex(idx);
                    setIsModalOpen(true);
                  }}
                >
                  <Image
                    src={img.src}
                    alt={img.alt || ""}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 312px"
                    draggable={false}
                    onLoad={() => {
                      setTopLoadedCount((c) => c + 1);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom row (normal) */}
        <div className="lg:pl-10">
          <div
            ref={bottomRowRef}
            className={`overflow-x-auto scrollbar-hide select-none cursor-grab active:cursor-grabbing w-full transition-opacity duration-200 ${
              isGalleryReady ? "opacity-100" : "opacity-100"
            }`}
            style={{ touchAction: "pan-x" }}
            onPointerDown={(e) => onPointerDown(e, bottomRowRef.current, false)}
          >
            <div className="flex min-w-max">
              {normalizedBottom.map((img, idx) => (
                <div
                  key={img.id}
                  className={`relative shrink-0 overflow-hidden cursor-grab active:cursor-grabbing ${patternClassName("bottom", idx)}`}
                  onClick={() => {
                    if (dragMovedRef.current) return;
                    setActiveIndex(normalizedTop.length + idx);
                    setIsModalOpen(true);
                  }}
                >
                  <Image
                    src={img.src}
                    alt={img.alt || ""}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 312px"
                    draggable={false}
                    onLoad={() => {
                      setBottomLoadedCount((c) => c + 1);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && allImages.length > 0 && (
        <div
          className="fixed inset-0 z-[100]"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => setIsModalOpen(false)}
            className="cursor-pointer absolute top-6 right-6 z-[110] w-10 h-10 lg:w-12 lg:h-12 rounded-full border-3 border-blanco text-blanco flex items-center justify-center"
          >
            <CloseIcon />
          </button>

          <div
            className="absolute inset-0 bg-[rgba(0,35,32,0.9)]"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="absolute inset-0 z-[105] flex items-center justify-center px-4 lg:px-6">
            <div className="w-full max-w-full lg:max-w-[792px] lg:h-[434px] [@media(min-width:1024px)_and_(max-width:1280px)]:max-w-[600px] [@media(min-width:1024px)_and_(max-width:1280px)]:h-[329px]">
              <div className="w-full aspect-square lg:aspect-[16/9] bg-negro/30 overflow-hidden relative">
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt || ""}
                  fill
                  className="object-cover bg-transparent"
                  sizes="(max-width: 1024px) 100vw, 792px"
                  draggable={false}
                />
              </div>
                {activeImage.description && (
                  <div className="w-full px-8 py-4 [@media(min-width:1024px)_and_(max-width:1280px)]:py-3">
                    <p
                      className="text-blanco text-base"
                      style={{
                        fontFamily: 'var(--font-mulish)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {activeImage.description}
                    </p>
                  </div>
                )}

              <div className="mt-4 flex flex-col items-center gap-2 [@media(min-width:1024px)_and_(max-width:1280px)]:mt-2">
                <p className="text-sm text-blanco" style={{ fontFamily: 'var(--font-mulish)' }}>
                  <strong>Imagen {activeIndex + 1}</strong> de {allImages.length}
                </p>
                <Paginator
                  currentPage={activeIndex + 1}
                  totalPages={allImages.length}
                  onPageChange={(page) => {
                    const next = Math.min(Math.max(page, 1), allImages.length);
                    setActiveIndex(next - 1);
                  }}
                  showMoreIndicator={allImages.length >= 5}
                  tone="light"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
