import { apiUrl, fetchJson } from './apiUrl';

export type SimpleLink = { text: string; url: string };

export type IconLink = { icon: string; url: string };

export type LabeledLink = { label: string; text: string; url: string };

export type FooterData = {
  siteLogo: { uri: string; alt: string; title?: string; name?: string } | null;
  social: IconLink[];
  phone: LabeledLink | null;
  email: LabeledLink | null;
  addressHtml: string | null;
  privacyLinks: SimpleLink[];
  col1Title: string | null;
  col1Links: Array<{ icon: string; text: string; url: string }>;
  col2Title: string | null;
  col2Links: Array<{ icon: string; text: string; url: string }>;
};

type DrupalValue<T = string> = { value: T };

type DrupalStringField = { type: 'string'; data: DrupalValue[] };

type DrupalTextLong = { type: 'text_long'; data: DrupalValue[] };

type DrupalIconField = { type: 'iconify_field_icon'; data: DrupalValue[] };

type DrupalEntityReference = {
  type: 'entity_reference';
  data: Record<string, { entity_reference_id: number; bundle: string; name: string; file: DrupalFile }>;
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

type DrupalFooterNode = {
  id: number;
  bundle: 'footer';
  data: Record<string, DrupalStringField | DrupalTextLong | DrupalIconField | DrupalEntityReference | DrupalEntityRefRevisions>;
};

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

const isDrupalTextLongField = (field: unknown): field is DrupalTextLong => {
  return !!field && typeof field === 'object' && (field as DrupalTextLong).type === 'text_long';
};

const isDrupalIconField = (field: unknown): field is DrupalIconField => {
  return !!field && typeof field === 'object' && (field as DrupalIconField).type === 'iconify_field_icon';
};

const getFieldValue = (
  obj: Record<string, unknown> | undefined,
  field: string,
  isType: (value: unknown) => boolean
): string | null => {
  if (!obj) return null;
  const f = obj[field];
  return isType(f) ? getFirstValue(f) : null;
};

const getString = (obj: Record<string, unknown> | undefined, field: string): string | null =>
  getFieldValue(obj, field, isDrupalStringField);

const getTextHtml = (obj: Record<string, unknown> | undefined, field: string): string | null =>
  getFieldValue(obj, field, isDrupalTextLongField);

const getIcon = (obj: Record<string, unknown> | undefined, field: string): string | null =>
  getFieldValue(obj, field, isDrupalIconField);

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

const parseIconLink = (item: DrupalEntityRefRevisionsItem): { icon: string; text?: string; url: string } | null => {
  const icon = getIcon(item.data, 'field_icono');
  const text = getString(item.data, 'field_texto_de_link');
  const url = getString(item.data, 'field_url');
  if (!icon || !url) return null;
  return { icon, text: text ?? undefined, url };
};

const parseLabelLink = (item: DrupalEntityRefRevisionsItem): LabeledLink | null => {
  const label = getString(item.data, 'field_label');
  const text = getString(item.data, 'field_texto_de_link');
  const url = getString(item.data, 'field_url');
  if (!label || !text || !url) return null;
  return { label, text, url };
};

const getIconLinks = (field?: DrupalEntityRefRevisions) =>
  Array.isArray(field?.data)
    ? field!.data
        .map((i) => parseIconLink(i))
        .filter((x): x is { icon: string; text?: string; url: string } => Boolean(x))
        .map(({ icon, text, url }) => ({ icon, text: text || '', url }))
    : [];

const getFirstLabeledLink = (field?: DrupalEntityRefRevisions): LabeledLink | null =>
  Array.isArray(field?.data) ? parseLabelLink(field!.data[0]) : null;

export const getFooter = async (lang?: 'en' | 'es'): Promise<FooterData> => {
  const url = apiUrl('/api/content', { type: 'footer', lang });
  const nodes = await fetchJson<DrupalFooterNode[]>(url, { cache: 'no-store' });

  const node = nodes?.[0];
  const data = (node?.data || {}) as Record<string, unknown>;

  // Logo
  const siteLogoField = data['field_site_logo'] as DrupalEntityReference | undefined;
  const siteLogo = getFileFromEntityRef(siteLogoField);

  // Redes sociales (icon_link)
  const socialField = data['field_social_media_icons'] as DrupalEntityRefRevisions | undefined;
  const social: IconLink[] = Array.isArray(socialField?.data)
    ? socialField!.data
        .map((i) => parseIconLink(i))
        .filter((x): x is { icon: string; text?: string; url: string } => Boolean(x))
        .map(({ icon, url }) => ({ icon, url }))
    : [];

  // Teléfono (label_link)
  const phoneField = data['field_telephone'] as DrupalEntityRefRevisions | undefined;
  const phone = getFirstLabeledLink(phoneField);

  // Email (label_link)
  const emailField = data['field_email'] as DrupalEntityRefRevisions | undefined;
  const email = getFirstLabeledLink(emailField);

  // Dirección (HTML)
  const addressHtml = getTextHtml(data, 'field_address');

  // Enlaces adicionales (privacidad/legales)
  const addLinksField = data['field_aditional_links'] as DrupalEntityRefRevisions | undefined;
  const privacyLinks: SimpleLink[] = Array.isArray(addLinksField?.data)
    ? addLinksField!.data.map((i) => parseLinkSencillo(i)).filter((x): x is SimpleLink => Boolean(x))
    : [];

  // Títulos de columnas
  const col1Title = getString(data, 'field_titulo_links_columna_1');
  const col2Title = getString(data, 'field_titulo_links_columna_2');

  // Links de columnas (link_con_icono)
  const col1Links = getIconLinks(data['field_links_columna_1'] as DrupalEntityRefRevisions | undefined);
  const col2Links = getIconLinks(data['field_links_columna_2'] as DrupalEntityRefRevisions | undefined);

  return {
    siteLogo,
    social,
    phone,
    email,
    addressHtml,
    privacyLinks,
    col1Title,
    col1Links,
    col2Title,
    col2Links,
  };
};

export default getFooter;
