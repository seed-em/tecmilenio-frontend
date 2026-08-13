"use client";

import { useMemo, useState } from "react";
import { isRecord, UnknownRecord, getFirstValue, getFieldData, stripHtmlToText } from "@/helpers/cmsRecords";

export type CourseCategory = {
  id: string;
  title: string;
  description: string;
  ctaText: string;
  href: string;
  iconName?: string;
};

export type CourseCard =
  | CourseCategory
  | { id: string; title: string; ctaText: string; href: string; description?: string; iconName?: string };

function chunk<T>(items: T[], size: number): T[][] {
  if (size <= 0) return [items];
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

export function useMoreCourses(data: UnknownRecord | undefined) {
  const sectionTitle = getFirstValue(data?.field_title_card_group) || "";

  const categories: CourseCategory[] = useMemo(() => {
    const cards = getFieldData(data, "field_know_more_cards");

    return cards
      .map((c): CourseCategory | null => {
        if (!isRecord(c)) return null;
        const cd = isRecord(c.data) ? (c.data as UnknownRecord) : undefined;
        const idRaw = c.id;
        const id = typeof idRaw === "string" || typeof idRaw === "number" ? String(idRaw) : "";

        const title = getFirstValue(cd?.field_title_card) || "";
        const description = stripHtmlToText(getFirstValue(cd?.field_description_card));

        const links = getFieldData(cd, "field_links_card");
        const link0 = links[0];
        const linkData = isRecord(link0) && isRecord(link0.data) ? (link0.data as UnknownRecord) : undefined;
        const ctaText = getFirstValue(linkData?.field_texto_de_link) || "";
        const href = getFirstValue(linkData?.field_url) || "#";
        const iconName = getFirstValue(linkData?.field_icono) || undefined;

        if (!id || !title) return null;
        return { id, title, description, ctaText, href, iconName };
      })
      .filter(Boolean) as CourseCategory[];
  }, [data]);

  const conclusionTitle = getFirstValue(data?.field_link_conclusion_title) || "";
  const conclusionLinkArr = getFieldData(data, "field_conclusion_link_card_group");
  const conclusionLink0 = conclusionLinkArr[0];
  const conclusionLinkData =
    isRecord(conclusionLink0) && isRecord(conclusionLink0.data) ? (conclusionLink0.data as UnknownRecord) : undefined;
  const conclusionCtaText = getFirstValue(conclusionLinkData?.field_texto_de_link) || "";
  const conclusionHref = getFirstValue(conclusionLinkData?.field_url) || "#";
  const conclusionIconName = getFirstValue(conclusionLinkData?.field_icono) || "";

  const [mobilePage, setMobilePage] = useState(1);
  const mobileItemsPerPage = 5;
  const mobileTotalPages = Math.max(1, Math.ceil(categories.length / mobileItemsPerPage));
  const mobileStart = (mobilePage - 1) * mobileItemsPerPage;
  const mobileVisibleItems = categories.slice(mobileStart, mobileStart + mobileItemsPerPage);

  const desktopCards: CourseCard[] = useMemo(() => {
    if (!conclusionTitle || !conclusionCtaText) return categories;
    return [
      ...categories,
      {
        id: "skilling-center",
        title: conclusionTitle,
        ctaText: conclusionCtaText,
        href: conclusionHref,
        iconName: conclusionIconName || undefined,
      },
    ];
  }, [categories, conclusionCtaText, conclusionHref, conclusionIconName, conclusionTitle]);

  const [desktopPage, setDesktopPage] = useState(1);
  const desktopItemsPerPage = 11;
  const desktopTotalPages = Math.max(1, Math.ceil(categories.length / desktopItemsPerPage));
  const desktopStart = (desktopPage - 1) * desktopItemsPerPage;
  const pagedDesktopCards = useMemo(() => {
    const slice = categories.slice(desktopStart, desktopStart + desktopItemsPerPage);
    const skilling = desktopCards.find((c) => c.id === "skilling-center");
    return skilling ? [...slice, skilling] : slice;
  }, [categories, desktopCards, desktopStart]);

  const desktopRows = useMemo(() => chunk(pagedDesktopCards, 4), [pagedDesktopCards]);

  return {
    sectionTitle,
    categories,
    conclusionTitle,
    conclusionCtaText,
    conclusionHref,
    conclusionIconName,
    mobilePage,
    setMobilePage,
    mobileTotalPages,
    mobileVisibleItems,
    desktopPage,
    setDesktopPage,
    desktopTotalPages,
    desktopRows,
  };
}
