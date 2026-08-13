import { apiUrl, fetchJson } from "../apiUrl";

export interface Campus {
  id: string;
  title: string;
  language: string;
  region: CampusFilterOption;
  estado: CampusFilterOption;
  espacio?: CampusFilterOption;
  campus_description?: string;
  direccion?: string;
  telefono?: string;
  search_link_text?: string;
  search_link_icon?: string;
  field_location?: {
    field_lat: number;
    field_lng: number;
  };
  campus_image?: {
    url: string;
    alt?: string;
    title?: string;
    width?: string;
    height?: string;
  };
}

export interface CampusFilterOption {
  id: string;
  name: string;
}

export interface CampusEstadoFilterOption {
  id: string;
  name: string;
  region: CampusFilterOption;
}

export interface CampusFiltersConfigResponse {
  language: string;
  filters: {
    region: CampusFilterOption[];
    estado: CampusEstadoFilterOption[];
    espacio: CampusFilterOption[];
  };
}

export interface CampusResponse {
  total: number;
  page: number;
  items_per_page: number;
  total_pages: number;
  language: string;
  applied_filters?: {
    region?: string[];
    estado?: string[];
    espacio?: string[];
  };
  campus: Campus[];
}

export interface CampusFilters {
  region?: string | string[];
  estado?: string | string[];
  espacio?: string | string[];
  lang?: "es" | "en";
  page?: number;
  items_per_page?: number;
}

export async function getCampusSearchFiltersConfig(lang?: "es" | "en"): Promise<CampusFiltersConfigResponse> {
  const url = apiUrl("/api/campus", { lang: lang || "es", config: true });
  return fetchJson<CampusFiltersConfigResponse>(url, { cache: 'no-store' });
}

export async function getCampusSearch(filters?: CampusFilters): Promise<CampusResponse> {
  const baseUrl = apiUrl("/api/campus");
  const params = new URLSearchParams();
  
  params.append("lang", filters?.lang || "es");
  
  if (filters?.region) {
    if (Array.isArray(filters.region)) {
      filters.region.forEach(r => params.append("region", r));
    } else {
      params.append("region", filters.region);
    }
  }
  
  if (filters?.estado) {
    if (Array.isArray(filters.estado)) {
      filters.estado.forEach(e => params.append("estado", e));
    } else {
      params.append("estado", filters.estado);
    }
  }
  
  if (filters?.espacio) {
    if (Array.isArray(filters.espacio)) {
      filters.espacio.forEach(e => params.append("espacio", e));
    } else {
      params.append("espacio", filters.espacio);
    }
  }
  
  if (filters?.page) {
    params.append("page", filters.page.toString());
  }
  
  if (filters?.items_per_page) {
    params.append("items_per_page", filters.items_per_page.toString());
  }

  const finalUrl = new URL(`${baseUrl.origin}${baseUrl.pathname}?${params.toString()}`);
  return fetchJson<CampusResponse>(finalUrl, { cache: 'no-store' });
}
