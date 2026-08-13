import { apiUrl, fetchJson } from './apiUrl';

// Tipos normalizados de salida para el Header
export type SimpleLink = { text: string; url: string };

export type MenuItem =
  | { type: 'link'; text: string; url: string }
  | { type: 'dropdown'; label: string; icon?: string | null; collapseIcon?: string | null; children: SimpleLink[] }
  | { type: 'icon-link'; icon: string; text: string; url: string }
  | { type: 'icon-only'; icon: string; url: string }
  | { type: 'link-with-label'; label: string; text: string; url: string };

export type FloatingButton = {
  id: string;
  label: string;
  icon: string;
  functionName: string; // ej: "Whatsapp", "Llamada", "Asistente virtual", "Forma de contacto"
  functionTid: string;
  configurationHtml?: string | null;
  whatsappTitle?: string | null;
  whatsappHeader?: string | null;
};

export type FloatingContactCta = {
  label: string;
  icon: string;
};

export type HeaderData = {
  preHeader: SimpleLink[];
  languages: { value: string; label: string }[];
  searchIcon: string | null;
  searchPlaceholder: string | null;
  siteLogo: { uri: string; alt: string; title?: string; name?: string } | null;
  mainMenu: MenuItem[];
  contactLink: MenuItem | null; // normalmente 'icon-link'
  mobileSecondMenuTitle?: string | null;
  floatingButtons: FloatingButton[];
  floatingContactCta: FloatingContactCta | null;
};

// Tipos parciales de la respuesta Drupal que nos interesan
type DrupalValue<T = string> = { value: T };

type DrupalFieldListString = {
  type: 'list_string';
  data: { value: string; label: string }[];
};

type DrupalIconField = {
  type: 'iconify_field_icon';
  data: DrupalValue[];
};

type DrupalStringField = {
  type: 'string';
  data: DrupalValue[];
};

type DrupalStringLongField = {
  type: 'string_long';
  data: DrupalValue[];
};

type DrupalFile = {
  file_id: number;
  uri: string;
  file_name: string;
  file_size: number;
  mimetype: string;
  alt: string;
  title: string;
};

type DrupalEntityReference = {
  type: 'entity_reference';
  data: Record<string, { entity_reference_id: number; bundle: string; name: string; file: DrupalFile }>;
};

type DrupalEntityRefRevisionsItem = {
  id: number;
  bundle: string;
  data: Record<string, unknown>;
};

type DrupalEntityRefRevisions = {
  type: 'entity_reference_revisions';
  display_mode?: string;
  data: DrupalEntityRefRevisionsItem[];
};

type DrupalHeaderNode = {
  id: number;
  bundle: 'header';
  data: Record<string, DrupalFieldListString | DrupalIconField | DrupalStringField | DrupalStringLongField | DrupalEntityReference | DrupalEntityRefRevisions>;
};

// Helpers para extraer valores comunes
const hasValueArray = (field: unknown): field is { data: Array<{ value: unknown }> } => {
  if (!field || typeof field !== 'object') return false;
  const data = (field as { data?: unknown }).data;
  if (!Array.isArray(data)) return false;
  return data.length === 0 || (data[0] !== null && typeof data[0] === 'object' && 'value' in (data[0] as object));
};

const getFirstValue = (field?: unknown | null): string | null => {
  if (!field || !hasValueArray(field)) return null;
  const first = field.data[0]?.value;
  return typeof first === 'string' ? first : null;
};

const isDrupalStringField = (field: unknown): field is DrupalStringField => {
  return !!field && typeof field === 'object' && (field as DrupalStringField).type === 'string';
};

const isDrupalStringLongField = (field: unknown): field is DrupalStringLongField => {
  return !!field && typeof field === 'object' && (field as DrupalStringLongField).type === 'string_long';
};

const isDrupalIconField = (field: unknown): field is DrupalIconField => {
  return !!field && typeof field === 'object' && (field as DrupalIconField).type === 'iconify_field_icon';
};

const getString = (obj: Record<string, unknown> | undefined, field: string): string | null => {
  if (!obj) return null;
  const f = obj[field];
  return isDrupalStringField(f) ? getFirstValue(f) : null;
};

const getStringLong = (obj: Record<string, unknown> | undefined, field: string): string | null => {
  if (!obj) return null;
  const f = obj[field];
  return isDrupalStringLongField(f) ? getFirstValue(f) : null;
};

const getIcon = (obj: Record<string, unknown> | undefined, field: string): string | null => {
  if (!obj) return null;
  const f = obj[field];
  return isDrupalIconField(f) ? getFirstValue(f) : null;
};

