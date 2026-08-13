export type UnknownRecord = Record<string, unknown>;

export const isRecord = (v: unknown): v is UnknownRecord => Boolean(v) && typeof v === "object";

export const asRecord = (v: unknown): UnknownRecord | undefined => (isRecord(v) ? v : undefined);

export const asString = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);

export const asNonEmptyString = (v: unknown): string | undefined => {
  const s = asString(v);
  return s && s.trim() ? s : undefined;
};

export const asFiniteNumber = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) ? v : undefined;

export const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export const getField = (obj: UnknownRecord | undefined, key: string): unknown =>
  obj ? obj[key] : undefined;

export const getFieldData = (obj: UnknownRecord | undefined, key: string): unknown[] => {
  const field = asRecord(getField(obj, key));
  return asArray(field?.data);
};

export const getFirstRecord = (obj: UnknownRecord | undefined, key: string): UnknownRecord | undefined =>
  asRecord(getFieldData(obj, key)[0]);

export const getFirstValue = (field: unknown): string | undefined => {
  const first = asRecord(asArray(asRecord(field)?.data)[0]);
  return asString(first?.value);
};

export const parseWeight = (v: unknown): number => {
  const n = typeof v === "number" ? v : Number(String(v ?? ""));
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
};

export const toAbsoluteBackendUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export const toAbsoluteUrlWithBase = (uri: string | undefined, base: string): string | undefined => {
  if (!uri) return undefined;
  if (/^https?:\/\//i.test(uri)) return uri;
  const cleanBase = base.replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${cleanBase}${path}`;
};

export const getKeyedFirstRecord = (field: unknown): UnknownRecord | undefined => {
  const data = asRecord(asRecord(field)?.data);
  if (!data) return undefined;
  const firstKey = Object.keys(data)[0];
  return firstKey ? asRecord(data[firstKey]) : undefined;
};

export const stripHtmlToText = (html?: string): string => {
  if (!html || typeof html !== "string") return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};
