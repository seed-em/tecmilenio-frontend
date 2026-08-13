import { apiUrl, fetchJson } from '../apiUrl';
import type { MultiSelectOption } from '@/components/ui/MultiSelect';

export interface BilingualField {
  first?: string;
  second?: string;
}

export interface QuoteEntityAttributes {
  drupal_internal__id?: number;
  field_amount?: string;
  field_estimated_level?: string;
  field_level?: BilingualField;
  field_limit_per_line?: string;
  field_notes?: BilingualField;
  field_term?: BilingualField;
  field_unit_type?: BilingualField;
}

export interface QuoteEntity {
  id: string;
  type?: string;
  attributes: QuoteEntityAttributes;
}

export interface QuoteRow {
  notes: string;
  unitType: string;
  unitCost: number;
  limitPerLine: string;
  term: string;
}

export interface QuoteCalculation {
  rows: QuoteRow[];
  total: number;
  term: string;
}

export type MailSubmitPayload = {
  form_type: 'quote';
  data: {
    level: string;
    num_materias: number;
    cost?: string;
    term?: string;
    notes?: string;
    total: string;
    email: string;
  };
  turnstile_token: string;
};

export type JsonApiQuoteResponse = {
  data?: QuoteEntity[];
};

export const getLocalizedValue = (
  field: BilingualField | string | undefined | null,
  lang: 'es' | 'en',
): string => {
  if (!field) return '';
  if (typeof field === 'string') return field.trim();
  const value = lang === 'en' ? field.second : field.first;
  return typeof value === 'string' ? value.trim() : '';
};

const uniqueSorted = (values: string[]): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  values
    .map((v) => (typeof v === 'string' ? v.trim() : ''))
    .filter(Boolean)
    .forEach((v) => {
      if (seen.has(v)) return;
      seen.add(v);
      out.push(v);
    });
  return out;
};

export const parseAmount = (amount: string): number => {
  // Remove thousand separators, replace comma as decimal separator, parse
  const cleaned = amount.replace(/,/g, '').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

const buildQuoteJsonApiPath = (lang: 'es' | 'en'): string =>
  `/${lang}/jsonapi/imported_entities/quote`;

export const getQuoteEntities = async (
  lang: 'es' | 'en',
  init?: RequestInit,
): Promise<QuoteEntity[]> => {
  const url = apiUrl(buildQuoteJsonApiPath(lang));
  const res = await fetchJson<JsonApiQuoteResponse>(url, {
    cache: 'no-store',
    ...init,
  });
  return Array.isArray(res?.data) ? res.data : [];
};

export const getQuoteEducationalLevelOptions = (
  entities: QuoteEntity[],
  lang: 'es' | 'en',
): MultiSelectOption[] => {
  const values = uniqueSorted(
    entities.map((e) => getLocalizedValue(e.attributes.field_level, lang)),
  );
  return values.map((value) => ({ value, label: value }));
};

export const getQuoteLevelInfo = (
  entities: QuoteEntity[],
  lang: 'es' | 'en',
  levelName: string,
): {
  unitCost: number;
  unitCostRaw: string;
  estimatedLevel: string;
  unitType: string;
  limitPerLine: number;
  limitPerLineRaw: string;
} => {
  const matching = entities.filter(
    (e) =>
      getLocalizedValue(e.attributes.field_level, lang).toLowerCase() ===
      levelName.toLowerCase(),
  );

  if (matching.length === 0) {
    return { unitCost: 0, unitCostRaw: '0', estimatedLevel: '', unitType: '', limitPerLine: 0, limitPerLineRaw: '0' };
  }

  const first = matching[0];
  const { field_amount, field_estimated_level, field_unit_type, field_limit_per_line } = first.attributes;

  return {
    unitCost: parseAmount(field_amount ?? '0'),
    unitCostRaw: field_amount ?? '0',
    estimatedLevel: field_estimated_level ?? '',
    unitType: getLocalizedValue(field_unit_type, lang),
    limitPerLine: field_limit_per_line ? parseAmount(field_limit_per_line) : 0,
    limitPerLineRaw: field_limit_per_line ?? '0',
  };
};

export const calculateQuoteForLevel = (
  entities: QuoteEntity[],
  lang: 'es' | 'en',
  levelName: string,
  numMaterias: number,
): QuoteCalculation => {
  const matching = entities.filter(
    (e) =>
      getLocalizedValue(e.attributes.field_level, lang).toLowerCase() ===
      levelName.toLowerCase(),
  );

  const rows: QuoteRow[] = matching.map((e) => ({
    notes: getLocalizedValue(e.attributes.field_notes, lang),
    unitType: getLocalizedValue(e.attributes.field_unit_type, lang),
    unitCost: parseAmount(e.attributes.field_amount ?? '0'),
    limitPerLine: e.attributes.field_limit_per_line ?? '',
    term: getLocalizedValue(e.attributes.field_term, lang),
  }));

  // Find the first matching entity's term for display
  const term =
    rows.length > 0
      ? rows[0].term
      : '';

  // Calculate total: use the first matching row's unitCost × numMaterias
  const total = rows.length > 0 ? rows[0].unitCost * numMaterias : 0;

  return { rows, total, term };
};

export const submitQuoteEmail = async (params: {
  lang: 'es' | 'en';
  email: string;
  level: string;
  numMaterias: number;
  cost?: string;
  term?: string;
  notes?: string;
  total: string;
  turnstile_token: string;
}): Promise<void> => {
  const payload: MailSubmitPayload = {
    form_type: 'quote',
    data: {
      level: params.level,
      num_materias: params.numMaterias,
      cost: params.cost,
      term: params.term,
      notes: params.notes,
      total: params.total,
      email: params.email,
    },
    turnstile_token: params.turnstile_token,
  };

  const url = apiUrl('/api/mail/submit');
  await fetchJson<unknown>(url, {
    method: 'POST',
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
};