const getFileFromEntityRef = (field?: DrupalEntityReference): { uri: string; alt: string; title?: string; name?: string } | null => {
  if (!field || field.type !== 'entity_reference' || !field.data) return null;
  const first = Object.values(field.data)[0];
  if (!first || !first.file) return null;
  return { uri: first.file.uri, alt: first.file.alt, title: first.file.title, name: first.name };
};

const parseLinkSencillo = (item: DrupalEntityRefRevisionsItem): SimpleLink | null => {
  const text = getString(item.data, 'field_texto_de_link');
  const url = getString(item.data, 'field_url');
  if (!text || !url) return null;
  return { text, url };
};

const parseSimpleLinkItem = (item: DrupalEntityRefRevisionsItem): MenuItem | null => {
  const link = parseLinkSencillo(item);
  return link ? { type: 'link', ...link } : null;
};

const parseDropdownMenuItem = (item: DrupalEntityRefRevisionsItem): MenuItem | null => {
  const data = item.data;
  const label = getString(data, 'field_label');
  if (!label) return null;

  const childrenField = data['field_child_link'] as DrupalEntityRefRevisions | undefined;
  const children: SimpleLink[] = Array.isArray(childrenField?.data)
    ? childrenField!.data
        .map((child) => parseLinkSencillo(child))
        .filter((x): x is SimpleLink => Boolean(x))
    : [];

  // Si no hay hijos pero existe URL directa, tratamos como link directo
  if (!children.length) {
    const directUrl = getString(data, 'field_url');
    if (directUrl) return { type: 'link', text: label, url: directUrl };
  }

  return {
    type: 'dropdown',
    label,
    icon: getIcon(data, 'field_dropdown_icon'),
    collapseIcon: getIcon(data, 'field_icono_colapsar'),
    children,
  };
};

const parseIconLinkItem = (item: DrupalEntityRefRevisionsItem): MenuItem | null => {
  const data = item.data;
  const icon = getIcon(data, 'field_icono');
  const text = getString(data, 'field_texto_de_link');
  const url = getString(data, 'field_url');
  if (!icon || !text || !url) return null;
  return { type: 'icon-link', icon, text, url };
};

const parseIconOnlyItem = (item: DrupalEntityRefRevisionsItem): MenuItem | null => {
  const data = item.data;
  const icon = getIcon(data, 'field_icono');
  const url = getString(data, 'field_url');
  if (!icon || !url) return null;
  return { type: 'icon-only', icon, url };
};

const parseLinkWithLabelItem = (item: DrupalEntityRefRevisionsItem): MenuItem | null => {
  const data = item.data;
  const label = getString(data, 'field_label');
  const text = getString(data, 'field_texto_de_link');
  const url = getString(data, 'field_url');
  if (!label || !text || !url) return null;
  return { type: 'link-with-label', label, text, url };
};

const MENU_ITEM_PARSERS: Record<string, (item: DrupalEntityRefRevisionsItem) => MenuItem | null> = {
  links_dropdown_menu: parseDropdownMenuItem,
  link_sencillo: parseSimpleLinkItem,
  link_con_icono: parseIconLinkItem,
  link_de_icono: parseIconOnlyItem,
  link_con_label: parseLinkWithLabelItem,
};

const parseMenuItemByDisplay = (item: DrupalEntityRefRevisionsItem, display?: string): MenuItem | null => {
  // Por defecto se intenta como link_sencillo
  const parser = (display && MENU_ITEM_PARSERS[display]) || parseSimpleLinkItem;
  return parser(item);
};

const parseLanguagesFromSiteField = (siteLanguagesField: unknown): { value: string; label: string }[] => {
  if (!siteLanguagesField || typeof siteLanguagesField !== 'object') return [];
  const siteLangs = (siteLanguagesField as { data?: unknown }).data;
  if (!Array.isArray(siteLangs)) return [];
  return siteLangs
    .map((l) => {
      if (!l || typeof l !== 'object') return null;
      const value = (l as { value?: unknown }).value;
      const label = (l as { label?: unknown }).label;
      if (typeof value !== 'string' || typeof label !== 'string') return null;
      return { value, label };
    })
    .filter((x): x is { value: string; label: string } => Boolean(x));
};

const parseLanguages = (data: Record<string, unknown>): { value: string; label: string }[] => {
  const languagesList = data['field_languages'] as DrupalFieldListString | undefined;
  if (Array.isArray(languagesList?.data)) {
    return languagesList.data.map((l) => ({ value: l.value, label: l.label }));
  }
  return parseLanguagesFromSiteField(data['field_site_languages']);
};

