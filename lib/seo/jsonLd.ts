import type { HierarchyItem } from "@/services/hierarchy";
import type { FooterData } from "@/services/footer";
import type { ContentType } from "@/services/contentPage";
import {
  ORG_NAME,
  ORG_ID_FRAGMENT,
  SEARCH_URL_TEMPLATE_BY_LANG,
  type LangKey,
} from "./jsonLdConfig";
import {
  buildBreadcrumbItems,
  buildSectionChildrenList,
  deriveOrgFromFooter,
  extractCampusInfo,
  extractCourseInfo,
  extractFaqs,
  extractVideos,
  isFaqSectionTitle,
} from "./jsonLdExtractors";

export type JsonLdValue = Record<string, unknown>;

const orgIdFor = (siteUrl: string): string =>
  `${siteUrl.replace(/\/$/, "")}/${ORG_ID_FRAGMENT}`;

// ---------------------------------------------------------------------------
// Static-ish builders
// ---------------------------------------------------------------------------
const buildOrganization = ({
  siteUrl,
  footer,
  lang,
}: {
  siteUrl: string;
  footer: FooterData | null;
  lang: LangKey;
}): JsonLdValue => {
  const org = deriveOrgFromFooter({ footer, lang, siteUrl });
  const obj: JsonLdValue = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    "@id": orgIdFor(siteUrl),
    name: ORG_NAME,
    url: siteUrl,
  };
  if (org.logoUrl) obj.logo = org.logoUrl;
  if (org.sameAs.length) obj.sameAs = org.sameAs;
  if (org.telephone) {
    obj.contactPoint = {
      "@type": "ContactPoint",
      telephone: org.telephone,
      contactType: org.contactType,
      ...(org.email ? { email: org.email } : {}),
    };
  }
  if (org.address?.streetAddress) {
    obj.address = {
      "@type": "PostalAddress",
      streetAddress: org.address.streetAddress,
    };
  }
  return obj;
};

const buildWebSite = ({
  siteUrl,
  lang,
}: {
  siteUrl: string;
  lang: LangKey;
}): JsonlDValueLike => {
  const template = SEARCH_URL_TEMPLATE_BY_LANG[lang];
  const searchPath = `${siteUrl.replace(/\/$/, "")}/${lang}${template.startsWith("/") ? template : `/${template}`}`;
  const urlTemplate = `${searchPath}?q={search_term_string}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl.replace(/\/$/, "")}/#website`,
    url: siteUrl,
    name: ORG_NAME,
    publisher: { "@id": orgIdFor(siteUrl) },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate,
      },
      "query-input": "required name=search_term_string",
    },
  };
};

type JsonlDValueLike = JsonLdValue;

const buildBreadcrumbList = ({
  hierarchy,
  currentItem,
  lang,
  siteUrl,
}: {
  hierarchy: HierarchyItem[];
  currentItem: HierarchyItem | undefined;
  lang: LangKey;
  siteUrl: string;
}): JsonLdValue | null => {
  const items = buildBreadcrumbItems({ hierarchy, currentItem, lang, siteUrl });
  if (items.length < 2) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      item: it.url,
    })),
  };
};

const buildFaqPage = (node: unknown): JsonLdValue | null => {
  const faqs = extractFaqs(node);
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
};

const buildVideoObjects = (node: unknown, siteUrl: string): JsonLdValue[] => {
  const videos = extractVideos(node, siteUrl);
  return videos
    .filter((v) => v.thumbnailUrl) // thumbnail is required by Google
    .map((v) => {
      const obj: JsonLdValue = {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: v.name || ORG_NAME,
        thumbnailUrl: v.thumbnailUrl,
      };
      if (v.description) obj.description = v.description;
      if (v.contentUrl) obj.contentUrl = v.contentUrl;
      if (v.embedUrl) obj.embedUrl = v.embedUrl;
      if (v.uploadDate) obj.uploadDate = v.uploadDate;
      return obj;
    });
};

const buildCourse = ({
  node,
  siteUrl,
  fallbackTitle,
}: {
  node: unknown;
  siteUrl: string;
  fallbackTitle: string;
}): JsonLdValue | null => {
  const info = extractCourseInfo(node, siteUrl, fallbackTitle);
  if (!info.name) return null;
  const obj: JsonLdValue = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: info.name,
    provider: { "@id": orgIdFor(siteUrl) },
  };
  if (info.description) obj.description = info.description;
  if (info.educationalLevel) obj.educationalLevel = info.educationalLevel;
  if (info.imageUrl) obj.image = info.imageUrl;
  if (info.mode || info.workload || info.locationName) {
    const instance: JsonLdValue = { "@type": "CourseInstance" };
    if (info.mode) instance.courseMode = info.mode;
    if (info.workload) instance.courseWorkload = info.workload;
    if (info.locationName) {
      instance.location = { "@type": "Place", name: info.locationName };
    }
    obj.hasCourseInstance = instance;
  }
  return obj;
};

