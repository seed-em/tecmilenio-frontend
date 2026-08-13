"use client";

import React, { useMemo } from "react";
import AccordionPrograms, { type AccordionItem } from "@/components/ui/AccordionPrograms";
import ColumnsScroller, { type ColumnItem } from "@/components/ui/ColumnsScroller";
import { distanceKm, useStoredUserLocationCoords } from "@/hooks/useUserLocation";
import {
  getField,
  getFieldData,
  getFirstValue,
  isRecord,
  stripHtmlToText,
  type UnknownRecord,
} from "@/helpers/cmsRecords";
import {
  compareAlpha,
  getExploreText,
  getOfferBgColor500,
  normalizeCmsHref,
  parseWeight,
  sanitizeDescriptionHtml,
} from "@/helpers/programsAccordionShared";

const getFirstValuePrimitive = (field: unknown): string | number | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const v = (arr[0] as UnknownRecord).value;
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  return undefined;
};


type SortMeta =
  | { hasLocation: true; distKm: number }
  | { hasLocation: false };

type ColumnSortInfo = {
  __sortTitle: string;
  __sortMeta: SortMeta;
  __weightProgram?: number;
};

type AccordionGroup = {
  title: string;
  weight?: number;
  exploreHref?: string;
  nonExpandable?: boolean;
  backgroundColor?: string;
  columns: Array<ColumnItem & ColumnSortInfo>;
};

const getNearestCampusMeta = (rowData: UnknownRecord, userCoords: ReturnType<typeof useStoredUserLocationCoords>): SortMeta => {
  if (!userCoords) return { hasLocation: false };

  const campusArr = getFieldData(rowData, "field_campus");
  let best = Number.POSITIVE_INFINITY;
  let found = false;

  campusArr.forEach((c) => {
    if (!isRecord(c)) return;
    const loc = (c as UnknownRecord).field_location;
    if (!isRecord(loc)) return;
    const lat = (loc as UnknownRecord).field_lat;
    const lng = (loc as UnknownRecord).field_lng;
    if (typeof lat !== "number" || !Number.isFinite(lat)) return;
    if (typeof lng !== "number" || !Number.isFinite(lng)) return;
    const d = distanceKm(userCoords, { latitude: lat, longitude: lng });
    if (d < best) {
      best = d;
      found = true;
    }
  });

  return found ? { hasLocation: true, distKm: best } : { hasLocation: false };
};

const buildParentPage = (rowData: UnknownRecord, isProgramByTypeView: boolean) => {
  if (!isProgramByTypeView) return undefined;
  const parentArr = getFieldData(rowData, "field_parent_page");
  const p0 = isRecord(parentArr[0]) ? (parentArr[0] as UnknownRecord) : undefined;
  if (!p0) return undefined;
  const idRaw = (p0 as UnknownRecord).id;
  const id = typeof idRaw === "string" || typeof idRaw === "number" ? String(idRaw) : undefined;
  const title = typeof (p0 as UnknownRecord).title === "string" ? String((p0 as UnknownRecord).title).trim() : "";
  const fullUrl = typeof (p0 as UnknownRecord).full_url === "string" ? String((p0 as UnknownRecord).full_url).trim() : "";
  if (!title) return undefined;
  return { id, title, fullUrl };
};

const getOfferInfo = (rowData: UnknownRecord) => {
  const offerArr = getFieldData(rowData, "field_offer_type");
  const offer0 = isRecord(offerArr[0]) ? (offerArr[0] as UnknownRecord) : undefined;
  const offerTitle = offer0 && typeof offer0.name === "string" ? offer0.name : undefined;
  const offerTidRaw = offer0 ? (offer0 as UnknownRecord).tid : undefined;
  const offerTid = typeof offerTidRaw === "string" || typeof offerTidRaw === "number" ? String(offerTidRaw) : undefined;
  const exploreHref = offer0 && typeof offer0.field_explorar_campus_acordeon === "string" ? offer0.field_explorar_campus_acordeon : undefined;
  const offerWeight = offer0 ? parseWeight((offer0 as UnknownRecord).field_weight) : undefined;
  const addToAccordionRaw = offer0 ? (offer0 as UnknownRecord).field_add_to_accordion : undefined;
  const nonExpandable = String(addToAccordionRaw || "") === "1";
  return { offerTitle, offerTid, exploreHref, offerWeight, nonExpandable };
};

