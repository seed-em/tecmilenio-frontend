import type { MetadataRoute } from "next";
import { getHierarchyForLang, type HierarchyItem } from "@/services/hierarchy";

// Regenera el sitemap automáticamente cada hora
export const revalidate = 3600;

const getSiteUrl = (): string => {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl && /^https?:\/\//i.test(envUrl)) return envUrl.replace(/\/$/, "");
  return "https://www.tecmilenio.mx";
};

const normalizePath = (p: string): string => {
  if (!p) return "/";
  const clean = p.split("?")[0].split("#")[0];
  if (clean !== "/" && clean.endsWith("/")) return clean.slice(0, -1);
  return clean.startsWith("/") ? clean : `/${clean}`;
};

const buildLocalizedUrl = (siteUrl: string, lang: "es" | "en", fullUrl: string): string => {
  const path = normalizePath(fullUrl);
  if (path === "/") return `${siteUrl}/${lang}`;
  return `${siteUrl}/${lang}${path}`;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();

  let esItems: HierarchyItem[] = [];
  let enItems: HierarchyItem[] = [];
  try {
    [esItems, enItems] = await Promise.all([
      getHierarchyForLang("es"),
      getHierarchyForLang("en"),
    ]);
  } catch {
    esItems = [];
    enItems = [];
  }

  const now = new Date();

  const enById = new Map<string, HierarchyItem>();
  enItems.forEach((it) => {
    const id = String(it.id || "").trim();
    if (id) enById.set(id, it);
  });
  const esById = new Map<string, HierarchyItem>();
  esItems.forEach((it) => {
    const id = String(it.id || "").trim();
    if (id) esById.set(id, it);
  });

  const buildAlternates = (
    currentLang: "es" | "en",
    item: HierarchyItem
  ): MetadataRoute.Sitemap[number]["alternates"] | undefined => {
    const id = String(item.id || "").trim();
    if (!id) return undefined;

    const otherLang: "es" | "en" = currentLang === "es" ? "en" : "es";
    const other = (otherLang === "en" ? enById : esById).get(id);
    if (!other) return undefined;

    return {
      languages: {
        [currentLang]: buildLocalizedUrl(siteUrl, currentLang, item.full_url),
        [otherLang]: buildLocalizedUrl(siteUrl, otherLang, other.full_url),
      },
    };
  };

  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();

  const homeEs = `${siteUrl}/es`;
  const homeEn = `${siteUrl}/en`;
  entries.push({
    url: `${siteUrl}/`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 1,
    alternates: { languages: { es: homeEs, en: homeEn } },
  });
  entries.push({
    url: homeEs,
    lastModified: now,
    changeFrequency: "daily",
    priority: 1,
    alternates: { languages: { es: homeEs, en: homeEn } },
  });
  entries.push({
    url: homeEn,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.9,
    alternates: { languages: { es: homeEs, en: homeEn } },
  });
  seen.add(`${siteUrl}/`);
  seen.add(homeEs);
  seen.add(homeEn);

  const pushItems = (items: HierarchyItem[], lang: "es" | "en") => {
    items.forEach((it) => {
      if (!it || !it.full_url) return;
      const url = buildLocalizedUrl(siteUrl, lang, it.full_url);
      if (seen.has(url)) return;
      seen.add(url);
      entries.push({
        url,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: buildAlternates(lang, it),
      });
    });
  };

  pushItems(esItems, "es");
  pushItems(enItems, "en");

  return entries;
}
