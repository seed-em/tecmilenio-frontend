import React from "react";
import Carousel, { type CarouselItem, type CarouselProps } from "@/components/Carousel";
import { getFirstValue } from "@/helpers/cmsRecords";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export function buildCarouselProps(payload: CMSPayload): CarouselProps | null {
  if (!payload) return null;
  const bundle = payload?.bundle as string | undefined;
  if (bundle !== "carrusel") return null;

  const displayMode = payload?.display_mode as string | undefined;
  if (displayMode !== "default" && displayMode !== "accreditations_carrusel") return null;

  const data = payload?.data || {};

  const titleRaw = getFirstValue(data.field_title_section);
  const title = titleRaw && titleRaw.trim().length > 0 ? titleRaw : undefined;

  const descriptionRaw = getFirstValue(data.field_description);
  const descriptionHtml = descriptionRaw && descriptionRaw.trim().length > 0 ? descriptionRaw : undefined;

  const cardsField = data.field_carousel_cards;
  const cardsArr = Array.isArray(cardsField?.data) ? cardsField.data : [];

  const items: CarouselItem[] = (cardsArr || [])
    .map((c: CMSPayload, idx: number): CarouselItem | null => {
      const cd = c?.data || {};
      const imageData = cd.field_image?.data;
      const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
      const file = firstKey ? imageData[firstKey]?.file : undefined;
      const imageSrc = toAbsoluteUrl(file?.uri);
      if (!imageSrc) return null;

      const itemTitleRaw = getFirstValue(cd.field_title_card);
      const itemTitle = itemTitleRaw && itemTitleRaw.trim().length > 0 ? itemTitleRaw : undefined;

      const itemDescRaw = getFirstValue(cd.field_description_card);
      const itemDescriptionHtml = itemDescRaw && itemDescRaw.trim().length > 0 ? itemDescRaw : undefined;

      const redirectRaw = getFirstValue(cd.field_redirect_url);
      const redirectUrl = redirectRaw && redirectRaw.trim().length > 0 ? redirectRaw.trim() : undefined;

      return {
        id: typeof c?.id === "string" || typeof c?.id === "number" ? String(c.id) : `${payload?.id ?? "carousel"}-${idx}`,
        imageSrc,
        imageAlt: typeof file?.alt === "string" ? file.alt : itemTitle,
        title: itemTitle,
        descriptionHtml: itemDescriptionHtml,
        redirectUrl,
      };
    })
    .filter((x: CarouselItem | null): x is CarouselItem => Boolean(x));

  if (!items || items.length === 0) return null;

  return { title, descriptionHtml, items };
}

export function processCarousel(payload: CMSPayload): React.ReactNode | null {
  const props = buildCarouselProps(payload);
  return props ? <Carousel {...props} /> : null;
}
