import type { Metadata } from "next";

export type BuildSeoInput = {
  title: string;
  description: string;
  url?: string;
  image?: string;
  locale?: "es" | "en";
  alternates?: { [lang in "es" | "en"]?: string };
};

export function buildMetadata({ title, description, url, image, locale = "es", alternates }: BuildSeoInput): Metadata {
  const openGraph: NonNullable<Metadata["openGraph"]> = {
    title,
    description,
    url,
    siteName: "Tecmilenio",
    type: "website",
    locale,
    images: image ? [{ url: image }] : undefined,
  };

  const twitter: NonNullable<Metadata["twitter"]> = {
    card: image ? "summary_large_image" : "summary",
    title,
    description,
    images: image ? [image] : undefined,
  };

  const seo: Metadata = {
    title,
    description,
    openGraph,
    twitter,
  };

  if (url || (alternates && Object.keys(alternates).length)) {
    seo.alternates = {
      ...(url ? { canonical: url } : {}),
      ...(alternates && Object.keys(alternates).length ? { languages: alternates } : {}),
    };
  }

  return seo;
}

export type BackendMetatag = {
  tag?: unknown;
  attributes?: unknown;
};

const allowedOgTypeList = [
  "article",
  "book",
  "music.album",
  "music.playlist",
  "music.radio_station",
  "music.song",
  "profile",
  "website",
  "video.episode",
  "video.movie",
  "video.other",
  "video.tv_show",
] as const;

type AllowedOpenGraphType = (typeof allowedOgTypeList)[number];

const getAttr = (attrs: unknown, key: string): string | null => {
  if (!attrs || typeof attrs !== "object") return null;
  const v = (attrs as Record<string, unknown>)[key];
  return typeof v === "string" ? v : null;
};

const ensureArray = (v: unknown): BackendMetatag[] => (Array.isArray(v) ? (v as BackendMetatag[]) : []);

type ParsedBackendMetatags = {
  title: string | null;
  description: string | null;
  canonical: string | null;
  robots: string | null;
  keywords: unknown;
  og: Record<string, string>;
  twitter: Record<string, string>;
  otherMeta: Record<string, string>;
};

const parseKeywords = (keywords: unknown): string[] | unknown => {
  if (typeof keywords !== "string" || !keywords.length) return keywords;
  const parts = keywords
    .split(",")
    .map((s: string) => s.trim())
    .filter((s: string): s is string => Boolean(s));
  return parts.length ? parts : keywords;
};

const toRecordIfObject = <T extends object>(v: unknown): T | undefined =>
  (typeof v === "object" && v ? (v as T) : undefined);

const mergeMetadataOther = (baseOther: Metadata["other"], otherMeta: Record<string, string>): Metadata["other"] => {
  return {
    ...(toRecordIfObject<Record<string, string>>(baseOther) || {}),
    ...otherMeta,
  };
};

const mergeMetadataAlternates = (
  baseAlternates: Metadata["alternates"],
  canonical: string,
): Metadata["alternates"] => {
  return {
    ...(toRecordIfObject<Record<string, unknown>>(baseAlternates) || {}),
    canonical,
  } as Metadata["alternates"];
};

const parseBackendMetatags = (metatags: BackendMetatag[]): ParsedBackendMetatags => {
  let title: string | null = null;
  let description: string | null = null;
  let canonical: string | null = null;
  let robots: string | null = null;
  let keywords: unknown = null;

  const og: Record<string, string> = {};
  const twitter: Record<string, string> = {};
  const otherMeta: Record<string, string> = {};

  metatags.forEach((t) => {
    if (!t || typeof t !== "object") return;
    const tag = (t as { tag?: unknown }).tag;
    const attrs = (t as { attributes?: unknown }).attributes;
    const tagName = typeof tag === "string" ? tag : "";

    if (tagName === "link") {
      const rel = getAttr(attrs, "rel");
      const href = getAttr(attrs, "href");
      if (rel === "canonical" && href) canonical = href;
      return;
    }

    if (tagName !== "meta") return;
    const content = getAttr(attrs, "content");
    if (!content) return;

    const name = getAttr(attrs, "name");
    const property = getAttr(attrs, "property");

    if (name === "title") title = content;
    else if (name === "description") description = content;
    else if (name === "robots") robots = content;
    else if (name === "keywords") keywords = content;
    else if (name?.startsWith("twitter:")) twitter[name] = content;
    else if (property?.startsWith("og:")) og[property] = content;
    else if (name) otherMeta[name] = content;
  });

  return { title, description, canonical, robots, keywords, og, twitter, otherMeta };
};

