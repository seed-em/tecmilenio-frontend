import { apiUrl, fetchJson } from "../apiUrl";

export interface GeneralSearchResult {
  id: string;
  uuid?: string;
  type?: string;
  bundle?: string;
  tags?: string[];
  title?: string;
  score?: number;
  config?: { stopwords: string[] };
  language?: string;
  url?: string;
  path?: string;
  created?: string;
  updated?: string;
  text_result?: string;
  text_result_clean?: string;
  hero_title?: string;
  hero_title_clean?: string;
  hero_description?: string;
  hero_description_clean?: string;
  full_url?: string;
  field_descargable_type?: { id: string; type: string; name: string }[];
  field_download_file?: {
    id: string;
    type: string;
    download_url: string;
    file_name?: string;
    file_size?: number | string;
    file_size_formatted?: string;
    file_mime?: string;
    file_format?: string;
  }[];
}

export interface GeneralSearchResponse {
  query: string;
  language: "es" | "en";
  total: string | number;
  page: number;
  limit: number;
  total_pages: number;
  results: GeneralSearchResult[];
  error_message?: string;
}

export interface GeneralSearchParams {
  lang?: "es" | "en";
  q: string;
  page?: number;
  limit?: number;
  offer_type?: string | string[];
  program_type?: string | string[];
  estado?: string | string[];
  campus?: string | string[];
  type?: string[];
  descargable_type?: string | string[];
  date_from?: string;
}

export async function getGeneralSearch(
  params: GeneralSearchParams,
  init?: Pick<RequestInit, "signal">
): Promise<GeneralSearchResponse> {
  const baseUrl = apiUrl("/api/search");
  const sp = new URLSearchParams();
  sp.append("lang", params.lang || "es");
  sp.append("q", params.q);
  sp.append("page", String(params.page ?? 0));
  sp.append("limit", String(params.limit ?? 10));

  if (Array.isArray(params.offer_type)) {
    params.offer_type.filter(Boolean).forEach((v) => sp.append("offer_type", v));
  } else if (params.offer_type) {
    sp.append("offer_type", params.offer_type);
  }
  if (Array.isArray(params.program_type)) {
    params.program_type.filter(Boolean).forEach((v) => sp.append("program_type", v));
  } else if (params.program_type) {
    sp.append("program_type", params.program_type);
  }
  if (Array.isArray(params.estado)) {
    params.estado.filter(Boolean).forEach((v) => sp.append("estado", v));
  } else if (params.estado) {
    sp.append("estado", params.estado);
  }
  if (Array.isArray(params.campus)) {
    params.campus.filter(Boolean).forEach((v) => sp.append("campus", v));
  } else if (params.campus) {
    sp.append("campus", params.campus);
  }
  if (params.type?.length) params.type.forEach((t) => sp.append("type", t));
  if (Array.isArray(params.descargable_type)) {
    params.descargable_type.filter(Boolean).forEach((t) => sp.append("descargable_type", t));
  } else if (params.descargable_type) {
    sp.append("descargable_type", params.descargable_type);
  }
  if (params.date_from) sp.append("date_from", params.date_from);

  const finalUrl = new URL(`${baseUrl.origin}${baseUrl.pathname}?${sp.toString()}`);
  return fetchJson<GeneralSearchResponse>(finalUrl, { cache: "no-store", ...(init ?? {}) });
}

export interface GeneralSearchConfigType {
  id: string;
  type: string;
  name: string;
}

export interface GeneralSearchConfigGroup {
  id: string;
  name: string;
  field_weight?: string | number;
  types?: GeneralSearchConfigType[];
}

export interface GeneralSearchConfigLocation {
  field_lat: number | null;
  field_lng: number | null;
}

export interface GeneralSearchConfigCampus {
  id: string;
  name: string;
  content_id?: string;
  field_location?: GeneralSearchConfigLocation;
}

export interface GeneralSearchConfigEstado {
  id: string;
  name: string;
  field_location?: GeneralSearchConfigLocation;
  campus?: GeneralSearchConfigCampus[];
}

export interface GeneralSearchConfigResponse {
  offer_types: GeneralSearchConfigGroup[];
  estado: GeneralSearchConfigEstado[];
  tipos_de_resultado: GeneralSearchConfigGroup[];
}

export async function getGeneralSearchConfig(lang?: "es" | "en"): Promise<GeneralSearchConfigResponse> {
  const isBrowser = typeof window !== "undefined";
  const url = apiUrl("/api/search", {
    lang: lang || "es",
    config: true,
    ...(isBrowser ? { _ts: Date.now() } : null),
  });
  return fetchJson<GeneralSearchConfigResponse>(url, { cache: "no-store" });
}
