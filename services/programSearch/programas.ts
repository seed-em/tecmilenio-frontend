import { apiUrl, fetchJson } from "../apiUrl";

export interface Program {
  id: string;
  title: string;
  language: string;
  hero_description: string;
  full_url: string;
  program_type: {
    id: string;
    name: string;
  };
  campus: {
    id: string;
    name: string;
  };
  escuela: {
    id: string;
    name: string;
  };
}

export interface ProgramsResponse {
  total: number;
  page: number;
  items_per_page: number;
  total_pages: number;
  language: string;
  applied_filters?: {
    program_type?: string;
    escuela?: string;
    campus?: string;
  };
  programs: Program[];
}

export interface ProgramFilters {
  program_type?: string;
  escuela?: string | string[];
  campus?: string | string[];
  lang?: "es" | "en";
  page?: number;
  items_per_page?: number;
}

export async function getProgramas(filters?: ProgramFilters): Promise<ProgramsResponse> {
  // Construir URL base usando apiUrl para obtener el baseUrl correcto
  const baseUrl = apiUrl("/api/programas");
  const params = new URLSearchParams();

  // Agregar lang (obligatorio)
  params.append("lang", filters?.lang || "es");

  // Agregar program_type
  if (filters?.program_type) {
    params.append("program_type", filters.program_type);
  }

  // Manejar campus como array o string
  if (filters?.campus) {
    if (Array.isArray(filters.campus)) {
      filters.campus.forEach(c => params.append("campus", c));
    } else {
      params.append("campus", filters.campus);
    }
  }

  // Manejar escuela como array o string
  if (filters?.escuela) {
    if (Array.isArray(filters.escuela)) {
      filters.escuela.forEach(e => params.append("escuela", e));
    } else {
      params.append("escuela", filters.escuela);
    }
  }

  // Agregar page
  if (filters?.page) {
    params.append("page", filters.page.toString());
  }

  // Agregar items_per_page
  if (filters?.items_per_page) {
    params.append("items_per_page", filters.items_per_page.toString());
  }

  // Construir URL final manualmente para evitar que apiUrl procese los parámetros
  const finalUrl = new URL(`${baseUrl.origin}${baseUrl.pathname}?${params.toString()}`);
  return fetchJson<ProgramsResponse>(finalUrl, { cache: 'no-store' });
}
