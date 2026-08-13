"use client";

import React from "react";
import { Button, SafeHtml } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { addTargetBlankToExternalLinks } from "@/helpers/htmlContent";

export interface CompleteCard {
  title?: string;
  separator?: "horizontal_line" | "none";
  separatorColor?: string;
  descriptionHtml?: string;
}

export interface CardsGroupCompleteProps {
  title?: string;
  description?: string;
  bgColor?: string;
  columns?: number;
  cards: CompleteCard[];
  conclusionText?: string;
  linkTitle?: string;
  linkText?: string;
  linkUrl?: string;
  linkIcon?: string;
}

export default function CardsGroupComplete({
  title,
  description,
  columns = 3,
  cards,
  conclusionText,
  linkTitle,
  linkText,
  linkUrl,
  linkIcon,
}: CardsGroupCompleteProps) {
  const cols = Math.max(1, Math.min(4, Number(columns) || 3));
  const gridColsClass =
    cols === 1
      ? "lg:grid-cols-1"
      : cols === 2
      ? "lg:grid-cols-2"
      : cols === 3
      ? "lg:grid-cols-3"
      : "lg:grid-cols-4";

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {/* Title and description */}
        {title && (
          <h3 className="text-2xl lg:text-4xl font-bold text-verde-master-dark-500 mb-4 lg:mb-6">
            {title}
          </h3>
        )}
        {description && (
          <SafeHtml
            as="h6"
            className="text-verde-master-dark-500 mb-8 lg:mb-12 gap-4 flex flex-col"
            html={addTargetBlankToExternalLinks(description)}
          />
        )}

        {/* Cards grid */}
        <div className={`grid grid-cols-1 ${gridColsClass} gap-6 lg:gap-8 mb-8 lg:mb-12`}>
          {cards.map((card, idx) => (
            <div key={idx} className="flex flex-col">
              {/* Title */}
              {card.title && (
                <h6 className="text-xl lg:text-2xl font-bold text-verde-master-dark-500 mb-3 lg:mb-4"
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    lineHeight: "1.25em",
                    minHeight: "2.5em",
                  }}>
                  {card.title}
                </h6>
              )}

              {/* Separator */}
              {card.separator === "horizontal_line" && (
                <div
                  className="w-full h-1 mb-4 lg:mb-6"
                  style={{ backgroundColor: card.separatorColor || "#a5e486" }}
                />
              )}

              {/* Description */}
              {card.descriptionHtml && (
                <SafeHtml
                  as="div"
                  className="text-base lg:text-lg text-verde-master-dark-500"
                  style={{ fontFamily: "var(--font-mulish)" }}
                  html={addTargetBlankToExternalLinks(card.descriptionHtml)}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row justify-between gap-6">
          {/* Conclusion text */}
          {conclusionText && (
            <SafeHtml
              as="div"
              className="text-lg text-verde-master-dark-500 lg:pr-8 lg:py-4"
              style={{ fontFamily: "var(--font-mulish)" }}
              html={addTargetBlankToExternalLinks(conclusionText)}
            />
          )}

          {/* Link title and button section */}
          <div className="flex flex-col gap-4 lg:gap-8 max-w-[486px] lg:px-8 lg:py-4">
            {/* Link title */}
            {linkTitle && (
              <h6 className="font-semibold text-verde-master-dark-500 flex-1">
                {linkTitle}
              </h6>
            )}

            {/* Button - aligned to end on desktop */}
            {linkText && linkUrl && (
              <div className="lg:ml-auto">
                <Button
                  variant="primary"
                  segment="default"
                  href={linkUrl}
                  iconRight={linkIcon ? (() => {
                    const IconComponent = getIcon(linkIcon);
                    return <IconComponent style={{ fontSize: 18 }} />;
                  })() : undefined}
                >
                  {linkText}
                </Button>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
