"use client";

import React from "react";

export interface CardsGroupKeyConceptsCard {
  title: string;
  descriptionHtml?: string;
  bgColor: string;
}

export interface CardsGroupKeyConceptsProps {
  cards: CardsGroupKeyConceptsCard[];
}

export default function CardsGroupKeyConcepts({ cards }: CardsGroupKeyConceptsProps) {
  if (!cards || cards.length === 0) return null;

  const cardClassForIndex = (idx: number) => {
    if (idx === 0) return "lg:rounded-tl-[56px] rounded-tl-[32px] rounded-br-[32px] lg:rounded-br-[0px]";
    if (idx === 1) return "lg:rounded-br-[56px] rounded-bl-[32px] rounded-tr-[32px] lg:rounded-tr-[0px] lg:rounded-bl-[0px]";
    return "rounded-[56px]";
  };

  return (
    <section className="w-full px-4 lg:px-10">
      <div className="w-full max-w-content mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 justify-center items-stretch">
          {cards.map((c, idx) => (
            <div
              key={`${c.title}-${idx}`}
              className={`w-full max-w-[588px] p-10 ${cardClassForIndex(idx)}`}
              style={{ backgroundColor: c.bgColor }}
            >
              <h2 className="font-extrabold text-verde-master-dark-500 lg:mb-[59px] mb-4">
                {c.title}
              </h2>

              {c.descriptionHtml ? (
                <div
                  className="prose max-w-none text-[20px] lg:text-[24px] text-verde-master-dark-500 font-bold [&_p]:m-0"
                  style={{ fontFamily: "var(--font-mulish)" }}
                  dangerouslySetInnerHTML={{ __html: c.descriptionHtml }}
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
