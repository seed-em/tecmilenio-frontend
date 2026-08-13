"use client";

import { Button, SafeHtml } from "./ui";
import { getIcon } from "@/utils/icons";
import {
  asRecord,
  asString,
  getFirstValue,
  getKeyedFirstRecord,
  isRecord,
  toAbsoluteBackendUrl,
} from "@/helpers/cmsRecords";
import { addTargetBlankToExternalLinks } from "@/helpers/htmlContent";

export interface PreFooterProps {
  contentItems?: unknown[];
  className?: string;
}

type PreFooterLink = {
  text?: string;
  href?: string;
  download?: boolean;
  displayMode?: string;
  altText?: string;
  Icon: ReturnType<typeof getIcon>;
};

type PreFooterData = {
  title?: string;
  descriptionHtml?: string;
  bgColor: string;
  primaryLink: PreFooterLink;
  secondaryLink: PreFooterLink;
  hasContent: boolean;
};

const getDownloadHref = (data: Record<string, unknown> | undefined): string | undefined => {
  const file = asRecord(getKeyedFirstRecord(data?.["field_download_file"])?.file);
  return toAbsoluteBackendUrl(asString(file?.uri));
};

const parseLink = (linkField: unknown, FallbackIcon: ReturnType<typeof getIcon>): PreFooterLink => {
  const first = asRecord(((asRecord(linkField)?.["data"] as unknown[]) || [])[0]);
  const data = asRecord(first?.["data"]);
  const displayMode = asString(first?.["display_mode"]);

  const text = getFirstValue(data?.["field_texto_de_link"]);
  const iconName = getFirstValue(data?.["field_icono"]);
  const altText = getFirstValue(data?.["field_alt_text"]);

  const download = displayMode === "link_de_descarga";
  const href = download ? getDownloadHref(data) : getFirstValue(data?.["field_url"]);

  const Icon = iconName ? getIcon(iconName) : FallbackIcon;
  return { text, href, download, displayMode, altText, Icon };
};

const findPreFooterEntry = (contentItems?: unknown[]): Record<string, unknown> | null => {
  if (!Array.isArray(contentItems)) return null;
  return contentItems.find((entry): entry is Record<string, unknown> =>
    isRecord(entry) && entry["bundle"] === "prefooter"
  ) || null;
};

const extractPreFooterData = (prefooterEntry: Record<string, unknown>): PreFooterData => {
  const preData = asRecord(prefooterEntry["data"]);
  const bgColor = getFirstValue(preData?.["field_footer_bg_color"]) || "#00657c";

  const fieldCard = asRecord(preData?.["field_card_prefooter"]);
  const cardList = (fieldCard?.["data"] as unknown[]) ?? [];
  const card = cardList[0] && isRecord(cardList[0]) ? (cardList[0] as Record<string, unknown>) : null;
  const cd = asRecord(card?.["data"]);

  const ArrowForward = getIcon("arrow-forward");
  const title = getFirstValue(cd?.["field_title_card"]);
  const descriptionHtml = getFirstValue(cd?.["field_description_card"]);
  const primaryLink = parseLink(cd?.["field_link_multiuso"], ArrowForward);
  const secondaryLink = parseLink(cd?.["field_link_secundario"], ArrowForward);
  const hasContent = Boolean(title || descriptionHtml || primaryLink.text || secondaryLink.text);

  return { title, descriptionHtml, bgColor, primaryLink, secondaryLink, hasContent };
};

interface PreFooterLinkButtonProps {
  link: PreFooterLink;
  variant: "primary" | "secondary";
}

function PreFooterLinkButton({ link, variant }: PreFooterLinkButtonProps) {
  if (!link.text || !link.href) return null;

  if (variant === "primary") {
    return (
      <Button
        variant="primary"
        segment="professional"
        fullWidth
        textClassName="!py-3.5 !px-5 text-sm lg:text-base"
        href={link.href}
        download={link.download}
        iconRight={<link.Icon style={{ fontSize: 24 }} />}
        aria-label={link.altText}
        iconCircleClassName="w-12 h-12"
      >
        {link.text}
      </Button>
    );
  }

  return (
    <Button
      variant="outline-inverse"
      focus="secondary-a"
      className="focus:!ring-transparent !py-1"
      segment="banner"
      textClassName="text-verde-master-dark-500 group-hover:text-verde-master-medium-500 !ml-0 w-full text-center"
      iconCircleClassName="border-verde-master-dark-500 group-hover:border-verde-master-medium-500 text-verde-master-dark-500 group-hover:bg-verde-master-medium-500 group-hover:text-verde-master-medium-500 min-w-12 !bg-transparent"
      href={link.href}
      download={link.download}
      iconRight={<link.Icon style={{ fontSize: 24 }} />}
      aria-label={link.altText}
      fullWidth
    >
      {link.text}
    </Button>
  );
}

export default function PreFooter({ contentItems, className = "" }: PreFooterProps) {
  const prefooterEntry = findPreFooterEntry(contentItems);
  if (!prefooterEntry) return null;

  const { title, descriptionHtml, bgColor, primaryLink, secondaryLink, hasContent } =
    extractPreFooterData(prefooterEntry);

  if (!hasContent) return null;

  return (
    <section className={`w-full ${className}`}>
      <div className="px-4 lg:px-10 max-w-content mx-auto">
        <div
          className="w-full px-4 min-[361px]:px-8 py-8 lg:py-12 lg:px-[102px] rounded-tr-[56px]"
          style={{ backgroundColor: bgColor }}
        >
          <div className="flex flex-col gap-4 items-start">
            {title ? (
              <h2 className="text-[#090D14]">{title}</h2>
            ) : null}
            {descriptionHtml ? (
              <SafeHtml
                as="div"
                className="text-verde-master-dark-500 w-full text-base lg:text-lg prose prose-invert"
                style={{ fontFamily: "var(--font-mulish)" }}
                html={addTargetBlankToExternalLinks(descriptionHtml)}
              />
            ) : null}

            {(primaryLink.text && primaryLink.href) || (secondaryLink.text && secondaryLink.href) ? (
              <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-center mt-2 w-full lg:w-fit whitespace-nowrap">
                <PreFooterLinkButton link={primaryLink} variant="primary" />
                <PreFooterLinkButton link={secondaryLink} variant="secondary" />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
