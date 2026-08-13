import React from "react";
import FaqResultsAccordion, { type FaqItem as FaqAccordionItem } from "@/components/FaqResultsAccordion";

type UnknownRecord = Record<string, unknown>;

type ContentEntry = {
  id?: string | number;
  display_mode?: string;
  data?: UnknownRecord;
};

const isRecord = (v: unknown): v is UnknownRecord => Boolean(v) && typeof v === "object";

const getField = (obj: UnknownRecord | undefined, key: string): unknown => {
  return obj ? obj[key] : undefined;
};

const getFieldData = (obj: UnknownRecord | undefined, key: string): unknown[] => {
  const field = getField(obj, key);
  if (!isRecord(field)) return [];
  const data = (field as UnknownRecord).data;
  return Array.isArray(data) ? (data as unknown[]) : [];
};

const getFirstValue = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const v = (arr[0] as UnknownRecord).value;
  return typeof v === "string" ? v : undefined;
};

const getTagNames = (field: unknown): string[] => {
  if (!isRecord(field)) return [];
  const arr = field.data;
  if (!Array.isArray(arr)) return [];
  return arr
    .map((x) => {
      if (!isRecord(x)) return undefined;
      const name = (x as UnknownRecord).name;
      return typeof name === "string" ? name : undefined;
    })
    .filter((x): x is string => typeof x === "string" && x.trim().length > 0);
};

export function renderFaqAccordion({
  entry,
  idx,
  query,
  onClear,
  foundNumberMessage,
  noResultsText,
  clearResultsText,
  restartText,
}: {
  entry: ContentEntry;
  idx: number;
  query: string;
  onClear: () => void;
  foundNumberMessage?: string;
  noResultsText?: string;
  clearResultsText?: string;
  restartText?: string;
}) {
  if (entry.display_mode !== "freq_questions_acordion") return null;

  const f = (entry.data || {}) as UnknownRecord;
  const rawCats = getFieldData(f, "field_freq_questions_categories") as Array<{ id?: unknown; data?: UnknownRecord }>;

  const items: FaqAccordionItem[] = [];
  rawCats.forEach((cat, cIdx) => {
    const catData = (cat?.data || {}) as UnknownRecord;
    const categoryId = typeof cat?.id === "number" || typeof cat?.id === "string" ? String(cat.id) : `faq-cat-${cIdx}`;
    const categoryLabel = getFirstValue(getField(catData, "field_category_title")) || "";

    const linksArr = getFieldData(catData, "field_category_links") as Array<{ data?: UnknownRecord }>;
    const l0 = linksArr[0]?.data || {};
    const l1 = linksArr[1]?.data || {};
    const actions =
      linksArr.length > 0
        ? {
            primary: {
              text: getFirstValue(getField(l0, "field_texto_de_link")) || "",
              href: getFirstValue(getField(l0, "field_url")) || "",
            },
            secondary:
              linksArr.length > 1
                ? {
                    text: getFirstValue(getField(l1, "field_texto_de_link")) || "",
                    href: getFirstValue(getField(l1, "field_url")) || "",
                  }
                : undefined,
          }
        : undefined;

    const questionsArr = getFieldData(catData, "field_questions") as Array<{ id?: unknown; data?: UnknownRecord }>;
    questionsArr.forEach((q, qIdx) => {
      const qData = (q?.data || {}) as UnknownRecord;
      const questionId = typeof q?.id === "number" || typeof q?.id === "string" ? String(q.id) : `faq-q-${qIdx}`;
      const question = getFirstValue(getField(qData, "field_title_question")) || "";
      const answerHtml = getFirstValue(getField(qData, "field_description")) || "";
      const tags = getTagNames(getField(qData, "field_tags"));

      items.push({
        id: `${categoryId}-${questionId}`,
        categoryId,
        categoryLabel,
        question,
        answerHtml,
        tags,
        accordionActions:
          actions && (actions.primary?.href || actions.secondary?.href)
            ? {
                primary: actions.primary?.href ? actions.primary : undefined,
                secondary: actions.secondary?.href ? actions.secondary : undefined,
              }
            : undefined,
      });
    });
  });

  return (
    <FaqResultsAccordion
      key={entry.id ?? `faq-accordion-${idx}`}
      items={items}
      query={query}
      onClear={onClear}
      foundNumberMessage={foundNumberMessage}
      noResultsText={noResultsText}
      clearResultsText={clearResultsText}
      restartText={restartText}
    />
  );
}
