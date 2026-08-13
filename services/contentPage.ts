import { apiUrl, fetchJson } from './apiUrl';

export type ContentPageNode = unknown;

export type ContentType = 'tecmilenio_section' | 'tecmilenio_page' | 'campus' | 'home' | 'error_page';

export interface GetContentPageParams {
  lang?: 'en' | 'es';
  title: string;
  type?: ContentType;
}

export const getContentPage = async ({ lang, title, type = 'tecmilenio_page' }: GetContentPageParams): Promise<ContentPageNode[]> => {
  const url = apiUrl('/api/content', { type, title, lang });
  const nodes = await fetchJson<ContentPageNode[]>(url, { cache: 'no-store' });
  return Array.isArray(nodes) ? nodes : [];
};

export default getContentPage;