const parseFloatingButton = (btn: DrupalEntityRefRevisionsItem): FloatingButton | null => {
  const btnData = btn.data as Record<string, unknown> | undefined;
  const label = getString(btnData, 'field_label');
  const icon = getIcon(btnData, 'field_icono');
  const fnField = btnData?.['field_button_function'] as { data?: Array<{ name?: string; tid?: string }> } | undefined;
  const fnEntry = Array.isArray(fnField?.data) ? fnField!.data[0] : undefined;
  const functionName = typeof fnEntry?.name === 'string' ? fnEntry.name : '';
  const functionTid = typeof fnEntry?.tid === 'string' ? fnEntry.tid : '';
  if (!label || !icon || !functionName) return null;

  const cfg = btnData?.['field_configuration'] as { data?: Array<{ value?: unknown }> } | undefined;
  const cfgValue = Array.isArray(cfg?.data) ? cfg!.data[0]?.value : undefined;
  const configurationHtml = typeof cfgValue === 'string' && cfgValue.trim().length > 0 ? cfgValue : null;

  return {
    id: String(btn.id ?? functionTid ?? label),
    label,
    icon,
    functionName,
    functionTid,
    configurationHtml,
    whatsappTitle: getString(btnData, 'field_title_whatsapp'),
    whatsappHeader: getStringLong(btnData, 'field_header_whatsapp'),
  };
};

export const getHeader = async (lang?: 'en' | 'es', init?: RequestInit): Promise<HeaderData> => {
  const url = apiUrl('/api/content', { type: 'header', lang });
  const nodes = await fetchJson<DrupalHeaderNode[]>(url, init);

  const node = nodes?.[0];
  const data = (node?.data || {}) as Record<string, unknown>;

  // PreHeader (link_sencillo)
  const preHeaderField = data['field_menu_preheader'] as DrupalEntityRefRevisions | undefined;
  const preHeaderDisplay = preHeaderField?.display_mode || 'link_sencillo';
  const preHeader: SimpleLink[] = Array.isArray(preHeaderField?.data)
    ? preHeaderField!.data
        .map((item) => (preHeaderDisplay === 'link_sencillo' ? parseLinkSencillo(item) : null))
        .filter((x): x is SimpleLink => Boolean(x))
    : [];

  // Languages: aceptar dos formatos
  const languages = parseLanguages(data);

  // Search Icon
  const searchIcon = getIcon(data, 'field_icono_buscar');

  // Search Placeholder
  const searchPlaceholder = getString(data, 'field_search_field_placeholder');

  // Mobile second menu title
  const mobileSecondMenuTitle = getString(data, 'field_mobile_title_second_menu');

  // Logo
  const siteLogoField = data['field_site_logo'] as DrupalEntityReference | undefined;
  const siteLogo = getFileFromEntityRef(siteLogoField);

  // Main menu
  const mainMenuField = data['field_menu_principal'] as DrupalEntityRefRevisions | undefined;
  const mainMenuDisplay = mainMenuField?.display_mode;
  const mainMenu: MenuItem[] = Array.isArray(mainMenuField?.data)
    ? mainMenuField!.data
        .map((item) => parseMenuItemByDisplay(item, mainMenuDisplay))
        .filter((x): x is MenuItem => Boolean(x))
    : [];

  // Contact link
  const contactField = data['field_link_contacto'] as DrupalEntityRefRevisions | undefined;
  const contactDisplay = contactField?.display_mode;
  const contactLink: MenuItem | null = Array.isArray(contactField?.data)
    ? parseMenuItemByDisplay(contactField!.data[0], contactDisplay)
    : null;

  // Floating menu
  const floatingMenuField = data['field_floating_menu'] as DrupalEntityRefRevisions | undefined;
  const floatingMenuFirst = Array.isArray(floatingMenuField?.data) ? floatingMenuField!.data[0] : undefined;

  // CTA principal del botón flotante (label + icon)
  const ctaField = floatingMenuFirst?.data?.['field_text_icon_contact'] as DrupalEntityRefRevisions | undefined;
  const ctaFirst = Array.isArray(ctaField?.data) ? ctaField!.data[0] : undefined;
  const ctaLabel = getString(ctaFirst?.data, 'field_label');
  const ctaIcon = getIcon(ctaFirst?.data, 'field_icono');
  const floatingContactCta: FloatingContactCta | null = ctaLabel && ctaIcon ? { label: ctaLabel, icon: ctaIcon } : null;

  const floatingButtonsField = floatingMenuFirst?.data?.['field_floating_menu_buttons'] as DrupalEntityRefRevisions | undefined;
  const rawFloatingButtons = Array.isArray(floatingButtonsField?.data) ? floatingButtonsField!.data : [];
  const floatingButtons: FloatingButton[] = rawFloatingButtons
    .map((btn) => parseFloatingButton(btn))
    .filter((x): x is FloatingButton => Boolean(x));

  return {
    preHeader,
    languages,
    searchIcon,
    searchPlaceholder,
    siteLogo,
    mainMenu,
    contactLink,
    mobileSecondMenuTitle,
    floatingButtons,
    floatingContactCta,
  };
};

export default getHeader;
