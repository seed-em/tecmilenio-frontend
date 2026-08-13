import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ContentPageRenderer from "@/services/components/ContentPageRenderer";
import getContentPage from "@/services/contentPage";
import { getHierarchyForLang } from "@/services/hierarchy";
import { buildMetadata, mergeBackendMetatagsIntoMetadata } from "@/lib/seo";
import { ApiError } from "@/services/apiUrl";
import { buildJsonLdForPage } from "@/lib/seo/jsonLd";
import { getFooter } from "@/services/footer";
import JsonLd from "@/components/JsonLd";

const normalizePath = (p: string): string => {
  if (!p) return "/";
  const clean = p.split("?")[0].split("#")[0];
  const withSlash = clean.startsWith("/") ? clean : `/${clean}`;
  if (withSlash !== "/" && withSlash.endsWith("/")) return withSlash.slice(0, -1);
  return withSlash;
};

const getParentPathFromCanonical = (canonicalPath: string): string => {
  const normalized = normalizePath(canonicalPath);
  const segments = normalized.split("/").filter(Boolean);
  if (segments.length <= 1) return "/";
  return `/${segments.slice(0, -1).join("/")}`;
};

const getNodeParentUrl = (n: unknown): string | null => {
  const parentUrl = (n as { data?: { field_parent_page?: { data?: Array<{ title_url?: string }> } } } | null)?.data?.field_parent_page?.data?.[0]?.title_url;
  return typeof parentUrl === "string" && parentUrl.trim() ? parentUrl.trim() : null;
};

const getNodeParentId = (n: unknown): string | null => {
  const parentId = (n as { data?: { field_parent_page?: { data?: Array<{ id?: string | number }> } } } | null)?.data?.field_parent_page?.data?.[0]?.id;
  if (parentId === null || parentId === undefined) return null;
  const s = String(parentId).trim();
  return s ? s : null;
};

const pickNodeByParent = <T,>(nodes: T[], parentPath: string, parentId?: string | null): T | null => {
  if (!Array.isArray(nodes) || nodes.length === 0) return null;
  if (nodes.length === 1) return nodes[0];

  const normalizedParent = normalizePath(parentPath);

  if (parentId) {
    const byId = nodes.find((n) => getNodeParentId(n) === parentId);
    if (byId) return byId;
  }

  if (normalizedParent && normalizedParent !== "/") {
    const byUrl = nodes.find((n) => {
      const u = getNodeParentUrl(n);
      return u ? normalizePath(u) === normalizedParent : false;
    });
    if (byUrl) return byUrl;
  }

  return nodes[0];
};

const getSiteUrl = async (): Promise<string> => {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl && /^https?:\/\//i.test(envUrl)) return envUrl.replace(/\/$/, "");
  return "https://www.tecmilenio.mx";
};