const getHeroInfo = (rowData: UnknownRecord) => {
  const heroArr = getFieldData(rowData, "field_hero");
  const heroEntry = heroArr[0];
  const heroRec = isRecord(heroEntry) ? (heroEntry as UnknownRecord) : undefined;
  const heroData = isRecord(heroRec?.data) ? (heroRec!.data as UnknownRecord) : undefined;
  const heroTitleHtml = getFirstValue(getField(heroData, "field_title"));
  const heroDescHtml = getFirstValue(getField(heroData, "field_description"));
  const rowTitle = getFirstValue(getField(rowData, "title"));
  const sortTitle = (rowTitle || stripHtmlToText(heroTitleHtml) || "").trim();
  return { heroTitleHtml, heroDescHtml, sortTitle };
};

const parseWeightProgram = (rowData: UnknownRecord) => {
  const fw = getField(rowData, "field_weight_program");
  if (!isRecord(fw)) return undefined;
  const first = getFirstValuePrimitive(fw);
  return parseWeight(first);
};

const RowDescription = ({ safeDescHtml }: { safeDescHtml: string }) => (
  <div>
    {safeDescHtml ? (
      <div
        className="mt-4 prose max-w-none text-verde-master-dark-500 [&_p]:m-0"
        style={{ fontFamily: "var(--font-mulish)" }}
        dangerouslySetInnerHTML={{ __html: safeDescHtml }}
      />
    ) : null}
  </div>
);

const compareByColumnWeight = (awp: unknown, bwp: unknown): number | undefined => {
  const aHasW = typeof awp === "number" && Number.isFinite(awp);
  const bHasW = typeof bwp === "number" && Number.isFinite(bwp);

  if (!aHasW && !bHasW) return undefined;
  if (aHasW && !bHasW) return -1;
  if (!aHasW && bHasW) return 1;
  if (awp !== bwp) return (awp as number) - (bwp as number);
  return undefined;
};

const compareByColumnMeta = (
  am: SortMeta,
  bm: SortMeta,
  aTitle: string,
  bTitle: string
): number => {
  if (am.hasLocation && bm.hasLocation) {
    if (am.distKm !== bm.distKm) return am.distKm - bm.distKm;
    return compareAlpha(aTitle, bTitle);
  }

  if (am.hasLocation && !bm.hasLocation) return -1;
  if (!am.hasLocation && bm.hasLocation) return 1;

  return compareAlpha(aTitle, bTitle);
};

const sortColumnItems = (a: ColumnItem & ColumnSortInfo, b: ColumnItem & ColumnSortInfo): number => {
  const weightDiff = compareByColumnWeight(a.__weightProgram, b.__weightProgram);
  if (weightDiff !== undefined) return weightDiff;

  return compareByColumnMeta(
    a.__sortMeta,
    b.__sortMeta,
    String(a.__sortTitle || ""),
    String(b.__sortTitle || "")
  );
};

const sortGroups = (a: AccordionGroup, b: AccordionGroup): number => {
  const aw = a.weight ?? Number.POSITIVE_INFINITY;
  const bw = b.weight ?? Number.POSITIVE_INFINITY;
  if (aw !== bw) return aw - bw;
  return compareAlpha(a.title, b.title);
};

