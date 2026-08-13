"use client";

import React from "react";
import Image from "next/image";

type CMSField = {
  data?: Array<{ value?: string }>;
};

type CMSCardEntry = {
  id?: string | number;
  data?: {
    field_title_card?: CMSField;
    field_description_card?: CMSField;
  };
};

type NumeraliaPayload = {
  id?: string | number;
  data?: {
    field_image?: {
      data?: Record<
        string,
        {
          file?: {
            uri?: string;
            alt?: string;
            focal_point?: { x?: number; y?: number };
          };
        }
      >;
    };
    field_title?: CMSField;
    field_datos?: {
      data?: CMSCardEntry[];
    };
  };
};

const getFirstValue = (field: CMSField | undefined): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value;
  }
  return undefined;
};

const getPlainText = (html?: string): string => {
  if (!html || typeof html !== "string") return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export default function Numeralia({ payload }: { payload: NumeraliaPayload }) {
  const data = payload?.data || {};
  const titleHtml = getFirstValue(data.field_title);
  const title = getPlainText(titleHtml);

  const imageData = data.field_image?.data;
  const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
  const file = firstKey ? imageData?.[firstKey]?.file : undefined;
  const imageSrc = toAbsoluteUrl(file?.uri);
  const imageAlt = file?.alt || "";
  const focalPoint = file?.focal_point;

  const cardsRaw = Array.isArray(data.field_datos?.data) ? data.field_datos?.data : [];
  const cards = cardsRaw
    .map((c, idx) => {
      const cd = c?.data || {};
      const value = getFirstValue(cd.field_title_card);
      const descriptionHtml = getFirstValue(cd.field_description_card);
      const description = getPlainText(descriptionHtml);
      if (!value && !description) return null;
      return {
        id: String(c?.id ?? `numeralia-card-${idx}`),
        value: value ? String(value) : "",
        description,
      };
    })
    .filter(Boolean) as Array<{ id: string; value: string; description: string }>;

  if (!title && cards.length === 0) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 md:px-10">
        <div className="rounded-bl-[32px] rounded-tr-[32px] lg:rounded-bl-[56px] lg:rounded-tr-[56px] overflow-hidden">
          {imageSrc ? (
            <div className="relative w-full h-[200px] lg:h-[300px]">
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                className="object-cover"
                style={{
                  objectFit: "cover",
                  ...(focalPoint?.x != null && focalPoint?.y != null
                    ? { objectPosition: `${focalPoint.x}% ${focalPoint.y}%` }
                    : {}),
                }}
                sizes="(min-width: 1024px) 1200px, 100vw"
              />
            </div>
          ) : null}

          <div className="bg-verde-master-dark-500 text-blanco px-4 py-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 lg:gap-4 items-center justify-between">
              <div className="text-center lg:text-left">
                {title ? (
                  <h6 className="font-extrabold leading-tight">
                    {title}
                  </h6>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
                {cards.map((c) => (
                  <div key={c.id} className="text-center lg:max-w-[229px]">
                    <div className="text-verde-master-bright-500 font-extrabold text-[32px] lg:text-[32px] leading-none mb-2 lg:mb-6">
                      {c.value}
                    </div>
                    <div className="font-bold text-[16px] lg:text-[20px] leading-snug">
                      {c.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