const resolveItem = async (lang: "en" | "es", path: string) => {
  const normalized = normalizePath(path);
  const [currentItems, otherItems] = await Promise.all([
    getHierarchyForLang(lang),
    getHierarchyForLang(lang === "en" ? "es" : "en"),
  ]);

  const currentById = new Map<string, (typeof currentItems)[number]>();
  currentItems.forEach((it) => currentById.set(String(it.id).trim(), it));

  let item = currentItems.find((it) => normalizePath(it.full_url) === normalized);

  if (!item) {
    const otherItemExact = otherItems.find((it) => normalizePath(it.full_url) === normalized);

    const lastSeg = normalized.split("/").filter(Boolean).pop();
    const needle = lastSeg ? `/${lastSeg}` : null;

    const otherItemBySeg = needle
      ? otherItems.find((it) => normalizePath(it.url) === needle) || otherItems.find((it) => normalizePath(it.full_url).endsWith(needle))
      : undefined;

    const otherItem = otherItemExact || otherItemBySeg;

    if (otherItem?.id) {
      item = currentById.get(String(otherItem.id).trim());
    }
  }

  return item;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string[] }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const lang = locale === "en" ? "en" : "es";
  const siteUrl = await getSiteUrl();
  const rawPath = "/" + (Array.isArray(slug) ? slug.join("/") : "");

  try {
    const item = await resolveItem(lang, rawPath);
    if (!item) {
      return buildMetadata({
        title: "Tecmilenio",
        description: "Tecmilenio",
        locale: lang,
      });
    }

    const canonicalPath = normalizePath(item.full_url);
    const url = `${siteUrl}/${lang}${canonicalPath}`;

    const titleBase = String(item.title || "").trim() || "Tecmilenio";
    const title = `${titleBase}`;
    const description = lang === "en" ? `Explore ${titleBase} at Tecmilenio.` : `Descubre ${titleBase} en Tecmilenio.`;

    const otherLang = lang === "en" ? "es" : "en";
    const otherItems = await getHierarchyForLang(otherLang);
    const otherById = otherItems.find((it) => String(it.id).trim() === String(item.id).trim());
    const alternates = otherById
      ? {
          [lang]: url,
          [otherLang]: `${siteUrl}/${otherLang}${normalizePath(otherById.full_url)}`,
        }
      : { [lang]: url };

    const base = buildMetadata({
      title,
      description,
      url,
      locale: lang,
      alternates,
    });

    try {
      const type = item.content_type as "tecmilenio_section" | "tecmilenio_page" | "campus";
      const nodes = await getContentPage({ title: titleBase, type, lang });
      const parentPathForMeta = item.parent_page?.url ? normalizePath(item.parent_page.url) : normalizePath(getParentPathFromCanonical(canonicalPath));
      const parentIdForMeta = item.parent_page?.id ? String(item.parent_page.id).trim() : null;
      const node0 = Array.isArray(nodes) ? pickNodeByParent(nodes, parentPathForMeta, parentIdForMeta) : null;
      const rawMetatags = (node0 as unknown as { metatags?: unknown } | null)?.metatags;
      return mergeBackendMetatagsIntoMetadata(base, rawMetatags);
    } catch {
      return base;
    }
  } catch {
    return buildMetadata({
      title: "Tecmilenio",
      description: "Tecmilenio",
      locale: lang,
    });
  }
}

export default async function DynamicCatchAllPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string[] }>;
}) {
  const { slug, locale } = await params;
  const lang = locale === "en" ? "en" : "es";

  const path = normalizePath("/" + (Array.isArray(slug) ? slug.join("/") : ""));

  try {
    const item = await resolveItem(lang, path);

    if (!item) notFound();

    const canonicalPath = normalizePath(item.full_url);
    if (canonicalPath !== path) {
      const target = `/${lang}${canonicalPath}`;
      redirect(target);
    }

    const title = String(item.title || "").trim();
    const type = item.content_type as "tecmilenio_section" | "tecmilenio_page" | "campus";

    const nodes = await getContentPage({ title, type, lang });
    if (!Array.isArray(nodes) || nodes.length === 0) notFound();

    const parentPathForNode = item.parent_page?.url ? normalizePath(item.parent_page.url) : normalizePath(getParentPathFromCanonical(canonicalPath));
    const parentIdForNode = item.parent_page?.id ? String(item.parent_page.id).trim() : null;
    const node = pickNodeByParent(nodes, parentPathForNode, parentIdForNode) ?? nodes[0];

    const siteUrl = await getSiteUrl();
    const url = `${siteUrl}/${lang}${normalizePath(item.full_url)}`;
    const hierarchy = await getHierarchyForLang(lang);

    let footer = null;
    try {
      footer = await getFooter(lang);
    } catch {
      footer = null;
    }

    const jsonLd = buildJsonLdForPage({
      type,
      lang,
      siteUrl,
      url,
      title,
      node,
      hierarchy,
      currentHierarchyItem: item,
      footer,
    });

    return (
      <>
        <JsonLd data={jsonLd} />
        <ContentPageRenderer title={title} type={type} lang={lang} prefetchedNode={node} />
      </>
    );
  } catch (err) {
    if (err instanceof ApiError && (err.status === 0 || err.status >= 500)) {
      throw err;
    }
    const digest = (err as unknown as { digest?: string } | null)?.digest;
    if (typeof digest === "string" && (digest.includes("NEXT_REDIRECT") || digest.includes("NEXT_NOT_FOUND"))) {
      throw err;
    }
    notFound();
  }
}
