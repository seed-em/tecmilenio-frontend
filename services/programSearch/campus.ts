import { apiUrl, fetchJson } from "../apiUrl";

export interface Campus {
  id: number;
  bundle: string;
  display_mode: string;
  node_title: string;
  campus_space?: string;
  data: {
    field_own_campus?: {
      type: string;
      data: Array<{
        name: string;
        tid: string;
        field_location?: {
          field_lat?: number;
          field_lng?: number;
        };
      }>;
      weight?: number | null;
    };
    field_campus_description?: {
      type: string;
      data: Array<{ value: string }>;
    };
    field_campus_programas?: {
      type: string;
      data: Array<{ name: string; tid: string }>;
    };
    field_escuelas?: {
      type: string;
      data: Array<{ name: string; tid: string }>;
    };
    field_campus_prepa_intercultural?: {
      type: string;
      data: Array<{ value: string }>;
    };
  };
}

export async function getCampus(program_type: string): Promise<Campus[]> {
  const url = apiUrl("/api/program-search-campus", {program_type});
  return fetchJson<Campus[]>(url, { cache: 'no-store' });
}