const processAccordionRow = (
  row: unknown,
  grouped: Map<string, AccordionGroup>,
  isProgramByTypeView: boolean,
  userCoords: ReturnType<typeof useStoredUserLocationCoords>
) => {
  if (!isRecord(row)) return;
  const rowData = isRecord(row.data) ? (row.data as UnknownRecord) : {};

  const parentPage = buildParentPage(rowData, isProgramByTypeView);
  const offer = getOfferInfo(rowData);

  if (!parentPage && !offer.offerTid && !offer.offerTitle) return;

  const groupTitle = parentPage?.title || offer.offerTitle || "Programas";
  const groupKey = parentPage?.id
    ? `parent:${parentPage.id}`
    : parentPage
    ? `parent:${groupTitle}`
    : offer.offerTid ?? offer.offerTitle!;
  const exploreHrefFinal = parentPage?.fullUrl
    ? normalizeCmsHref(parentPage.fullUrl)
    : normalizeCmsHref(offer.exploreHref);

  const group = grouped.get(groupKey) || {
    title: groupTitle,
    weight: offer.offerWeight,
    exploreHref: exploreHrefFinal,
    nonExpandable: offer.nonExpandable,
    backgroundColor: getOfferBgColor500(offer.offerTitle),
    columns: [],
  };
  if (group.weight === undefined && offer.offerWeight !== undefined) group.weight = offer.offerWeight;
  if (!group.exploreHref && exploreHrefFinal) group.exploreHref = exploreHrefFinal;
  if (group.nonExpandable === undefined) group.nonExpandable = offer.nonExpandable;
  if (!group.backgroundColor) group.backgroundColor = getOfferBgColor500(offer.offerTitle);

  const { sortTitle, heroDescHtml } = getHeroInfo(rowData);
  const weightProgram = parseWeightProgram(rowData);
  const safeDescHtml = sanitizeDescriptionHtml(heroDescHtml);

  const column: ColumnItem & ColumnSortInfo = {
    title: sortTitle || undefined,
    react: <RowDescription safeDescHtml={safeDescHtml} />,
    __sortTitle: sortTitle,
    __sortMeta: getNearestCampusMeta(rowData, userCoords),
    __weightProgram: weightProgram,
  };

  if (!group.nonExpandable) {
    group.columns.push(column);
  }
  grouped.set(groupKey, group);
};

export default function ProgramsAccordionClient({
  entry,
  idx,
  sectionId,
  lang,
}: {
  entry: { id?: string | number; data?: UnknownRecord } & UnknownRecord;
  idx: number;
  sectionId: string;
  lang: "en" | "es";
}) {
  const userCoords = useStoredUserLocationCoords();

  const sectionLabel = useMemo(() => {
    return getFirstValue(getField(entry.data, "field_campus_principal_title")) || "Programas";
  }, [entry.data]);

  const exploreText = useMemo(() => {
    return getFirstValue(getField(entry.data, "field_link_text")) || getExploreText(lang);
  }, [entry.data, lang]);

  const isProgramByTypeView = useMemo(() => {
    const raw = getFirstValue(getField(entry.data, "field_view_id"));
    return String(raw || "").trim() === "program_by_type";
  }, [entry.data]);

  const showExploreButton = useMemo(() => {
    const raw = getFirstValue(getField(entry.data, "field_disable_btn_explore"));
    return String(raw || "").trim() === "0";
  }, [entry.data]);

  const items = useMemo<AccordionItem[]>(() => {
    const viewResult = Array.isArray(entry.view_result) ? (entry.view_result as unknown[]) : [];
    const grouped = new Map<string, AccordionGroup>();
    viewResult.forEach((row) => processAccordionRow(row, grouped, isProgramByTypeView, userCoords));
    grouped.forEach((g) => {
      if (!g.nonExpandable) g.columns.sort(sortColumnItems);
    });
    const groups = Array.from(grouped.values()).sort(sortGroups);

    return groups.map((g, groupIdx) => ({
      id: `programa-${idx}-group-${groupIdx}`,
      title: g.title,
      content: g.nonExpandable ? undefined : (
        <div className="px-6 lg:px-10 py-6 lg:py-8">
          <ColumnsScroller columns={g.columns} mobileScrollMinColumns={2} />
        </div>
      ),
      action: showExploreButton && g.exploreHref ? { text: exploreText, href: g.exploreHref } : undefined,
      backgroundColor: g.backgroundColor,
      nonExpandable: g.nonExpandable,
    }));
  }, [entry, exploreText, idx, isProgramByTypeView, showExploreButton, userCoords]);

  if (!items.length) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto py-0 overflow-hidden">
        <div className="px-0 lg:px-10">
          <div id={sectionId} className="scroll-mt-20 lg:scroll-mt-40 mb-12 last:mb-0">
            <div className="w-full">
              <div className="inline-block bg-transparent w-full lg:max-w-3/4 text-verde-master-dark-500 px-4 py-4 mb-2 lg:px-8 lg:py-6 lg:mb-6">
                <h2>{sectionLabel}</h2>
              </div>
            </div>

            <AccordionPrograms items={items} allowMultiple={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
