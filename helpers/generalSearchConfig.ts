import type {
  GeneralSearchConfigCampus,
  GeneralSearchConfigGroup,
  GeneralSearchConfigResponse,
  GeneralSearchConfigType,
} from "@/services/generalSearch/search";
import type {
  GeneralSearchFiltersConfig,
  GeneralSearchFiltersResultGroup,
} from "@/components/GeneralSearchFilters";

export const mapResultGroupId = (name: string): GeneralSearchFiltersResultGroup => {
  const n = (name || "").toLowerCase();
  if (n.includes("pág") || n.includes("pag")) return "pages";
  return "downloads";
};

export const weightToNumber = (w: unknown): number => {
  const n = typeof w === "number" ? w : Number(String(w ?? ""));
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
};

const mapIdName = (item: GeneralSearchConfigType | GeneralSearchConfigCampus) => ({
  id: String(item.id),
  name: item.name,
});

const mapGroupTypes = (types?: GeneralSearchConfigType[]) => (types ?? []).map(mapIdName);

const compareOfferTypes = (a: GeneralSearchConfigGroup, b: GeneralSearchConfigGroup): number => {
  const wa = weightToNumber(a.field_weight);
  const wb = weightToNumber(b.field_weight);
  if (wa !== wb) return wa - wb;
  return String(a.name || "").localeCompare(String(b.name || ""));
};

const mapOfferType = (o: GeneralSearchConfigGroup) => ({
  id: String(o.id),
  name: o.name,
  field_weight: o.field_weight,
  types: mapGroupTypes(o.types),
});

const mapResultGroup = (g: GeneralSearchConfigGroup) => ({
  id: mapResultGroupId(g.name),
  name: g.name,
  types: mapGroupTypes(g.types),
});

export const mapConfigOfferTypes = (cfg: GeneralSearchConfigResponse) =>
  (cfg.offer_types ?? []).slice().sort(compareOfferTypes).map(mapOfferType);

export const mapConfigEstados = (cfg: GeneralSearchConfigResponse) =>
  (cfg.estado ?? []).map((e) => ({
    id: String(e.id),
    name: e.name,
    campus: (e.campus ?? []).map(mapIdName),
  }));

export const mapConfigResultGroups = (cfg: GeneralSearchConfigResponse) =>
  (cfg.tipos_de_resultado ?? []).map(mapResultGroup);

export const buildGeneralSearchFiltersConfig = (
  cfg: GeneralSearchConfigResponse,
): GeneralSearchFiltersConfig => ({
  offerTypes: mapConfigOfferTypes(cfg),
  estados: mapConfigEstados(cfg),
  resultGroups: mapConfigResultGroups(cfg),
});

/** Opciones (value/label) del grupo de resultados "downloads". */
export const getDownloadsTypeOptions = (
  cfg: GeneralSearchConfigResponse,
): { value: string; label: string }[] => {
  const downloadsGroup = mapConfigResultGroups(cfg).find((g) => g.id === "downloads");
  return (downloadsGroup?.types ?? []).map((t) => ({ value: String(t.id), label: t.name }));
};

/** Convierte una fecha CMS `YYYYMMDD` en `YYYY-MM-DD`. */
export const deriveDateValueFromDateFrom = (dateFromRaw: string): string | undefined => {
  if (!dateFromRaw || !/^\d{8}$/.test(dateFromRaw)) return undefined;
  const y = dateFromRaw.slice(0, 4);
  const m = dateFromRaw.slice(4, 6);
  const d = dateFromRaw.slice(6, 8);
  return `${y}-${m}-${d}`;
};
