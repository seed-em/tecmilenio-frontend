import React from "react";
import EmbeddedForm from "@/components/EmbeddedForm";
import { getFirstValue } from "@/helpers/cmsRecords";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export function renderEmbeddedForm(entry: CMSPayload, idx: number): React.ReactNode | null {
  if (!entry) return null;

  const f = entry.data || {};

  const title = getFirstValue(f.field_title_section);
  const descriptionHtml = getFirstValue(f.field_description);
  const formUrl = getFirstValue(f.field_external_form_url);

  const linkArr = Array.isArray(f.field_link_multiuso?.data) ? f.field_link_multiuso.data : [];
  const linkEntry = linkArr[0];
  const linkData = linkEntry?.data || {};
  const buttonText = getFirstValue(linkData.field_texto_de_link);
  const buttonHref = getFirstValue(linkData.field_url);
  const buttonIconName = getFirstValue(linkData.field_icono);

  if (!formUrl && !title && !descriptionHtml) return null;

  return (
    <EmbeddedForm
      key={entry.id ?? `embedded-form-${idx}`}
      title={title}
      descriptionHtml={descriptionHtml}
      buttonText={buttonText}
      buttonHref={buttonHref}
      buttonIconName={buttonIconName}
      formUrl={formUrl}
    />
  );
}
