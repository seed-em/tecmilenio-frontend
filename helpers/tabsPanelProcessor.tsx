import React from "react";
import TabsPanel from "@/components/TabsPanel";
import getIcon from "@/utils/icons";
import type { AccordionPrimaryTab, AccordionPanelItem } from "@/components/tabs-panel/TabsWithAccordionPanel";
import type { PrimaryTabItem, SecondaryTabItem, TabButtonConfig } from "@/components/tabs-panel/TabsWithSecondaryPanel";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value as string;
  }
  return undefined;
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return base ? `${base}${path}` : path;
};

const getDownloadHref = (linkData: CMSPayload): string | undefined => {
  const fileField = linkData?.field_download_file;
  if (!fileField || typeof fileField !== "object") return undefined;
  const data = fileField.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) return undefined;
  const firstKey = Object.keys(data)[0];
  if (!firstKey) return undefined;
  const uri = data[firstKey]?.file?.uri;
  return typeof uri === "string" ? toAbsoluteUrl(uri) : undefined;
};

const parseLinkExtendido = (
  linkArr: CMSPayload[]
): { text?: string; href?: string; download?: boolean; iconName?: string } | undefined => {
  if (!Array.isArray(linkArr) || linkArr.length === 0) return undefined;
  const linkData = linkArr[0]?.data;
  if (!linkData) return undefined;

  const text = getFirstValue(linkData.field_texto_de_link);
  if (!text) return undefined;

  const iconName = getFirstValue(linkData.field_icono);
  const downloadHref = getDownloadHref(linkData);
  const urlHref = getFirstValue(linkData.field_url);

  if (downloadHref) {
    return { text, href: downloadHref, download: true, iconName };
  }
  return { text, href: urlHref, download: false, iconName };
};

const parseScholarshipCard = (card: CMSPayload, cardIdx: number): AccordionPanelItem | null => {
  const cd = card?.data || {};

  const title = getFirstValue(cd.field_title_card);
  if (!title) return null;

  const content = getFirstValue(cd.field_description_card) ?? "";

  const primaryLinkArr = Array.isArray(cd.field_link_multiuso?.data) ? cd.field_link_multiuso.data : [];
  const secondaryLinkArr = Array.isArray(cd.field_link_secundario?.data) ? cd.field_link_secundario.data : [];

  const primaryLink = parseLinkExtendido(primaryLinkArr);
  const secondaryLink = parseLinkExtendido(secondaryLinkArr);

  const primaryButton = primaryLink
    ? {
        text: primaryLink.text!,
        href: primaryLink.href,
        download: primaryLink.download,
        iconRight: primaryLink.iconName
          ? React.createElement(getIcon(primaryLink.iconName))
          : undefined,
      }
    : undefined;

  const secondaryButton = secondaryLink
    ? {
        text: secondaryLink.text!,
        href: secondaryLink.href,
        download: secondaryLink.download,
        iconRight: secondaryLink.iconName
          ? React.createElement(getIcon(secondaryLink.iconName))
          : undefined,
      }
    : undefined;

  return {
    id: String(card?.id ?? `card-${cardIdx}`),
    title,
    content,
    defaultOpen: cardIdx === 0,
    primaryButton,
    secondaryButton,
  };
};

const parseAccordionTab = (tab: CMSPayload, tabIdx: number): AccordionPrimaryTab | null => {
  const tabData = tab?.data || {};
  const label = getFirstValue(tabData.field_tab_label);
  if (!label) return null;

  const childrenArr: CMSPayload[] = Array.isArray(tabData.field_tabs_or_cards_goup_child?.data)
    ? tabData.field_tabs_or_cards_goup_child.data
    : [];

  const accordionItems: AccordionPanelItem[] = [];
  let globalCardIdx = 0;

  for (const child of childrenArr) {
    if (child?.display_mode !== "acordion_cards_group") continue;
    const scholarshipCardsArr: CMSPayload[] = Array.isArray(child?.data?.field_scholarship_cards?.data)
      ? child.data.field_scholarship_cards.data
      : [];

    scholarshipCardsArr.forEach((card: CMSPayload) => {
      const item = parseScholarshipCard(card, globalCardIdx);
      if (item) { accordionItems.push(item); globalCardIdx++; }
    });
  }

  if (accordionItems.length === 0) return null;

  return {
    id: String(tab?.id ?? `tab-${tabIdx}`),
    label,
    accordionItems,
  };
};

