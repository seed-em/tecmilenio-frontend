"use client";

import { useMemo } from "react";
import AccordionPrograms from "@/components/ui/AccordionPrograms";
import type { AccordionItem } from "@/components/ui";
import ProgramsByFormatTabs, { type ProgramsByFormatRow } from "@/components/study-format-accordion/ProgramsByFormatTabs";
import CampusByFormatCarousel, { type CampusCarouselRow } from "@/components/study-format-accordion/CampusByFormatCarousel";
import { addTargetBlankToExternalLinks, wrapTablesWithScroll } from "@/helpers/htmlContent";
import SafeHtml from "@/components/ui/SafeHtml";
import {
  getField,
  getFieldData,
  getFirstValue,
  isRecord,
  parseWeight,
  type UnknownRecord,
} from "@/helpers/cmsRecords";

const stripSectionTitle = (raw?: string): string =>
  raw ? raw.replace(/<[^>]*>/g, " ").trim() : "";

const getSectionTitle = (entry: { data?: UnknownRecord }): string => {
  const f = entry?.data || {};
  return stripSectionTitle(getFirstValue(getField(f, "field_accordeon_title")));
};

interface StudyFormatView<T> {
  title?: string;
  result: T[];
}

const parseProgramsView = (cd: UnknownRecord): StudyFormatView<ProgramsByFormatRow> => {
  const viewArr = getFieldData(cd, "field_programs_view");
  const view0 = isRecord(viewArr[0]) ? (viewArr[0] as UnknownRecord) : undefined;
  const viewData = isRecord(view0?.data) ? (view0!.data as UnknownRecord) : undefined;
  const title = viewData ? getFirstValue(getField(viewData, "field_title_section")) : undefined;
  const result = Array.isArray(view0?.view_result) ? (view0!.view_result as ProgramsByFormatRow[]) : [];
  return { title, result };
};

const parseCampusView = (cd: UnknownRecord): StudyFormatView<CampusCarouselRow> & { cta?: { text?: string; iconName?: string } } => {
  const viewArr = getFieldData(cd, "field_campus_view");
  const view0 = isRecord(viewArr[0]) ? (viewArr[0] as UnknownRecord) : undefined;
  const viewData = isRecord(view0?.data) ? (view0!.data as UnknownRecord) : undefined;
  const title = viewData ? getFirstValue(getField(viewData, "field_title_section")) : undefined;
  const text = viewData ? getFirstValue(getField(viewData, "field_texto_de_link")) : undefined;
  const iconName = viewData ? getFirstValue(getField(viewData, "field_icono")) : undefined;
  const result = Array.isArray(view0?.view_result) ? (view0!.view_result as CampusCarouselRow[]) : [];
  return { title, result, cta: text || iconName ? { text, iconName } : undefined };
};

interface StudyFormatAccordionContentProps {
  cd: UnknownRecord;
}

function StudyFormatAccordionContent({ cd }: StudyFormatAccordionContentProps) {
  const descHtml = getFirstValue(getField(cd, "field_description_card")) || "";
  const programs = parseProgramsView(cd);
  const campus = parseCampusView(cd);

  return (
    <div className="px-4 lg:px-20 py-6 lg:py-8 flex flex-col gap-6 lg:gap-10">
      {descHtml ? (
        <SafeHtml
          as="div"
          className="max-w-none text-verde-master-dark-500 text-base lg:text-lg"
          style={{ fontFamily: "var(--font-mulish)" }}
          html={addTargetBlankToExternalLinks(wrapTablesWithScroll(descHtml))}
        />
      ) : null}

      {programs.result.length ? (
        <div className="mt-6">
          {programs.title ? (
            <h5 className="text-verde-master-dark-500 font-extrabold mb-6">{programs.title}</h5>
          ) : null}
          <div className="mt-4">
            <ProgramsByFormatTabs viewResult={programs.result} />
          </div>
        </div>
      ) : null}

      {campus.result.length ? (
        <div className="mt-6">
          {campus.title ? (
            <h5 className="text-verde-master-dark-500 font-extrabold">{campus.title}</h5>
          ) : null}
          <div className="mt-4">
            <CampusByFormatCarousel viewResult={campus.result} cta={campus.cta} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

const buildStudyFormatItem = (
  card: unknown,
  idx: number
): (AccordionItem & { weight: number }) | null => {
  const cardEntry = isRecord(card) ? (card as UnknownRecord) : undefined;
  const cd = isRecord(cardEntry?.data) ? (cardEntry!.data as UnknownRecord) : undefined;
  if (!cd) return null;

  const title = (getFirstValue(getField(cd, "field_title_card")) || "").trim();
  if (!title) return null;

  return {
    id: String((cardEntry as UnknownRecord | undefined)?.id ?? `study-format-${idx}`),
    title,
    content: <StudyFormatAccordionContent cd={cd} />,
    defaultOpen: idx === 0,
    wrapperBorder: "b" as const,
    background: "bg-verde-profesional-50",
    backgroundColor: "#F6FCF3",
    weight: parseWeight((cardEntry as UnknownRecord | undefined)?.weight),
  } as AccordionItem & { weight: number };
};

export default function StudyFormatAccordion({
  entry,
}: {
  entry: { id?: string | number; data?: UnknownRecord; display_mode?: string } & UnknownRecord;
}) {
  const sectionTitle = useMemo(() => getSectionTitle(entry), [entry]);

  const items = useMemo<AccordionItem[]>(() => {
    const f = entry?.data || {};
    const cards = getFieldData(f, "field_study_format_card");
    return cards.map((card, idx) => buildStudyFormatItem(card, idx)).filter(Boolean) as Array<AccordionItem & { weight: number }>;
  }, [entry]);

  if (!items.length) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto py-0 overflow-hidden">
        <div className="px-0 lg:px-10">
          <div className="scroll-mt-20 lg:scroll-mt-40 mb-12 last:mb-0">
            {sectionTitle ? (
              <div className="w-full">
                <div className="inline-block bg-transparent w-full lg:max-w-3/4 text-verde-master-dark-500 px-4 py-4 mb-2 lg:px-8 lg:py-6 lg:mb-6">
                  <h2>{sectionTitle}</h2>
                </div>
              </div>
            ) : null}

            <AccordionPrograms items={items} allowMultiple={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
