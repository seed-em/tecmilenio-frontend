import React from "react";
import AccordionPrograms, { type AccordionItem } from "@/components/ui/AccordionPrograms";
import ColumnsScroller, { type ColumnItem } from "@/components/ui/ColumnsScroller";
import SafeHtml from "@/components/ui/SafeHtml";

import {
  asRecord,
  asString,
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


type ProgramGroup = {
  title: string;
  weight?: number;
  exploreHref?: string;
  backgroundColor?: string;
  columns: ColumnItem[];
};

type OfferInfo = {
  offerTitle?: string;
  offerTid?: string;
  exploreHref?: string;
  offerWeight?: number;
};

const extractOfferInfo = (rowData: UnknownRecord): OfferInfo => {
  const offer0 = asRecord(getFieldData(rowData, "field_offer_type")[0]);
  const offerTidRaw = offer0?.tid;
  return {
    offerTitle: asString(offer0?.name),
    offerTid:
      typeof offerTidRaw === "string" || typeof offerTidRaw === "number" ? String(offerTidRaw) : undefined,
    exploreHref: asString(offer0?.field_explorar_campus_acordeon),
    offerWeight: offer0 ? parseWeight(offer0.field_weight) : undefined,
  };
};

const buildProgramColumn = (rowData: UnknownRecord): ColumnItem => {
  const heroRec = asRecord(getFieldData(rowData, "field_hero")[0]);
  const heroData = asRecord(heroRec?.data);
  const heroTitleHtml = getFirstValue(getField(heroData, "field_title"));
  const heroDescHtml = getFirstValue(getField(heroData, "field_description"));

  const rowTitle = getFirstValue(getField(rowData, "title"));
  const sortTitle = (rowTitle || stripHtmlToText(heroTitleHtml) || "").trim();
  const safeDescHtml = sanitizeDescriptionHtml(heroDescHtml);

  return {
    title: sortTitle || undefined,
    react: (
      <div>
        {heroDescHtml ? (
          <SafeHtml
            as="div"
            className="mt-4 prose max-w-none text-verde-master-dark-500 [&_p]:m-0"
            style={{ fontFamily: "var(--font-mulish)" }}
            html={safeDescHtml}
          />
        ) : null}
      </div>
    ),
  };
};

const resolveProgramGroup = (grouped: Map<string, ProgramGroup>, groupKey: string, offer: OfferInfo): ProgramGroup => {
  const group =
    grouped.get(groupKey) ||
    ({
      title: offer.offerTitle || "Programas",
      weight: offer.offerWeight,
      exploreHref: normalizeCmsHref(offer.exploreHref),
      backgroundColor: getOfferBgColor500(offer.offerTitle),
      columns: [],
    } as ProgramGroup);

  if (group.weight === undefined && offer.offerWeight !== undefined) group.weight = offer.offerWeight;
  if (!group.exploreHref && offer.exploreHref) group.exploreHref = normalizeCmsHref(offer.exploreHref);
  if (!group.backgroundColor) group.backgroundColor = getOfferBgColor500(offer.offerTitle);

  return group;
};

const addRowToGroups = (row: unknown, grouped: Map<string, ProgramGroup>): void => {
  if (!isRecord(row)) return;
  const rowData = asRecord(row.data) ?? {};

  const offer = extractOfferInfo(rowData);
  if (!offer.offerTid && !offer.offerTitle) return;

  const groupKey = offer.offerTid ?? offer.offerTitle!;
  const group = resolveProgramGroup(grouped, groupKey, offer);

  group.columns.push(buildProgramColumn(rowData));
  grouped.set(groupKey, group);
};

export function renderProgramsAccordion({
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
  const sectionLabel = getFirstValue(getField(entry.data, "field_campus_principal_title")) || "Programas";
  const exploreText = getFirstValue(getField(entry.data, "field_link_text")) || getExploreText(lang);

  const viewResult = Array.isArray(entry.view_result) ? (entry.view_result as unknown[]) : [];

  const grouped = new Map<string, ProgramGroup>();

  viewResult.forEach((row) => addRowToGroups(row, grouped));

  grouped.forEach((g) => {
    g.columns.sort((a, b) => compareAlpha(String(a.title || ""), String(b.title || "")));
  });

  const groups = Array.from(grouped.values()).sort((a, b) => {
    const aw = a.weight ?? Number.POSITIVE_INFINITY;
    const bw = b.weight ?? Number.POSITIVE_INFINITY;
    if (aw !== bw) return aw - bw;
    return compareAlpha(a.title, b.title);
  });

  const items: AccordionItem[] = groups.map((g, groupIdx) => ({
    id: `programa-${idx}-group-${groupIdx}`,
    title: g.title,
    content: (
      <div className="px-6 lg:px-10 py-6 lg:py-8">
        <ColumnsScroller columns={g.columns} mobileScrollMinColumns={2} />
      </div>
    ),
    action: g.exploreHref ? { text: exploreText, href: g.exploreHref } : undefined,
    backgroundColor: g.backgroundColor,
  }));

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
