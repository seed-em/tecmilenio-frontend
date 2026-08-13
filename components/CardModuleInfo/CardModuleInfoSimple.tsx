"use client";

import { useMemo } from "react";
import SafeHtml from "@/components/ui/SafeHtml";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export interface CardModuleInfoSimpleProps {
  payload: CMSPayload;
}

const normalizeCmsText = (text: string): string => {
  return String(text)
    .replace(/[\u200B-\u200D\uFEFF]/g, " ")
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return normalizeCmsText(arr[0].value as string);
  }
  return undefined;
};

export default function CardModuleInfoSimple({ payload }: CardModuleInfoSimpleProps) {
  const data = payload?.data || {};

  const titleText = useMemo(() => {
    return getFirstValue(data.field_title_card) || "";
  }, [data.field_title_card]);

  const descriptionHtml = useMemo(() => {
    return getFirstValue(data.field_description_card) || "";
  }, [data.field_description_card]);

  if (!titleText && !descriptionHtml) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {titleText && (
          <h2 className="text-verde-master-dark-500 font-extrabold leading-tight max-w-[996px] w-full px-0 py-0 mb-6 lg:mb-0 lg:px-8 lg:py-6">
            {titleText}
          </h2>
        )}

        {descriptionHtml && (
          <SafeHtml
            html={descriptionHtml}
            className="text-verde-master-dark-500 text-base lg:text-lg max-w-[690px] w-full px-0 lg:px-8 py-0 lg:py-4"
            style={{ fontFamily: "var(--font-mulish)" }}
          />
        )}
      </div>
    </section>
  );
}
