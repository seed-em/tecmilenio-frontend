
"use client";

import type { AnchorMenuSection } from "@/components/AnchorMenu";
import { Accordion as AccordionUI, AccordionNoTitleBg } from "@/components/ui";
import AccordionPrograms from "@/components/ui/AccordionPrograms";
import { withSegmentBgColor } from "@/helpers/segmentColors";
import { resolveVariant } from "@/helpers/variants";

type TitleVariant = "intercultural" | "redirection" | "sub" | "default";

const TITLE_WIDE =
  "inline-block bg-transparent w-full lg:max-w-3/4 text-verde-master-dark-500 px-4 py-4 mb-2 lg:px-8 lg:py-6 lg:mb-6";

const TITLE_CLASS: Record<TitleVariant, string> = {
  intercultural: TITLE_WIDE,
  redirection: TITLE_WIDE,
  sub: "inline-block bg-transparent w-full text-verde-master-medium-500 px-4 py-4 lg:px-8 lg:py-6",
  default:
    "inline-block bg-verde-master-dark-500 max-w-[315px] lg:max-w-[max-content] text-blanco pl-6 pr-8 py-4 lg:pl-8 lg:pr-10 lg:py-6 rounded-tr-[56px] mb-0",
};

const TITLE_TEXT_CLASS: Record<TitleVariant, string> = {
  intercultural: "",
  redirection: "text-verde-master-dark-500",
  sub: "text-verde-master-medium-500",
  default: "",
};

export default function Accordion({
  section,
  redirectionLink,
  isSubAccordion,
  interculturalStyle,
}: {
  section: AnchorMenuSection;
  redirectionLink?: { text: string; href: string };
  isSubAccordion?: boolean;
  interculturalStyle?: boolean;
}) {
  const hasRedirection = !!(redirectionLink?.text && redirectionLink?.href);
  const hasAnyItemAction = Array.isArray(section.items)
    ? section.items.some((it) => !!it.action?.href)
    : false;
  const shouldUseNoTitleBg = hasRedirection || hasAnyItemAction;

  const interculturalItems = interculturalStyle
    ? section.items.map(withSegmentBgColor)
    : section.items;

  const titleVariant = resolveVariant<TitleVariant>(
    [
      [interculturalStyle, "intercultural"],
      [hasRedirection, "redirection"],
      [isSubAccordion, "sub"],
    ],
    "default"
  );

  const titleClassName = TITLE_CLASS[titleVariant];
  const titleTextClassName = TITLE_TEXT_CLASS[titleVariant];
  const useMainHeading = titleVariant === "intercultural" || titleVariant === "redirection";

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto py-0 overflow-hidden">
        <div className="px-0 lg:px-10">
          <div id={section.id} className="scroll-mt-20 lg:scroll-mt-40 mb-12 last:mb-0">
            <div className="w-full">
              <div className={titleClassName}>
                {useMainHeading ? (
                  <h2>{section.label}</h2>
                ) : (
                  <h4 className={titleTextClassName}>{section.label}</h4>
                )}
              </div>
            </div>
            {interculturalStyle ? (
              <AccordionPrograms items={interculturalItems} allowMultiple={false} action={redirectionLink} />
            ) : shouldUseNoTitleBg ? (
              <AccordionNoTitleBg items={section.items} allowMultiple={false} action={redirectionLink} />
            ) : (
              <AccordionUI items={section.items} allowMultiple={false} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

