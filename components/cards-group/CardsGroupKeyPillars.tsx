"use client";

import React from "react";

export interface CardsGroupKeyPillarsCard {
  title: string;
  description?: string;
}

export interface CardsGroupKeyPillarsProps {
  title?: string;
  cards: CardsGroupKeyPillarsCard[];
}

const stripHtmlToText = (html?: string): string => {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

export default function CardsGroupKeyPillars({ title, cards }: CardsGroupKeyPillarsProps) {
  if (!cards || cards.length === 0) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {title ? <h2 className="text-verde-master-dark-500 mb-2 lg:mb-4 max-w-[1060px] w-full px-0 py-4 lg:px-8 lg:py-6">{title}</h2> : null}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {cards.map((c, idx) => {
            const cleanTitle = (c.title || "").trim();
            const initial = cleanTitle ? cleanTitle[0]!.toUpperCase() : "";
            return (
              <div key={`${cleanTitle}-${idx}`} className="flex flex-col px-0 py-0 lg:px-8 lg:py-6 max-w-[384px] w-full">
                <div className="mb-4">
                  <div className="inline-flex flex-col items-start leading-none">
                    <h2 className="text-verde-master-medium-500 leading-none">{initial}</h2>
                    <div className="mt-1 h-[6px] w-[25px] bg-verde-master-bright-500" />
                  </div>
                </div>
                  <h5 className="font-bold text-verde-master-dark-500 mb-2 lg:mb-4">{cleanTitle}</h5>
                  {c.description ? (
                    <p className="text-base text-verde-master-dark-500" style={{ fontFamily: "var(--font-mulish)" }}>
                      {stripHtmlToText(c.description)}
                    </p>
                  ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