const buildCampus = ({
  node,
  siteUrl,
  url,
  fallbackTitle,
}: {
  node: unknown;
  siteUrl: string;
  url: string;
  fallbackTitle: string;
}): JsonLdValue | null => {
  const info = extractCampusInfo(node, siteUrl);
  const obj: JsonLdValue = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: info.name || fallbackTitle,
    url,
    parentOrganization: { "@id": orgIdFor(siteUrl) },
  };
  if (info.imageUrl) obj.image = info.imageUrl;
  if (info.telephone) obj.telephone = info.telephone;
  if (info.address) {
    obj.address = { "@type": "PostalAddress", ...info.address };
  }
  if (info.geo) {
    obj.geo = {
      "@type": "GeoCoordinates",
      latitude: String(info.geo.latitude),
      longitude: String(info.geo.longitude),
    };
  }
  return obj;
};

const buildItemList = (
  items: Array<{ name: string; url: string }>
): JsonLdValue | null => {
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      url: it.url,
    })),
  };
};

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------
export type BuildJsonLdInput = {
  type: ContentType;
  lang: LangKey;
  siteUrl: string;
  url: string; // current page absolute URL
  title: string;
  node: unknown;
  hierarchy?: HierarchyItem[];
  currentHierarchyItem?: HierarchyItem;
  footer?: FooterData | null;
};

type JsonLdBuildContext = {
  lang: LangKey;
  siteUrl: string;
  url: string;
  title: string;
  node: unknown;
  hierarchy: HierarchyItem[];
  currentHierarchyItem?: HierarchyItem;
  footer: FooterData | null;
};

const buildBreadcrumb = (ctx: JsonLdBuildContext): JsonLdValue | null =>
  buildBreadcrumbList({
    hierarchy: ctx.hierarchy,
    currentItem: ctx.currentHierarchyItem,
    lang: ctx.lang,
    siteUrl: ctx.siteUrl,
  });

const buildJsonLdHome = (ctx: JsonLdBuildContext): JsonLdValue[] => {
  const out: JsonLdValue[] = [];
  out.push(buildOrganization({ siteUrl: ctx.siteUrl, footer: ctx.footer, lang: ctx.lang }));
  out.push(buildWebSite({ siteUrl: ctx.siteUrl, lang: ctx.lang }));
  const faq = buildFaqPage(ctx.node);
  if (faq) out.push(faq);
  return out;
};

const buildJsonLdTecmilenioPage = (ctx: JsonLdBuildContext): JsonLdValue[] => {
  const out: JsonLdValue[] = [];
  const course = buildCourse({ node: ctx.node, siteUrl: ctx.siteUrl, fallbackTitle: ctx.title });
  if (course) out.push(course);
  const bc = buildBreadcrumb(ctx);
  if (bc) out.push(bc);
  return out;
};

const buildJsonLdTecmilenioSection = (ctx: JsonLdBuildContext): JsonLdValue[] => {
  const out: JsonLdValue[] = [];
  const bc = buildBreadcrumb(ctx);
  if (bc) out.push(bc);

  if (isFaqSectionTitle(ctx.title)) {
    const faq = buildFaqPage(ctx.node);
    if (faq) out.push(faq);
    return out;
  }

  const children = buildSectionChildrenList({
    hierarchy: ctx.hierarchy,
    currentItem: ctx.currentHierarchyItem,
    lang: ctx.lang,
    siteUrl: ctx.siteUrl,
  });
  const list = buildItemList(children);
  if (list) out.push(list);
  return out;
};

const buildJsonLdCampus = (ctx: JsonLdBuildContext): JsonLdValue[] => {
  const out: JsonLdValue[] = [];
  const campus = buildCampus({ node: ctx.node, siteUrl: ctx.siteUrl, url: ctx.url, fallbackTitle: ctx.title });
  if (campus) out.push(campus);
  const bc = buildBreadcrumb(ctx);
  if (bc) out.push(bc);
  return out;
};

const JSON_LD_BUILDERS: Partial<Record<ContentType, (ctx: JsonLdBuildContext) => JsonLdValue[]>> = {
  home: buildJsonLdHome,
  tecmilenio_page: buildJsonLdTecmilenioPage,
  tecmilenio_section: buildJsonLdTecmilenioSection,
  campus: buildJsonLdCampus,
};

export const buildJsonLdForPage = (input: BuildJsonLdInput): JsonLdValue[] => {
  const {
    type,
    lang,
    siteUrl,
    url,
    title,
    node,
    hierarchy = [],
    currentHierarchyItem,
    footer = null,
  } = input;

  const ctx: JsonLdBuildContext = {
    lang,
    siteUrl,
    url,
    title,
    node,
    hierarchy,
    currentHierarchyItem,
    footer,
  };

  const out: JsonLdValue[] = (JSON_LD_BUILDERS[type] ? JSON_LD_BUILDERS[type]!(ctx) : []);

  const videoObjs = buildVideoObjects(node, siteUrl);
  out.push(...videoObjs);
  return out;
};
