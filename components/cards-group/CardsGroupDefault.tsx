"use client";

import React, { useEffect, useState } from "react";

export interface CardsGroupCard {
  title?: string;
  separator?: "horizontal_line" | "none";
  separatorColor?: string;
  descriptionHtml?: string;
  longDescriptionHtml?: string;
}

export interface CardsGroupProps {
  title?: string;
  descriptionHtml?: string;
  columns?: number;
  cards: CardsGroupCard[];
}

// Defer anchor styling until after mount to avoid SSR/CSR HTML mismatch
const styleAnchors = (html?: string) => {
    if (!html) return html || "";
    if (typeof window === "undefined" || typeof DOMParser === "undefined") return html;
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");
      const anchors = doc.querySelectorAll("a");
      anchors.forEach((a) => {
        a.classList.add(
          "inline-flex",
          "items-center",
          "gap-2",
          "text-verde-master-medium-400",
          "font-extrabold",
          "no-underline",
          "mb-2",
          "text-base",
          "hover:underline"
        );
        const icon = doc.createElement("span");
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = `
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        `;
        a.appendChild(icon);
      });
      return doc.body.innerHTML;
    } catch {
      return html;
    }
  };

const useProcessedHtml = (html?: string) => {
  const [processed, setProcessed] = useState<string>(html || "");
  useEffect(() => {
    setProcessed(styleAnchors(html));
  }, [html]);
  return processed;
};

function CardHtml({ html, className }: { html: string; className: string }) {
  const processed = useProcessedHtml(html);
  return <div className={className} style={{ fontFamily: "var(--font-mulish)" }} dangerouslySetInnerHTML={{ __html: processed }} />;
}

export default function CardsGroup({ title, descriptionHtml, columns = 3, cards }: CardsGroupProps) {
  const cols = Math.max(1, Math.min(4, Number(columns) || 3));
  const gridColsClass =
    cols === 1 ? "lg:grid-cols-1" : cols === 2 ? "lg:grid-cols-2" : cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

  return (
    <div className="w-full px-4 lg:px-[72px] mb-12 max-w-content mx-auto mt-6">
      {title ? (
        <h3 className="text-2xl lg:text-4xl font-bold text-verde-master-dark-500 mb-4 lg:mb-6">{title}</h3>
      ) : null}

      {title && descriptionHtml ? (
        <CardHtml
          html={descriptionHtml}
          className="prose max-w-none text-base lg:text-lg text-verde-master-dark-500 font-normal mb-8 lg:mb-12"
        />
      ) : null}

      <div className={`grid grid-cols-1 ${gridColsClass} gap-6 lg:gap-8`}>
        {cards.map((c, idx) => {
          const hasSeparator = c.separator === "horizontal_line";
          const sepColor = c.separatorColor || "#A13E2E";
          return (
            <div key={idx} className="relative">
              {c.title ? (
                <div className="mb-4">
                  <h6 className="font-bold text-verde-master-dark-500 mb-2 line-clamp-2 leading-6 lg:min-h-[58px]">{c.title}</h6>
                  {hasSeparator && (
                    <div className="h-[4px] w-full" style={{ backgroundColor: sepColor }} />
                  )}
                </div>
              ) : null}
              {c.descriptionHtml ? (
                <CardHtml
                  html={c.descriptionHtml}
                  className="prose max-w-none text-base lg:text-lg text-verde-master-dark-500 font-normal"
                />
              ) : null}
              {c.longDescriptionHtml ? (
                <CardHtml
                  html={c.longDescriptionHtml}
                  className="prose max-w-none text-lg mt-3 text-verde-master-dark-500"
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
