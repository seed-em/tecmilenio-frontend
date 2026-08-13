import { cache } from "react";
import { apiUrl, fetchJson } from "./apiUrl";

export type HierarchyParentPage = {
  id: string;
  title: string;
  content_type: string;
  url: string;
};

export type HierarchyItem = {
  id: string;
  title: string;
  content_type: string;
  language: "en" | "es" | string;
  parent_page: HierarchyParentPage | null;
  content_type_label?: string;
  url: string;
  full_url: string;
};

export type HierarchyApiResponse = {
  total: number;
  page: number;
  items_per_page: number;
  total_pages: number;
  language: string;
  applied_filters: unknown[];
  content: HierarchyItem[];
};

export const getHierarchyForLang = cache(async (lang: "en" | "es"): Promise<HierarchyItem[]> => {
  const url = apiUrl("/api/hierarchy", { lang, items_per_page: 500 });

  const res = await fetchJson<HierarchyApiResponse>(url, { cache: "no-store" });
  return Array.isArray(res?.content) ? res.content : [];
});

