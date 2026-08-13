import { apiUrl, fetchJson } from './apiUrl';

export interface TecmiblogCard {
  id: string;
  imageSrc?: string;
  imageAlt?: string;
  category?: string;
  title: string;
  href?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type JsonApiPayload = any;

export interface GetTecmiblogParams {
  limit?: number;
  lang?: 'en' | 'es';
}

export const getTecmiblog = async (
  { limit = 10, lang }: GetTecmiblogParams = {},
  init?: RequestInit,
): Promise<TecmiblogCard[]> => {
  const url = apiUrl('/api/integrations/tecmiblog', { _format: 'json', lang });
  let payload: JsonApiPayload;
  try {
    payload = await fetchJson<JsonApiPayload>(url, { cache: 'no-store', ...init });
  } catch {
    return [];
  }
  const data = Array.isArray(payload?.data) ? payload.data : [];

  const cards: TecmiblogCard[] = data
    .map((entry: JsonApiPayload): TecmiblogCard | null => {
      const attrs = entry?.attributes || {};
      const observed = attrs.observed_entity || {};
      const title = typeof observed.title === 'string' ? observed.title : '';
      if (!title) return null;

      const media = observed.media || {};
      const imageSrc = (typeof media.webp === 'string' && media.webp) || (typeof media.url === 'string' && media.url) || undefined;
      if (!imageSrc) return null;

      const category = observed.categoria?.label;

      const path = observed.path || {};
      const href = (typeof path.absolute === 'string' && path.absolute) || (typeof path.alias === 'string' && path.alias) || undefined;

      return {
        id: typeof entry.id === 'string' ? entry.id : String(observed.id ?? title),
        imageSrc,
        imageAlt: title,
        category: typeof category === 'string' ? category : undefined,
        title,
        href,
      };
    })
    .filter((c: TecmiblogCard | null): c is TecmiblogCard => Boolean(c))
    .slice(0, limit);

  return cards;
};

export default getTecmiblog;
