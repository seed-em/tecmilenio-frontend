"use client";

import React from "react";
import Image from "next/image";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Button, SafeHtml } from "@/components/ui";
import { addTargetBlankToExternalLinks } from "@/helpers/htmlContent";

export interface CardsGroupFlexCard {
  keyId?: string | number;
  imageSrc: string;
  imageAlt?: string;
  title: string;
  bullets?: string[];
  descriptionHtml?: string;
  bgColor?: string;
  href?: string;
  ctaText?: string;
}

export interface CardsGroupFlexProps {
  title?: string;
  descriptionHtml?: string;
  imageFlexPosition?: "always_top" | "alternate";
  cards: CardsGroupFlexCard[];
}

export default function CardsGroupFlex({
  title,
  descriptionHtml,
  imageFlexPosition = "alternate",
  cards,
}: CardsGroupFlexProps) {
  if (!cards || cards.length === 0) return null;

  const bgClassForIndex = (idx: number) => {
    const palette = [
      "bg-naranja-preparatoria-500",
      "bg-verde-profesional-500",
      "bg-verde-posgrados-500",
      "bg-azul-skilling-center-500",
    ];
    return palette[idx % palette.length];
  };

  const borderClassForIndex = (idx: number) =>
    idx % 2 === 0 ? "rounded-tl-[56px] rounded-br-[56px]" : "rounded-tr-[56px] rounded-bl-[56px]";

  const shouldRenderBullets = (card: CardsGroupFlexCard) => Array.isArray(card.bullets) && card.bullets.length > 0;

interface CardsGroupCardProps {
  card: CardsGroupFlexCard;
  idx: number;
  imageFlexPosition: "always_top" | "alternate";
  isMobile?: boolean;
}

function CardsGroupCard({ card, idx, imageFlexPosition, isMobile = false }: CardsGroupCardProps) {
  const imageOnTop = imageFlexPosition === "always_top" ? true : idx % 2 === 0;
  const safeDescriptionHtml = isMobile
    ? card.descriptionHtml
    : (card.descriptionHtml ? addTargetBlankToExternalLinks(card.descriptionHtml) : undefined);
  const ulStyle = isMobile ? undefined : { fontFamily: "var(--font-mulish)" };

  const image = (
    <div className="relative w-full h-[158px]">
      <Image
        src={card.imageSrc}
        alt={card.imageAlt || card.title}
        fill
        className="object-cover"
        sizes="282px"
      />
    </div>
  );

  const body = (
    <div className="p-6 flex flex-col flex-1 gap-4 min-h-[378px] h-full">
      <h6 className="text-2xl font-bold text-verde-master-dark-500">{card.title}</h6>

      {shouldRenderBullets(card) ? (
        <ul className="flex flex-col gap-2 text-lg text-verde-master-dark-500" style={ulStyle}>
          {(card.bullets || []).map((b, bidx) => (
            <li key={`${card.title}${isMobile ? "-m" : ""}-${bidx}`} className="flex gap-2">
              <span className="text-verde-master-dark-500">•</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      ) : safeDescriptionHtml ? (
        <SafeHtml
          as="div"
          className="text-lg text-verde-master-dark-500 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_li]:leading-snug [&_li::marker]:text-verde-master-medium-500"
          style={{ fontFamily: "var(--font-mulish)" }}
          html={safeDescriptionHtml}
        />
      ) : null}

      {typeof card.href === "string" && card.href.length > 0 ? (
        <div className="self-end mt-auto">
          <Button
            variant="primary"
            size="large"
            segment="professional"
            href={card.href}
            iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
            textClassName="text-center !px-6 py-3 !text-base"
          >
            {card.ctaText || "Conoce más"}
          </Button>
        </div>
      ) : null}
    </div>
  );

  return imageOnTop ? (
    <>
      {image}
      {body}
    </>
  ) : (
    <>
      {body}
      {image}
    </>
  );
}

  return (
    <section className="w-full">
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
        <div className="hidden lg:flex flex-wrap gap-6 justify-center mx-auto">
          {cards.map((card, idx) => (
            <div
              key={typeof card.keyId === "string" || typeof card.keyId === "number" ? card.keyId : `${card.title}-${idx}`}
              className={`overflow-hidden flex flex-col w-[282px] ${borderClassForIndex(idx)} ${bgClassForIndex(idx)}`}
            >
              <CardsGroupCard card={card} idx={idx} imageFlexPosition={imageFlexPosition} />
            </div>
          ))}
        </div>

        <div className="lg:hidden overflow-x-auto -mx-4 px-4 scrollbar-hide">
          <div className="flex gap-4" style={{ width: "max-content" }}>
            {cards.map((card, idx) => (
              <div
                key={typeof card.keyId === "string" || typeof card.keyId === "number" ? card.keyId : `${card.title}-m-${idx}`}
                className={`overflow-hidden flex flex-col w-[282px] lg:w-[280px] ${borderClassForIndex(idx)} ${bgClassForIndex(idx)}`}
              >
                <CardsGroupCard card={card} idx={idx} imageFlexPosition={imageFlexPosition} isMobile />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
