// JSON-LD configuration constants. Adjust these values to match the real
// Tecmilenio organization profile. Anything that depends on the runtime site
// URL is computed dynamically by the builders.

export const ORG_NAME = "Tecmilenio";

// Organization @id is built dynamically as `${siteUrl}/#organizacion`
export const ORG_ID_FRAGMENT = "#organizacion";

// Local logo served from /public. Used as `logo` in Organization schema.
export const ORG_LOGO_PATH = "/imagotipos/tecmilenio/tecmilenio1.svg";

// Fallback social profiles (used only if the footer has no `social` entries).
export const ORG_SAME_AS: string[] = [];

// Fallback contact (used only if the footer has no `phone`).
export const ORG_CONTACT_TELEPHONE: string | null = null;
export const ORG_CONTACT_TYPE_ES = "Atención a aspirantes";
export const ORG_CONTACT_TYPE_EN = "Admissions support";

// Search action path per locale. Used by the WebSite schema potentialAction.
// `{search_term_string}` is a literal placeholder required by Schema.org.
export const SEARCH_URL_TEMPLATE_BY_LANG: Record<"es" | "en", string> = {
  es: "/buscar?q={search_term_string}",
  en: "/search?q={search_term_string}",
};

// Title heuristics to detect the FAQ section page across locales.
export const FAQ_PAGE_TITLE_PATTERNS: RegExp[] = [
  /^preguntas\s+frecuentes$/i,
  /^frequently\s+asked\s+questions$/i,
];

export type LangKey = "es" | "en";
