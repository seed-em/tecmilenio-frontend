"use client";

import React from "react";
import { CardItem, SafeHtml } from "@/components/ui";

export interface CardsGridCard {
  imageSrc?: string;
  imageAlt?: string;
  title?: string;
  descriptionHtml?: string;
  color1?: string;
  color2?: string;
}

export interface CardsGroupGridProps {
  title?: string;
  descriptionHtml?: string;
  columns?: number;
  cards: CardsGridCard[];
  cardSize?: "small" | "medium" | "big";
}

export default function CardsGroupGrid({ title, descriptionHtml, columns = 3, cards, cardSize = "medium" }: CardsGroupGridProps) {
  const cols = Math.max(1, Math.min(4, Number(columns) || 3));
  
  return (
    <section className="w-full px-4 lg:px-10">
      <div className="w-full max-w-content mx-auto">
        {title && (
          <h2 className="font-bold text-verde-master-dark-500 py-4 lg:py-6 lg:px-8 [@media(min-width:1440px)]:text-center">
            {title}
          </h2>
        )}

        {descriptionHtml ? (
          <SafeHtml
            as="div"
            className="max-w-[690px] py-4 lg:px-8 text-verde-master-dark-500 text-base lg:text-lg [@media(min-width:1440px)]:mx-auto [@media(min-width:1440px)]:text-center"
            style={{ fontFamily: "var(--font-mulish)" }}
            html={descriptionHtml}
          />
        ) : null}
        
        {/* Desktop: Grid layout with flexible card sizes and column count from CMS */}
        <div 
          className="hidden lg:grid gap-6 justify-center mx-auto mt-6" 
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(280px, 383px))` }}
        >
          {cards.map((card, idx) => (
            <CardItem
              key={idx}
              imageSrc={card.imageSrc}
              imageAlt={card.imageAlt}
              title={card.title}
              descriptionHtml={card.descriptionHtml}
              color1={card.color1}
              color2={card.color2}
              index={idx}
              size={cardSize}
            />
          ))}
        </div>

        {/* Mobile: Horizontal scroll with 16px gap */}
        <div className="lg:hidden overflow-x-auto -mx-4 px-4 scrollbar-hide mt-6">
          <div className="flex gap-4" style={{ width: 'max-content' }}>
            {cards.map((card, idx) => (
              <CardItem
                key={idx}
                imageSrc={card.imageSrc}
                imageAlt={card.imageAlt}
                title={card.title}
                descriptionHtml={card.descriptionHtml}
                color1={card.color1}
                color2={card.color2}
                index={idx}
                size={cardSize}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
