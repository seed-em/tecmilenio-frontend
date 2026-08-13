type Primitive = string | number | boolean | null | undefined;
export type EventPayload = Record<string, Primitive | Primitive[] | Record<string, Primitive>>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

const isBrowser = (): boolean => typeof window !== "undefined";

export function pushEvent(event: string, payload: EventPayload = {}): void {
  if (!isBrowser()) return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...payload });
  } catch {
    // noop
  }
}

export function trackPageView(path: string, title?: string): void {
  if (!isBrowser()) return;
  pushEvent("page_view", {
    page_path: path,
    page_location: window.location.href,
    page_title: title || document.title,
  });
  const ga4Id = process.env.NEXT_PUBLIC_GA4_ID;
  if (ga4Id && typeof window.gtag === "function") {
    window.gtag("event", "page_view", {
      page_path: path,
      page_location: window.location.href,
      page_title: title || document.title,
      send_to: ga4Id,
    });
  }
}

export function trackCtaClick(params: {
  label: string;
  href?: string;
  location?: string;
  variant?: string;
}): void {
  pushEvent("cta_click", {
    cta_label: params.label,
    cta_href: params.href ?? "",
    cta_location: params.location ?? "",
    cta_variant: params.variant ?? "",
  });
}

export function trackFileDownload(params: {
  file_url: string;
  file_name?: string;
  link_text?: string;
}): void {
  pushEvent("file_download", {
    file_url: params.file_url,
    file_name: params.file_name ?? inferFileName(params.file_url),
    file_extension: inferExtension(params.file_url),
    link_text: params.link_text ?? "",
  });
}

export function trackSearch(params: {
  search_term: string;
  search_scope?: string;
  filters?: Record<string, Primitive | Primitive[]>;
}): void {
  pushEvent("search", {
    search_term: params.search_term,
    search_scope: params.search_scope ?? "",
    ...(params.filters
      ? { search_filters: JSON.stringify(params.filters) }
      : {}),
  });
}

export function trackGenerateLead(params: {
  form_id: string;
  form_name?: string;
  method?: string;
  value?: number;
  currency?: string;
  extra?: EventPayload;
}): void {
  pushEvent("generate_lead", {
    form_id: params.form_id,
    form_name: params.form_name ?? params.form_id,
    method: params.method ?? "form",
    currency: params.currency ?? "MXN",
    value: params.value ?? 0,
    ...(params.extra ?? {}),
  });
}

function inferFileName(url: string): string {
  try {
    const u = new URL(url, isBrowser() ? window.location.origin : "http://localhost");
    const last = u.pathname.split("/").filter(Boolean).pop() || "";
    return decodeURIComponent(last);
  } catch {
    return url;
  }
}

function inferExtension(url: string): string {
  const name = inferFileName(url);
  const dot = name.lastIndexOf(".");
  if (dot < 0) return "";
  return name.slice(dot + 1).toLowerCase();
}
