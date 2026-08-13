"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { addTargetBlankToExternalLinks } from "@/helpers/htmlContent";
import SafeHtml from "@/components/ui/SafeHtml";

export interface CardsGroupFlexInterleavedTopBottomCard {
  keyId?: string | number;
  imageSrc: string;
  imageAlt?: string;
  title: string;
  descriptionHtml?: string;
  bgColor: string;
}

export interface CardsGroupFlexInterleavedTopBottomProps {
  title?: string;
  descriptionHtml?: string;
  cards: CardsGroupFlexInterleavedTopBottomCard[];
}

export default function CardsGroupFlexInterleavedTopBottom(props: CardsGroupFlexInterleavedTopBottomProps) {
  const { title, descriptionHtml, cards } = props;

  const [inView, setInView] = useState(false);
  const cardsRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = cardsRootRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    obs.observe(el);
    return () => {
      obs.disconnect();
    };
  }, []);

  const borderClassForIndex = (idx: number) =>
    idx % 2 === 0 ? "rounded-tl-[56px] rounded-br-[56px]" : "rounded-tr-[56px] rounded-bl-[56px]";

  const colorPattern: Array<{ bg: string; textClass: string }> = [
    { bg: "#CD0084", textClass: "text-white" },
    { bg: "#F3EA5D", textClass: "text-verde-master-500" },
    { bg: "#801889", textClass: "text-white" },
    { bg: "#3C7D7A", textClass: "text-white" },
    { bg: "#FF6900", textClass: "text-verde-master-500" },
  ];

  const colorsForIndex = (idx: number) => colorPattern[idx % colorPattern.length];

  if (!cards || cards.length === 0) return null;

  return (
    <section className="w-full relative z-0 overflow-hidden">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="max-w-[690px] lg:mb-12 mb-10">
        {title ? <h2 className="text-2xl lg:text-4xl font-bold text-verde-master-dark-500 lg:px-8 py-4 lg:py-6">{title}</h2> : null}

        {title && descriptionHtml ? (
          <SafeHtml
            as="div"
            className="prose max-w-none text-base lg:text-lg text-verde-master-dark-500 font-normal lg:px-8 py-2 lg:py-4"
            style={{ fontFamily: "var(--font-mulish)" }}
            html={addTargetBlankToExternalLinks(descriptionHtml)}
          />
        ) : null}
        </div>

        <div ref={cardsRootRef} className="hidden lg:flex flex-wrap gap-4 justify-center mx-auto">
          {cards.map((card, idx) => {
            const imageOnTop = idx % 2 === 0;
            const isOddCard = idx % 2 === 0;
            const { bg, textClass } = colorsForIndex(idx);
            const textColorClass = textClass;
            const bodySpacingClass = isOddCard ? "mb-6" : "mt-6";
            const startY = Math.min(160 + idx * 140, 980);
            const delayMs = idx * 220;
            const durationMs = Math.min(1400 + idx * 120, 2400);
            const image = (
              <div className="relative w-[224px] h-[366px]">
                <Image
                  src={card.imageSrc}
                  alt={card.imageAlt || card.title}
                  width={224}
                  height={366}
                  className="w-full h-full object-cover"
                  sizes="224px"
                />
              </div>
            );

            const body = (
              <div className={`px-6 py-7 flex flex-col flex-1 gap-2 min-h-[320px] ${bodySpacingClass}`}>
                <h6 className={`text-lg font-bold ${textColorClass} line-clamp-3`} style={{ lineHeight: "1.25" }}>
                  {card.title}
                </h6>

                {card.descriptionHtml ? (
                  <SafeHtml
                    as="div"
                    className={`text-lg ${textColorClass} font-normal [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_li]:leading-snug ${
                      textColorClass === "text-white" ? "[&_li::marker]:text-white" : "[&_li::marker]:text-verde-master-medium-500"
                    }`}
                    style={{ fontFamily: "var(--font-mulish)" }}
                    html={addTargetBlankToExternalLinks(card.descriptionHtml)}
                  />
                ) : null}
              </div>
            );

            return (
              <div
                key={typeof card.keyId === "string" || typeof card.keyId === "number" ? card.keyId : `${card.title}-${idx}`}
                className={`overflow-hidden flex flex-col w-[224px] max-w-[224px] min-h-[720px] transform-gpu will-change-transform transition-transform ${borderClassForIndex(idx)}`}
                style={{
                  backgroundColor: bg,
                  transform: inView ? "translate3d(0, 0, 0)" : `translate3d(0, -${startY}px, 0)`,
                  transitionDelay: inView ? `${delayMs}ms` : "0ms",
                  transitionDuration: `${durationMs}ms`,
                  transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {imageOnTop ? (
                  <>
                    {image}
                    {body}
                  </>
                ) : (
                  <>
                    {body}
                    {image}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="lg:hidden overflow-x-auto -mx-4 px-4 scrollbar-hide">
          <div className="flex gap-4" style={{ width: "max-content" }}>
            {cards.map((card, idx) => {
              const imageOnTop = idx % 2 === 0;
              const isOddCard = idx % 2 === 0;
              const { bg, textClass } = colorsForIndex(idx);
              const textColorClass = textClass;
              const bodySpacingClass = isOddCard ? "mb-6" : "mt-6";
              const image = (
                <div className="relative w-[200px] h-[200px]">
                  <Image
                    src={card.imageSrc}
                    alt={card.imageAlt || card.title}
                    width={200}
                    height={200}
                    className="w-full h-full object-cover"
                    sizes="200px"
                  />
                </div>
              );

              const body = (
                <div className={`p-5 flex flex-col flex-1 gap-2 min-h-[320px] ${bodySpacingClass}`}>
                  <h6 className={`text-lg font-bold ${textColorClass} line-clamp-3`} style={{ lineHeight: "1.25" }}>
                    {card.title}
                  </h6>

                  {card.descriptionHtml ? (
                    <SafeHtml
                      as="div"
                      className={`text-base ${textColorClass} [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_li]:leading-snug ${
                        textColorClass === "text-white" ? "[&_li::marker]:text-white" : "[&_li::marker]:text-verde-master-medium-500"
                      }`}
                      style={{ fontFamily: "var(--font-mulish)" }}
                      html={card.descriptionHtml}
                    />
                  ) : null}
                </div>
              );

              return (
                <div
                  key={typeof card.keyId === "string" || typeof card.keyId === "number" ? card.keyId : `${card.title}-m-${idx}`}
                  className={`overflow-hidden flex flex-col w-[200px] max-w-[200px] min-h-[320px] ${borderClassForIndex(idx)}`}
                  style={{ backgroundColor: bg }}
                >
                  {imageOnTop ? (
                    <>
                      {image}
                      {body}
                    </>
                  ) : (
                    <>
                      {body}
                      {image}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
