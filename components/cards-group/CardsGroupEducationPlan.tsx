"use client";

import React from "react";
import SafeHtml from "@/components/ui/SafeHtml";

export interface CardsGroupEducationPlanCard {
  title: string;
  descriptionHtml?: string;
  bgColor: string;
}

export interface CardsGroupEducationPlanProps {
  title?: string;
  description?: string;
  cards: CardsGroupEducationPlanCard[];
}

export default function CardsGroupEducationPlan({
  title,
  description,
  cards,
}: CardsGroupEducationPlanProps) {
  if (!cards || cards.length === 0) return null;

  const cardClassForIndex = (idx: number) => {
    if (idx === 0) return "lg:rounded-tl-[56px] rounded-tl-[32px] rounded-br-[32px] lg:rounded-br-[56px]";
    if (idx === 1) return "lg:rounded-bl-[56px] rounded-bl-[32px] rounded-tr-[32px] lg:rounded-tr-[56px] lg:rounded-bl-[0px]";
    return "rounded-[56px]";
  };

  return (
    <section className="w-full px-4 lg:px-10">
      <div className="w-full max-w-content mx-auto">
        {title && (
          <h2 className="text-verde-master-dark-500 [@media(min-width:1440px)]:text-center px-4 lg:px-8 py-4 lg:py-6">
            {title}
          </h2>
        )}

        {description && (
          <SafeHtml
            as="div"
            className="prose max-w-[792px] [@media(min-width:1440px)]:text-center [@media(min-width:1440px)]:mx-auto text-base lg:text-lg text-verde-master-dark-500 mb-4 [&_p]:m-0 px-4 lg:px-8 pb-4"
            style={{ fontFamily: "var(--font-mulish)" }}
            html={description}
          />
        )}

        <div className="flex flex-col lg:flex-row gap-6 justify-center items-stretch">
          {cards.map((card, idx) => (
            <div
              key={`${card.title}-${idx}`}
              className={`w-full max-w-[588px] py-8 px-4 lg:px-[40px] ${cardClassForIndex(idx)}`}
              style={{ backgroundColor: card.bgColor }}
            >
              <h5 className="text-verde-master-dark-500 mb-4">
                {card.title}
              </h5>

              {card.descriptionHtml && (
                <SafeHtml
                  as="div"
                  className="prose max-w-none text-base lg:text-lg text-verde-master-dark-500 [&_p]:m-0"
                  style={{ fontFamily: "var(--font-mulish)" }}
                  html={card.descriptionHtml}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