const applyOpenGraph = (next: Metadata, og: Record<string, string>): void => {
  const allowedOgTypes = new Set<AllowedOpenGraphType>(allowedOgTypeList);
  const isAllowedOgType = (v: string): v is AllowedOpenGraphType => allowedOgTypes.has(v as AllowedOpenGraphType);

  const ogTitle = og["og:title"];
  const ogDescription = og["og:description"];
  const ogSiteName = og["og:site_name"];
  const ogTypeRaw = og["og:type"];
  const ogType = ogTypeRaw && isAllowedOgType(ogTypeRaw) ? ogTypeRaw : null;
  const ogImage = og["og:image"] || og["og:image:url"];
  const ogVideo = og["og:video"] || og["og:video:secure_url"];

  if (!ogTitle && !ogDescription && !ogSiteName && !ogType && !ogImage && !ogVideo) return;

  const baseOg = (typeof next.openGraph === "object" && next.openGraph ? next.openGraph : undefined) as Metadata["openGraph"];
  next.openGraph = {
    ...(baseOg || {}),
    ...(ogTitle ? { title: ogTitle } : {}),
    ...(ogDescription ? { description: ogDescription } : {}),
    ...(ogSiteName ? { siteName: ogSiteName } : {}),
    ...(ogType ? { type: ogType } : {}),
    ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    ...(ogVideo ? { videos: [ogVideo] } : {}),
  };
};

const applyTwitter = (next: Metadata, twitter: Record<string, string>): void => {
  const twTitle = twitter["twitter:title"];
  const twDescription = twitter["twitter:description"];
  const twCreator = twitter["twitter:creator"];
  const twImage = twitter["twitter:image"];

  if (!twTitle && !twDescription && !twCreator && !twImage) return;

  const baseTw = (typeof next.twitter === "object" && next.twitter ? next.twitter : undefined) as Metadata["twitter"];
  next.twitter = {
    ...(baseTw || {}),
    ...(twTitle ? { title: twTitle } : {}),
    ...(twDescription ? { description: twDescription } : {}),
    ...(twCreator ? { creator: twCreator } : {}),
    ...(twImage ? { images: [twImage] } : {}),
  };
};

export function mergeBackendMetatagsIntoMetadata(base: Metadata, rawMetatags: unknown): Metadata {
  const metatags = ensureArray(rawMetatags);
  if (!metatags.length) return base;

  const next: Metadata = { ...base };

  const parsed = parseBackendMetatags(metatags);

  if (parsed.title) next.title = parsed.title;
  if (parsed.description) next.description = parsed.description;

  const kw = parseKeywords(parsed.keywords);
  if (typeof kw !== "undefined" && kw !== null && kw !== "") {
    next.keywords = kw as Metadata["keywords"];
  }

  if (parsed.robots) next.robots = parsed.robots;

  if (Object.keys(parsed.otherMeta).length) {
    next.other = mergeMetadataOther(next.other, parsed.otherMeta);
  }

  if (parsed.canonical) {
    next.alternates = mergeMetadataAlternates(next.alternates, parsed.canonical);
  }

  applyOpenGraph(next, parsed.og);
  applyTwitter(next, parsed.twitter);

  return next;
}
