"use client";

import React, { useMemo } from "react";
import { Button, SafeHtml } from "@/components/ui";
import { getIcon } from "@/utils/icons";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export interface CardKeyMessageProps {
  payload: CMSPayload;
  className?: string;
}

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value as string;
  }
  return undefined;
};

export default function CardKeyMessage({ payload, className = "" }: CardKeyMessageProps) {
  const data = payload?.data || {};

  const titleText = useMemo(() => getFirstValue(data.field_title_card) || "", [data.field_title_card]);
  const descriptionHtml = useMemo(() => getFirstValue(data.field_description_card) || "", [data.field_description_card]);
  const conclusionText = useMemo(() => getFirstValue(data.field_conclusion_messaje) || "", [data.field_conclusion_messaje]);

  const linkArr = Array.isArray(data.field_link_card?.data) ? data.field_link_card.data : [];
  const linkData = linkArr[0]?.data || {};
  const ctaText = getFirstValue(linkData.field_texto_de_link) || "";
  const ctaHref = getFirstValue(linkData.field_url) || "#";
  const ctaIconName = getFirstValue(linkData.field_icono) || "ic:baseline-arrow-outward";

  const Icon = getIcon(ctaIconName);

  if (!titleText && !descriptionHtml && !conclusionText && !ctaText) return null;

  return (
    <section className={`w-full ${className}`.trim()}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="w-full">
          {titleText ? (
            <h4 className="text-verde-master-dark-500 font-extrabold leading-tight px-4 py-4 lg:px-8 lg:py-6 max-w-[996px] w-fit">
              {titleText}
            </h4>
          ) : null}

          {descriptionHtml ? (
            <SafeHtml
              html={descriptionHtml}
              className="px-4 py-4 lg:px-8 lg:py-4 text-verde-master-dark-500 text-base lg:text-lg leading-relaxed max-w-[690px]"
              style={{ fontFamily: "var(--font-mulish)" }}
            />
          ) : null}

          {conclusionText || ctaText ? (
            <div className="p-4 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
              {conclusionText ? (
                <h6 className="text-verde-master-dark-500 font-bold leading-tight text-2xl lg:text-[28px] text-center lg:text-left">
                  {conclusionText}
                </h6>
              ) : (
                <div />
              )}

              {ctaText ? (
                <div className="flex justify-center lg:justify-end">
                  <Button
                    variant="primary"
                    segment="professional"
                    size="small"
                    href={ctaHref}
                    iconRight={<Icon style={{ fontSize: 24 }} />}
                    textClassName="!px-5 !py-3 whitespace-nowrap !text-base"
                    focus="primary-a"
                    iconCircleClassName="w-12 h-12"
                  >
                    {ctaText}
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
