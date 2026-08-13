import type { HierarchyItem } from "@/services/hierarchy";
import type { FooterData } from "@/services/footer";
import {
  ORG_NAME,
  ORG_LOGO_PATH,
  ORG_SAME_AS,
  ORG_CONTACT_TELEPHONE,
  ORG_CONTACT_TYPE_ES,
  ORG_CONTACT_TYPE_EN,
  FAQ_PAGE_TITLE_PATTERNS,
  type LangKey,
} from "./jsonLdConfig";

type UnknownRecord = Record<string, unknown>;

export const isRecord = (v: unknown): v is UnknownRecord =>
  Boolean(v) && typeof v === "object" && !Array.isArray(v);

const getField = (obj: UnknownRecord | undefined, key: string): unknown =>
  obj ? obj[key] : undefined;

const getFieldDataArr = (field: unknown): unknown[] => {
  if (!isRecord(field)) return [];
  const data = field.data;
  return Array.isArray(data) ? (data as unknown[]) : [];
};

const getFirstValueStr = (field: unknown): string | undefined => {
  const arr = getFieldDataArr(field);
  const first = arr[0];
  if (!isRecord(first)) return undefined;
  const v = first.value;
  return typeof v === "string" ? v : undefined;
};

const stripHtml = (input: string): string =>
  input
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const toAbsoluteUrl = (uri: string | undefined, siteUrl: string): string | undefined => {
  if (!uri) return undefined;
  if (/^https?:\/\//i.test(uri)) return uri;
  const base = siteUrl.replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

const normalizePath = (p: string | undefined | null): string => {
  if (!p) return "/";
  const clean = p.split("?")[0].split("#")[0];
  if (clean !== "/" && clean.endsWith("/")) return clean.slice(0, -1);
  return clean;
};

// ---------------------------------------------------------------------------
// Node helpers
// ---------------------------------------------------------------------------
export const getNodeData = (node: unknown): UnknownRecord => {
  if (!isRecord(node)) return {};
  const data = node.data;
  return isRecord(data) ? (data as UnknownRecord) : {};
};

export const getNodeContentItems = (node: unknown): UnknownRecord[] => {
  const data = getNodeData(node);
  const fieldContent =
    getField(data, "field_content_page") ?? getField(data, "field_contenido");
  const arr = getFieldDataArr(fieldContent);
  return arr.filter((e): e is UnknownRecord => isRecord(e));
};

// ---------------------------------------------------------------------------
// Breadcrumbs
// ---------------------------------------------------------------------------
export type BreadcrumbItem = { name: string; url: string };

export const buildBreadcrumbItems = ({
  hierarchy,
  currentItem,
  lang,
  siteUrl,
}: {
  hierarchy: HierarchyItem[];
  currentItem: HierarchyItem | undefined;
  lang: LangKey;
  siteUrl: string;
}): BreadcrumbItem[] => {
  const homeLabel = lang === "en" ? "Home" : "Inicio";
  const items: BreadcrumbItem[] = [
    { name: homeLabel, url: `${siteUrl}/${lang}` },
  ];

  if (!currentItem) return items;

  const byId = new Map<string, HierarchyItem>();
  hierarchy.forEach((it) => byId.set(String(it.id), it));

  const chain: HierarchyItem[] = [];
  const seen = new Set<string>();
  let cursor: HierarchyItem | undefined = currentItem;
  while (cursor && !seen.has(String(cursor.id))) {
    chain.push(cursor);
    seen.add(String(cursor.id));
    const parentId: string | undefined = cursor.parent_page?.id;
    cursor = parentId ? byId.get(String(parentId)) : undefined;
  }

  chain.reverse().forEach((node) => {
    const path = normalizePath(node.full_url);
    items.push({
      name: String(node.title || "").trim(),
      url: `${siteUrl}/${lang}${path}`,
    });
  });

  return items;
};

// Optional ItemList for tecmilenio_section (children of this section)
export const buildSectionChildrenList = ({
  hierarchy,
  currentItem,
  lang,
  siteUrl,
}: {
  hierarchy: HierarchyItem[];
  currentItem: HierarchyItem | undefined;
  lang: LangKey;
  siteUrl: string;
}): Array<{ name: string; url: string }> => {
  if (!currentItem) return [];
  const currentId = String(currentItem.id);
  return hierarchy
    .filter((it) => String(it.parent_page?.id || "") === currentId)
    .map((child) => ({
      name: String(child.title || "").trim(),
      url: `${siteUrl}/${lang}${normalizePath(child.full_url)}`,
    }))
    .filter((it) => it.name && it.url);
};

// ---------------------------------------------------------------------------
// FAQ extraction
// ---------------------------------------------------------------------------
export type FaqEntry = { question: string; answer: string };

const collectFaqsFromAccordion = (entry: UnknownRecord): FaqEntry[] => {
  if (entry.display_mode !== "freq_questions_acordion") return [];
  const data = isRecord(entry.data) ? (entry.data as UnknownRecord) : {};
  const cats = getFieldDataArr(getField(data, "field_freq_questions_categories"));
  const out: FaqEntry[] = [];
  cats.forEach((cat) => {
    if (!isRecord(cat)) return;
    const catData = isRecord(cat.data) ? (cat.data as UnknownRecord) : {};
    const questions = getFieldDataArr(getField(catData, "field_questions"));
    questions.forEach((q) => {
      if (!isRecord(q)) return;
      const qData = isRecord(q.data) ? (q.data as UnknownRecord) : {};
      const question = getFirstValueStr(getField(qData, "field_title_question"));
      const answerHtml = getFirstValueStr(getField(qData, "field_description"));
      if (question && answerHtml) {
        out.push({ question: question.trim(), answer: stripHtml(answerHtml) });
      }
    });
  });
  return out;
};

const collectFaqsFromCategoryView = (entry: UnknownRecord): FaqEntry[] => {
  if (entry.display_mode !== "freq_questions_category_view") return [];
  const viewResult = Array.isArray(entry.view_result) ? entry.view_result : [];
  const first = viewResult[0];
  const viewData = isRecord(first) && isRecord(first.data) ? (first.data as UnknownRecord) : {};
  const faqArr = Array.isArray(viewData.freq_asked_questions)
    ? (viewData.freq_asked_questions as unknown[])
    : [];
  const out: FaqEntry[] = [];
  faqArr.forEach((it) => {
    if (!isRecord(it)) return;
    const question = typeof it.question === "string" ? it.question.trim() : "";
    const answer =
      typeof it.answer === "string" ? stripHtml(it.answer) : "";
    if (question && answer) out.push({ question, answer });
  });
  return out;
};

export const extractFaqs = (node: unknown): FaqEntry[] => {
  const items = getNodeContentItems(node);
  const out: FaqEntry[] = [];
  items.forEach((entry) => {
    if (entry.bundle === "accordion") {
      out.push(...collectFaqsFromAccordion(entry));
    } else if (entry.bundle === "content_view") {
      out.push(...collectFaqsFromCategoryView(entry));
    }
  });
  // Deduplicate by question
  const seen = new Set<string>();
  return out.filter((f) => {
    const key = f.question.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// ---------------------------------------------------------------------------
// Video extraction (for VideoObject schema)
// ---------------------------------------------------------------------------
export type VideoInfo = {
  name?: string;
  description?: string;
  thumbnailUrl?: string;
  uploadDate?: string;
  contentUrl?: string;
  embedUrl?: string;
};

const isYouTubeUrl = (url: string): boolean =>
  /youtube\.com\/watch|youtu\.be\//i.test(url);

const toYouTubeEmbed = (url: string): string | undefined => {
  const idMatch =
    url.match(/youtube\.com\/watch\?v=([^&]+)/i) ||
    url.match(/youtu\.be\/([^?&]+)/i);
  const id = idMatch?.[1];
  return id ? `https://www.youtube.com/embed/${id}` : undefined;
};

const getKeyedFirstItem = (field: unknown): UnknownRecord | undefined => {
  if (!isRecord(field)) return undefined;
  const data = field.data;
  if (!data || typeof data !== "object") return undefined;
  const rec = data as Record<string, unknown>;
  const firstKey = Object.keys(rec)[0];
  if (!firstKey) return undefined;
  const item = rec[firstKey];
  return isRecord(item) ? item : undefined;
};

const getRecordUri = (value: unknown): string | undefined => {
  const rec = isRecord(value) ? value : undefined;
  return typeof rec?.uri === "string" ? rec.uri : undefined;
};

const resolveVideoThumbnailUrl = (item: UnknownRecord, siteUrl: string): string | undefined => {
  const fromThumb = toAbsoluteUrl(getRecordUri(item.thumbnail), siteUrl);
  if (fromThumb) return fromThumb;
  return toAbsoluteUrl(getRecordUri(item.field_media_image), siteUrl);
};

const findFirstRemoteVideo = (
  field: unknown,
  siteUrl: string
): VideoInfo | undefined => {
  const item = getKeyedFirstItem(field);
  if (!item) return undefined;
  if (item.bundle !== "remote_video") return undefined;
  const videoUrl = typeof item.video_url === "string" ? item.video_url : undefined;
  if (!videoUrl) return undefined;

  const thumbnailUrl = resolveVideoThumbnailUrl(item, siteUrl);
  const name = typeof item.name === "string" ? item.name : undefined;
  if (isYouTubeUrl(videoUrl)) {
    return {
      name,
      thumbnailUrl,
      embedUrl: toYouTubeEmbed(videoUrl) || videoUrl,
    };
  }
  return {
    name,
    thumbnailUrl,
    contentUrl: videoUrl,
  };
};

export const extractVideos = (node: unknown, siteUrl: string): VideoInfo[] => {
  const out: VideoInfo[] = [];
  const data = getNodeData(node);

  // Hero video (field_hero -> field_video / field_bg_image)
  const heroArr = getFieldDataArr(getField(data, "field_hero"));
  heroArr.forEach((heroEntry) => {
    if (!isRecord(heroEntry)) return;
    const heroData = isRecord(heroEntry.data) ? (heroEntry.data as UnknownRecord) : {};
    const v1 = findFirstRemoteVideo(getField(heroData, "field_video"), siteUrl);
    const v2 = findFirstRemoteVideo(getField(heroData, "field_bg_image"), siteUrl);
    if (v1) out.push(v1);
    if (v2) out.push(v2);
  });

  // Content items (sliders, content_views, etc.)
  const items = getNodeContentItems(node);
  items.forEach((entry) => {
    const entryData = isRecord(entry.data) ? (entry.data as UnknownRecord) : {};
    // Sliders typically have field_imagen / field_image with media items
    const candidates = [
      getField(entryData, "field_imagen"),
      getField(entryData, "field_image"),
      getField(entryData, "field_media"),
      getField(entryData, "field_video"),
    ];
    candidates.forEach((c) => {
      const v = findFirstRemoteVideo(c, siteUrl);
      if (v) out.push(v);
    });
  });

  // Deduplicate by URL
  const seen = new Set<string>();
  return out.filter((v) => {
    const key = v.contentUrl || v.embedUrl || v.thumbnailUrl || v.name || "";
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// ---------------------------------------------------------------------------
// Campus address / geo / phone
// ---------------------------------------------------------------------------
export type CampusInfo = {
  name?: string;
  imageUrl?: string;
  telephone?: string;
  address?: {
    streetAddress?: string;
    addressLocality?: string;
    addressRegion?: string;
    postalCode?: string;
    addressCountry?: string;
  };
  geo?: { latitude: number; longitude: number };
};

const getFirstAddress = (field: unknown): CampusInfo["address"] | undefined => {
  const arr = getFieldDataArr(field);
  const first = arr[0];
  if (!isRecord(first)) return undefined;
  const out: NonNullable<CampusInfo["address"]> = {};
  const street = typeof first.address_line1 === "string" ? first.address_line1 : undefined;
  const locality = typeof first.locality === "string" ? first.locality : undefined;
  const region = typeof first.administrative_area === "string" ? first.administrative_area : undefined;
  const postal = typeof first.postal_code === "string" ? first.postal_code : undefined;
  const country = typeof first.country_code === "string" ? first.country_code : undefined;
  if (street) out.streetAddress = street;
  if (locality) out.addressLocality = locality;
  if (region) out.addressRegion = region;
  if (postal) out.postalCode = postal;
  if (country) out.addressCountry = country;
  return Object.keys(out).length ? out : undefined;
};

const getFirstGeo = (field: unknown): CampusInfo["geo"] | undefined => {
  const arr = getFieldDataArr(field);
  const first = arr[0];
  if (!isRecord(first)) return undefined;
  const lat = first.latitude;
  const lng = first.longitude;
  if (typeof lat !== "number" || typeof lng !== "number") return undefined;
  return { latitude: lat, longitude: lng };
};

const getFirstFileUri = (field: unknown, siteUrl: string): string | undefined => {
  const arr = getFieldDataArr(field);
  const first = arr[0];
  if (!isRecord(first)) return undefined;
  const file = isRecord(first.file) ? (first.file as UnknownRecord) : undefined;
  const uri = typeof file?.uri === "string" ? file.uri : undefined;
  return toAbsoluteUrl(uri, siteUrl);
};

export const extractCampusInfo = (node: unknown, siteUrl: string): CampusInfo => {
  const data = getNodeData(node);
  const nodeTitle = isRecord(node) && typeof (node as UnknownRecord).node_title === "string"
    ? ((node as UnknownRecord).node_title as string)
    : undefined;

  const address = getFirstAddress(getField(data, "field_direccion"));
  const geo = getFirstGeo(getField(data, "field_coordenadas"));
  const telephone = getFirstValueStr(getField(data, "field_telephone"));
  const imageUrl = getFirstFileUri(getField(data, "field_campus_image"), siteUrl);

  return {
    name: nodeTitle,
    imageUrl,
    telephone,
    address,
    geo,
  };
};

// ---------------------------------------------------------------------------
// Course (tecmilenio_page)
// ---------------------------------------------------------------------------
export type CourseInfo = {
  name?: string;
  description?: string;
  educationalLevel?: string;
  workload?: string; // ISO 8601 duration like P4Y
  mode?: string; // Presencial / Online / etc.
  locationName?: string;
  imageUrl?: string;
};

const findHeroDescriptionHtml = (data: UnknownRecord): string | undefined => {
  const heroArr = getFieldDataArr(getField(data, "field_hero"));
  const first = heroArr[0];
  if (!isRecord(first)) return undefined;
  const heroData = isRecord(first.data) ? (first.data as UnknownRecord) : {};
  return (
    getFirstValueStr(getField(heroData, "field_description")) ||
    getFirstValueStr(getField(heroData, "field_subtitle"))
  );
};

export const extractCourseInfo = (
  node: unknown,
  siteUrl: string,
  fallbackTitle: string
): CourseInfo => {
  const data = getNodeData(node);
  const nodeTitle =
    isRecord(node) && typeof (node as UnknownRecord).node_title === "string"
      ? ((node as UnknownRecord).node_title as string)
      : undefined;

  const descriptionHtml = findHeroDescriptionHtml(data);
  const description = descriptionHtml ? stripHtml(descriptionHtml) : undefined;
  const educationalLevel = getFirstValueStr(getField(data, "field_nivel"));
  const workload = getFirstValueStr(getField(data, "field_duracion"));
  const mode = getFirstValueStr(getField(data, "field_modalidad"));
  const locationName = getFirstValueStr(getField(data, "field_campus"));

  // Try to find a hero image
  const heroArr = getFieldDataArr(getField(data, "field_hero"));
  const firstHero = heroArr[0];
  const heroData =
    isRecord(firstHero) && isRecord(firstHero.data)
      ? (firstHero.data as UnknownRecord)
      : {};
  const imageUrl = getFirstFileUri(getField(heroData, "field_bg_image"), siteUrl);

  return {
    name: nodeTitle || fallbackTitle,
    description,
    educationalLevel,
    workload,
    mode,
    locationName,
    imageUrl,
  };
};

// ---------------------------------------------------------------------------
// Organization data derived from footer
// ---------------------------------------------------------------------------
export type OrgDerived = {
  logoUrl?: string;
  sameAs: string[];
  telephone?: string;
  contactType: string;
  email?: string;
  address?: { streetAddress?: string };
};

export const deriveOrgFromFooter = ({
  footer,
  lang,
  siteUrl,
}: {
  footer: FooterData | null;
  lang: LangKey;
  siteUrl: string;
}): OrgDerived => {
  const out: OrgDerived = {
    sameAs: [...ORG_SAME_AS],
    contactType: lang === "en" ? ORG_CONTACT_TYPE_EN : ORG_CONTACT_TYPE_ES,
    telephone: ORG_CONTACT_TELEPHONE ?? undefined,
    logoUrl: toAbsoluteUrl(ORG_LOGO_PATH, siteUrl),
  };

  if (!footer) return out;

  // Phone from footer
  if (footer.phone?.text) {
    out.telephone = footer.phone.text;
  }

  // Email from footer
  if (footer.email?.text) {
    out.email = footer.email.text;
  }

  // Address from footer (text only — kept simple)
  if (footer.addressHtml) {
    out.address = { streetAddress: stripHtml(footer.addressHtml) };
  }

  // Social URLs as sameAs (replace defaults if footer has any)
  if (footer.social && footer.social.length > 0) {
    const urls = footer.social
      .map((s) => s.url)
      .filter((u): u is string => typeof u === "string" && /^https?:\/\//i.test(u));
    if (urls.length) out.sameAs = urls;
  }

  return out;
};

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------
export const isFaqSectionTitle = (title: string | undefined): boolean => {
  if (!title) return false;
  const t = title.trim();
  if (!t) return false;
  return FAQ_PAGE_TITLE_PATTERNS.some((re) => re.test(t));
};

export const orgIdFor = (siteUrl: string, fragment: string): string => {
  return `${siteUrl.replace(/\/$/, "")}/${fragment.startsWith("#") ? "" : ""}${fragment}`;
};

export { ORG_NAME };
