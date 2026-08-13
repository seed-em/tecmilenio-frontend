"use client";

import { getIcon } from "@/utils/icons";
import Button from "@/components/ui/Button";
import SafeHtml from "@/components/ui/SafeHtml";
import { addTargetBlankToExternalLinks } from "@/helpers/htmlContent";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export interface ContactProps {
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

export default function Contact({ payload, className }: ContactProps) {
  const data = payload?.data || {};

  const title = getFirstValue(data.field_title_section) || "";
  const subtitle = getFirstValue(data.field_subtitle_section) || "";
  const descriptionHtml = getFirstValue(data.field_description) || "";

  const leftItems = Array.isArray(data.field_contact_media?.data) ? data.field_contact_media.data : [];
  const rightItems = Array.isArray(data.field_contact_media_right_col?.data) ? data.field_contact_media_right_col.data : [];

  const linkEntry = Array.isArray(data.field_redirection_link?.data) ? data.field_redirection_link.data[0] : undefined;
  const linkData = linkEntry?.data || {};
  const linkText = getFirstValue(linkData.field_texto_de_link) || "";
  const linkHref = getFirstValue(linkData.field_url) || "";
  const linkIconName = getFirstValue(linkData.field_icono) || "ic:baseline-arrow-forward";
  const LinkIcon = getIcon(linkIconName);

  const renderMediaRow = (item: CMSPayload, key: string) => {
    const id = item?.id ?? key;
    const d = item?.data || {};
    const iconName = getFirstValue(d.field_icono) || "";
    const formattedHtml = getFirstValue(d.field_formatted_text) || "";
    if (!formattedHtml) return null;
    const Icon = getIcon(iconName || "info");

    return (
      <div key={id} className="flex gap-4 items-center py-4">
          <Icon style={{ fontSize: 24 }} />
        <SafeHtml
          as="div"
          className="text-verde-master-dark-500 text-base lg:text-lg leading-relaxed [&_a]:underline [&_a]:text-verde-master-dark-500"
          style={{ fontFamily: "var(--font-mulish)" }}
          html={addTargetBlankToExternalLinks(formattedHtml)}
        />
      </div>
    );
  };

  return (
    <section className={`w-full ${className ?? ""} px-4 lg:px-10`.trim()}>
      <div className="w-full max-w-content mx-auto pt-4 pb-8 lg:pt-6 lg:pb-16 px-4 min-[361px]:px-8 bg-verde-profesional-50">
        {title && (
          <h3 className="text-verde-master-dark-500 font-extrabold leading-tight py-4 lg:py-6">
            {title}
          </h3>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 mt-2 lg:mt-4">
          <div>
            <div className="flex flex-col gap-2">
              {leftItems.map((it: CMSPayload, idx: number) => renderMediaRow(it, `left-${idx}`))}
            </div>
          </div>

          <div>
            {subtitle && (
              <h5 className="text-verde-master-dark-500 font-extrabold leading-tight">
                {subtitle}
              </h5>
            )}

            {descriptionHtml && (
              <SafeHtml
                as="div"
                className="mt-3 text-verde-master-dark-500 text-base lg:text-lg leading-relaxed"
                style={{ fontFamily: "var(--font-mulish)" }}
                html={addTargetBlankToExternalLinks(descriptionHtml)}
              />
            )}

            <div className="mt-6 flex flex-col gap-5">
              {rightItems.map((it: CMSPayload, idx: number) => renderMediaRow(it, `right-${idx}`))}
            </div>

            {linkText && linkHref && (
              <div className="mt-6 flex justify-center lg:justify-start">
                <Button
                  href={linkHref}
                  variant="primary"
                  segment="postgraduates"
                  size="medium"
                  iconRight={<LinkIcon style={{ fontSize: 24 }} />}
                >
                  {linkText}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
