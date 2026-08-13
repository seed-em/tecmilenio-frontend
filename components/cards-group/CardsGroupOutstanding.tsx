"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Button, ColumnsScroller, SafeHtml, type ColumnItem } from "@/components/ui";
import { ButtonFocus } from "@/components/ui/Button";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { getIcon } from "@/utils/icons";

export interface CardsGroupCardProps {
  imageSrc: string;
  imageAlt?: string;
  title: string;
  href?: string;
  tags?: string[];
  descriptionHtml?: string;
  ctaText?: string;
  ctaIconName?: string;
  defaultIcon?: React.ComponentType<{ style?: React.CSSProperties }>;
  iconSize?: number;
  minHClassName?: string;
  loading?: "eager" | "lazy";
  iconCircleClassName?: string;
  focus?: ButtonFocus;
}

export function CardsGroupCard({
  imageSrc,
  imageAlt,
  title,
  href,
  tags,
  descriptionHtml,
  ctaText,
  ctaIconName,
  defaultIcon = ArrowForwardIcon,
  iconSize = 24,
  minHClassName = "min-h-[440px] lg:min-h-[520px]",
  loading,
  iconCircleClassName,
  focus = "primary-a",
}: CardsGroupCardProps) {
  const CtaIcon = useMemo(() => (ctaIconName ? getIcon(ctaIconName, defaultIcon) : defaultIcon), [ctaIconName, defaultIcon]);
  const isExternalHref = Boolean(href && /^https?:\/\//i.test(href));

  return (
    <div className={`bg-white rounded-tr-[32px] lg:rounded-tr-[56px] overflow-hidden max-w-full w-full lg:max-w-[384px] shrink-0 lg:shrink flex flex-col h-full ${minHClassName}`}>
      <div className="relative w-full h-[160px] lg:h-[216px] shrink-0">
        <Image
          src={imageSrc}
          alt={imageAlt || title}
          fill
          className="object-cover"
          sizes="(min-width:1024px) 384px, 282px"
          {...(loading ? { loading } : {})}
        />
      </div>

      <div className="p-6 lg:p-8 flex flex-col flex-1">
        {tags && tags.length > 0 ? (
          <div className="flex flex-wrap gap-2 mb-4 lg:mb-6">
            {tags.map((t, i) => (
              <span
                key={`${t}-${i}`}
                className="inline-flex items-center rounded-[8px] px-2 py-1 text-verde-master-dark-500 bg-verde-master-medium-50 text-sm"
                style={{ fontFamily: "var(--font-mulish)" }}
              >
                {t}
              </span>
            ))}
          </div>
        ) : null}

        <h6
          className="text-verde-master-dark-500 font-extrabold text-xl lg:text-2xl mb-4 h-auto [-webkit-line-clamp:3] text-ellipsis"
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {title}
        </h6>

        {descriptionHtml ? (
          <SafeHtml
            as="div"
            className="text-verde-master-dark-500 text-base lg:text-lg flex-1 min-h-0"
            style={{
              fontFamily: "var(--font-mulish)",
              overflow: "hidden",
            }}
            html={descriptionHtml}
          />
        ) : (
          <div className="flex-1" />
        )}

        {href && ctaText ? (
          <div className="pt-4 mt-auto flex justify-center lg:justify-end">
            <Button
              variant="primary"
              segment="professional"
              size="medium"
              href={href}
              target={isExternalHref ? "_blank" : undefined}
              rel={isExternalHref ? "noopener noreferrer" : undefined}
              iconRight={<CtaIcon style={{ fontSize: iconSize }} />}
              textClassName="!px-5 py-3 !text-base whitespace-nowrap"
              focus={focus}
              iconCircleClassName={iconCircleClassName}
            >
              {ctaText}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export interface OutstandingCard {
  keyId?: string | number;
  imageSrc: string;
  imageAlt?: string;
  tags?: string[];
  title: string;
  descriptionHtml?: string;
  href?: string;
  ctaText?: string;
  ctaIconName?: string;
}

export interface CardsGroupOutstandingProps {
  title?: string;
  cards: OutstandingCard[];
}

export default function CardsGroupOutstanding({ title, cards }: CardsGroupOutstandingProps) {
  const visibleCards = useMemo(() => cards ?? [], [cards]);
  const columns: ColumnItem[] = useMemo(
    () =>
      visibleCards.map((card) => ({
        react: (
          <CardsGroupCard
            imageSrc={card.imageSrc}
            imageAlt={card.imageAlt}
            title={card.title}
            href={card.href}
            tags={card.tags}
            descriptionHtml={card.descriptionHtml}
            ctaText={card.ctaText}
            ctaIconName={card.ctaIconName}
            iconSize={18}
          />
        ),
      })),
    [visibleCards]
  );
  const useDesktopScroller = visibleCards.length > 3;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!rootRef.current || typeof window === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setInView(true);
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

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
                    <CardsGroupCard
                      imageSrc={card.imageSrc}
                      imageAlt={card.imageAlt}
                      title={card.title}
                      href={card.href}
                      tags={card.tags}
                      descriptionHtml={card.descriptionHtml}
                      ctaText={card.ctaText}
                      ctaIconName={card.ctaIconName}
                      iconSize={18}
                    />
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