const parseCardForSecondaryPanel = (card: CMSPayload): { content: string; primaryButton?: TabButtonConfig; secondaryButton?: TabButtonConfig } | null => {
  const cd = card?.data || {};
  const content = getFirstValue(cd.field_description_card) ?? "";

  const multiusoArr = Array.isArray(cd.field_link_multiuso?.data) ? cd.field_link_multiuso.data : [];
  const secLinkArr = Array.isArray(cd.field_link_secundario?.data) ? cd.field_link_secundario.data : [];

  const primaryLink = parseLinkExtendido(multiusoArr);
  const secondaryLink = parseLinkExtendido(secLinkArr);

  const primaryButton: TabButtonConfig | undefined = primaryLink
    ? {
        text: primaryLink.text!,
        href: primaryLink.href,
        download: primaryLink.download,
        iconRight: primaryLink.iconName ? React.createElement(getIcon(primaryLink.iconName), { style: { fontSize: 24 } }) : undefined,
      }
    : undefined;

  const secondaryButton: TabButtonConfig | undefined = secondaryLink
    ? {
        text: secondaryLink.text!,
        href: secondaryLink.href,
        iconRight: secondaryLink.iconName ? React.createElement(getIcon(secondaryLink.iconName), { style: { fontSize: 24 } }) : undefined,
      }
    : undefined;

  return { content, primaryButton, secondaryButton };
};

const parsePrimaryTab = (tab: CMSPayload, tabIdx: number): PrimaryTabItem | null => {
  const tabData = tab?.data || {};
  const label = getFirstValue(tabData.field_tab_label);
  if (!label) return null;

  const id = String(tab?.id ?? `tab-${tabIdx}`);
  const childrenArr: CMSPayload[] = Array.isArray(tabData.field_tabs_or_cards_goup_child?.data)
    ? tabData.field_tabs_or_cards_goup_child.data
    : [];
  const firstChild = childrenArr[0];
  if (!firstChild) return { id, label, content: "" };

  if (firstChild.bundle === "card") {
    const parsed = parseCardForSecondaryPanel(firstChild);
    return {
      id,
      label,
      content: parsed?.content || "",
      primaryButton: parsed?.primaryButton,
      secondaryButton: parsed?.secondaryButton,
    };
  }

  if (firstChild.bundle === "tabs_group") {
    const secondary: SecondaryTabItem[] = childrenArr
      .filter((c: CMSPayload) => c?.bundle === "tabs_group")
      .flatMap((child: CMSPayload, childIdx: number) => {
        const subTabsArr: CMSPayload[] = Array.isArray(child?.data?.field_tab?.data)
          ? child.data.field_tab.data
          : [];
        return subTabsArr.map((subTab: CMSPayload, subIdx: number) => {
          const subTabData = subTab?.data || {};
          const subLabel = getFirstValue(subTabData.field_tab_label);
          if (!subLabel) return null;
          const subId = String(subTab?.id ?? `subtab-${childIdx}-${subIdx}`);
          const subChildrenArr: CMSPayload[] = Array.isArray(subTabData.field_tabs_or_cards_goup_child?.data)
            ? subTabData.field_tabs_or_cards_goup_child.data
            : [];
          const subCard = subChildrenArr.find((c: CMSPayload) => c?.bundle === "card");
          const subParsed = subCard ? parseCardForSecondaryPanel(subCard) : null;
          return {
            id: subId,
            label: subLabel,
            content: subParsed?.content || "",
            primaryButton: subParsed?.primaryButton,
            secondaryButton: subParsed?.secondaryButton,
          } as SecondaryTabItem;
        });
      })
      .filter(Boolean) as SecondaryTabItem[];

    return { id, label, secondary };
  }

  return { id, label, content: "" };
};

export function renderTabsPanel(entry: CMSPayload): React.ReactNode | null {
  if (!entry) return null;

  const tabsArr: CMSPayload[] = Array.isArray(entry?.data?.field_tab?.data)
    ? entry.data.field_tab.data
    : [];

  if (tabsArr.length === 0) return null;

  const firstChild = tabsArr[0]?.data?.field_tabs_or_cards_goup_child?.data?.[0];
  const childDisplayMode: string = firstChild?.display_mode ?? "";

  if (childDisplayMode === "acordion_cards_group") {
    const tabs: AccordionPrimaryTab[] = tabsArr
      .map((tab: CMSPayload, idx: number) => parseAccordionTab(tab, idx))
      .filter((t): t is AccordionPrimaryTab => t !== null);

    if (tabs.length === 0) return null;

    return (
      <TabsPanel
        display_mode="accordion"
        tabs={tabs}
      />
    );
  }

  if (firstChild?.bundle === "card" || firstChild?.bundle === "tabs_group") {
    const title = getFirstValue(entry?.data?.field_tabs_group_title);
    const subtitle = getFirstValue(entry?.data?.field_subtitle_section);

    const tabs: PrimaryTabItem[] = tabsArr
      .map((tab: CMSPayload, idx: number) => parsePrimaryTab(tab, idx))
      .filter((t): t is PrimaryTabItem => t !== null);

    if (tabs.length === 0) return null;

    return (
      <TabsPanel
        display_mode="secondary"
        title={title}
        subtitle={subtitle}
        tabs={tabs}
      />
    );
  }

  return null;
}
