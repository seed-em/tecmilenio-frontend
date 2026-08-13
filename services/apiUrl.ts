export type Query = Record<string, string | number | boolean | undefined | null>;

const getBaseUrl = (): string => {
  const base = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!base) throw new Error('NEXT_PUBLIC_SERVER_URL is not defined');
  return base.endsWith('/') ? base.slice(0, -1) : base;
};

const getPreferredLang = (): 'es' | 'en' => {
  try {
    // 1) URL prefix: /es or /en
    if (typeof window !== 'undefined') {
      const seg = (window.location.pathname.split('/')[1] || '').toLowerCase();
      if (seg === 'en' || seg === 'es') return seg;
    }
    // 2) localStorage cache
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('geo-locale');
      if (cached === 'en' || cached === 'es') return cached;
      const nav = navigator?.language?.toLowerCase() || '';
      if (nav.startsWith('en')) return 'en';
    }
  } catch {}
  return 'es';
};

export const apiUrl = (path: string, query?: Query): URL => {
  const base = getBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${base}${cleanPath}`);
  const finalQuery: Query = { ...query };
  const hasLocalePathPrefix = /^\/(es|en)(\/|$)/i.test(cleanPath);
  // Añadir lang si no viene especificado y el path no incluye ya el prefijo de idioma
  if (!hasLocalePathPrefix && (finalQuery.lang === undefined || finalQuery.lang === null)) {
    finalQuery.lang = getPreferredLang();
  }
  Object.entries(finalQuery).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  return url;
};

export class ApiError extends Error {
  status: number;
  url: string;
  body?: unknown;
  constructor(message: string, status: number, url: string, body?: unknown) {
    super(message);
    this.status = status;
    this.url = url;
    this.body = body;
  }
}

export const fetchJson = async <T>(pathOrUrl: string | URL, init?: RequestInit): Promise<T> => {
  const url =
    typeof pathOrUrl === 'string'
      ? (/^https?:\/\//i.test(pathOrUrl) ? new URL(pathOrUrl) : apiUrl(pathOrUrl))
      : pathOrUrl;
  let res: Response;
  try {
    res = await fetch(url.toString(), {
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      ...init,
    });
  } catch (e) {
    const err = e as { name?: string } | undefined;
    if (err?.name === 'AbortError') throw e;
    throw new ApiError(`Network error`, 0, url.toString());
  }
  const contentType = res.headers.get('content-type') || '';
  const isJson = /json/i.test(contentType);
  const body = isJson ? await res.json().catch(() => undefined) : await res.text().catch(() => undefined);
  if (!res.ok) {
    throw new ApiError(`Request failed with status ${res.status}`, res.status, url.toString(), body);
  }
  return body as T;
};
