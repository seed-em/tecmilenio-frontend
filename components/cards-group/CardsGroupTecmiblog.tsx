"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ColumnsScroller, type ColumnItem } from "@/components/ui";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { getTecmiblog } from "@/services/tecmiblog";
import { CardsGroupCard } from "./CardsGroupOutstanding";

export interface TecmiblogCardItem {
  keyId?: string | number;
  imageSrc: string;
  imageAlt?: string;
  category?: string;
  title: string;
  href?: string;
}

function TecmiblogCard({
  card,
  ctaText,
  ctaIconName,
}: {
  card: TecmiblogCardItem;
  ctaText: string;
  ctaIconName?: string;
}) {
  return (
    <CardsGroupCard
      imageSrc={card.imageSrc}
      imageAlt={card.imageAlt}
      title={card.title}
      href={card.href}
      tags={card.category ? [card.category] : undefined}
      ctaText={ctaText}
      ctaIconName={ctaIconName}
      defaultIcon={ArrowOutwardIcon}
      iconSize={24}
      minHClassName="min-h-[440px] lg:min-h-[480px]"
      loading="eager"
      iconCircleClassName="w-12 h-12"
    />
  );
}

export interface CardsGroupTecmiblogProps {
  title?: string;
  ctaText?: string;
  ctaIconName?: string;
  limit?: number;
}

export default function CardsGroupTecmiblog({
  title,
  ctaText = "Leer artículo",
  ctaIconName,
  limit = 10,
}: CardsGroupTecmiblogProps) {
  const [cards, setCards] = useState<TecmiblogCardItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    getTecmiblog({ limit })
      .then((raw) => {
        if (cancelled) return;
        const mapped: TecmiblogCardItem[] = raw
          .filter((c) => Boolean(c.imageSrc))
          .map((c) => ({
            keyId: c.id,
            imageSrc: c.imageSrc as string,
            imageAlt: c.imageAlt,
            category: c.category,
            title: c.title,
            href: c.href,
          }));
        setCards(mapped);
      })
      .catch(() => {
        if (!cancelled) setCards([]);
      });
    return () => {
      cancelled = true;
    };
  }, [limit]);

  const visibleCards = useMemo(() => cards ?? [], [cards]);
  const columns: ColumnItem[] = useMemo(
    () =>
      visibleCards.map((card) => ({
        react: <TecmiblogCard card={card} ctaText={ctaText} ctaIconName={ctaIconName} />,
      })),
    [visibleCards, ctaText, ctaIconName]
  );
  const useDesktopScroller = visibleCards.length > 3;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (cards.length === 0 || typeof window === "undefined") return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setInView(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [cards.length]);

  if (visibleCards.length === 0) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div ref={rootRef} className="relative [@media(min-width:1440px)]:max-w-[1280px] [@media(min-width:1440px)]:mx-auto">
          {title ? (
            <div
              className={`inline-flex bg-white rounded-br-[56px] pl-4 lg:pl-8 pr-8 lg:pr-10 py-4 lg:py-6 transition-all duration-700 ease-out will-change-[opacity,transform] ${
                inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-20"
              }`}
            >
              <h3 className="text-verde-master-dark-500 font-extrabold leading-[0.95]">{title}</h3>
            </div>
          ) : null}

          {!useDesktopScroller ? (
            <div className="hidden lg:flex items-stretch justify-between gap-6 relative z-0">
              {visibleCards.map((card, idx) => {
                const justify = idx === 0 ? "justify-start" : idx === 1 ? "justify-center" : "justify-end";
                return (
                  <div
                    key={typeof card.keyId === "string" || typeof card.keyId === "number" ? card.keyId : `${card.title}-${idx}`}
                    className={`flex flex-1 min-w-0 ${justify}`}
                  >
                    <TecmiblogCard card={card} ctaText={ctaText} ctaIconName={ctaIconName} />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="hidden lg:block">
              <ColumnsScroller
                columns={columns}
                mobileScrollMinColumns={1}
                scrollerGapClassName="gap-6 !mb-0 items-stretch"
                scrollerItemMinWidthClassName="min-w-[384px] w-[384px] h-auto flex items-stretch"
              />
            </div>
          )}

          <div className="lg:hidden lg:pt-20">
            <ColumnsScroller
              columns={columns}
              mobileScrollMinColumns={1}
              scrollerGapClassName="gap-6 !mb-0 items-stretch"
              scrollerItemMinWidthClassName="min-w-full w-full self-stretch min-h-[440px] flex items-stretch"
              className="!pl-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
