import React from "react";
import FrequentlyAskedQuestions from "@/components/FrequentlyAskedQuestions";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value as string;
  }
  return undefined;
};

export function renderFaqCategory(entry: CMSPayload, idx: number): React.ReactNode | null {
  if (!entry) return null;

  const f = entry.data || {};

  const title = getFirstValue(f.field_campus_principal_title);
  const footerQuestion = getFirstValue(f.field_conclusion_title);
  const footerTextHtml = getFirstValue(f.field_conclusion_messaje_view) || undefined;

  const footerCtaArr = Array.isArray(f.field_principal_link_campus?.data)
    ? f.field_principal_link_campus.data
    : [];
  const footerCtaData = footerCtaArr[0]?.data || {};
  const footerCtaText = getFirstValue(footerCtaData.field_texto_de_link);
  const footerCtaHref = getFirstValue(footerCtaData.field_url);
  const footerCta = footerCtaText ? { label: footerCtaText, href: footerCtaHref } : undefined;

  const viewResult = Array.isArray(entry.view_result) ? entry.view_result : [];
  const viewData = viewResult[0]?.data || {};

  const faqArr = Array.isArray(viewData.freq_asked_questions) ? viewData.freq_asked_questions : [];
  const items = faqArr
    .filter((item: CMSPayload) => typeof item?.question === "string" && item.question)
    .map((item: CMSPayload) => ({
      question: item.question as string,
      answerHtml: typeof item.answer === "string" ? item.answer : "",
    }));

  if (!items.length) return null;

  const categoryLinksArr = Array.isArray(viewData.freq_asked_category_links)
    ? viewData.freq_asked_category_links
    : [];
  const ctas = categoryLinksArr
    .filter((link: CMSPayload) => typeof link?.text === "string" && link.text)
    .map((link: CMSPayload, i: number) => ({
      label: link.text as string,
      href: typeof link.url === "string" ? link.url : undefined,
      isOutline: i > 0,
    }));

  return (
    <FrequentlyAskedQuestions
      key={entry.id ?? `faq-category-${idx}`}
      title={title}
      items={items}
      ctas={ctas}
      footerQuestion={footerQuestion}
      footerTextHtml={footerTextHtml}
      footerCta={footerCta}
    />
  );
}
