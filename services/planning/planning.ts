import { apiUrl, fetchJson, type Query } from '../apiUrl';
import type { MultiSelectOption } from '@/components/ui/MultiSelect';

export type BilingualField = { first?: string; second?: string };

export type PlanningEntityAttributes = {
  drupal_internal__id?: number;
  langcode?: string;
  field_amount?: string;
  field_campus?: string;
  field_educational_level?: BilingualField;
  field_notes?: BilingualField;
  field_period?: string;
  field_program?: BilingualField;
  field_term?: BilingualField;
};

export type PlanningEntity = {
  id: string;
  type?: string;
  attributes: PlanningEntityAttributes;
};

export type PlanningFilters = {
  educationalLevel?: string;
  program?: string;
  campus?: string;
  period?: string;
};

export type MailSubmitPayload = {
  form_type: 'planning';
  data: {
    educational_level: string;
    program_type: string;
    campus: string;
    period: string;
    amount: string;
    email: string;
  };
  turnstile_token: string;
};

type JsonApiPlanningResponse = {
  data?: PlanningEntity[];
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

const bilingualFilterKey = (field: 'field_educational_level' | 'field_program', lang: 'es' | 'en'): string => {
  const suffix = lang === 'en' ? 'second' : 'first';
  return `filter[${field}.${suffix}]`;
};

export const buildPlanningJsonApiPath = (lang: 'es' | 'en'): string =>
  `/${lang}/jsonapi/imported_entities/planning`;

export const buildPlanningJsonApiQuery = (lang: 'es' | 'en', filters?: PlanningFilters): Query => {
  const query: Query = {};

  if (filters?.educationalLevel) {
    query[bilingualFilterKey('field_educational_level', lang)] = filters.educationalLevel;
  }
  if (filters?.program) {
    query[bilingualFilterKey('field_program', lang)] = filters.program;
  }
  if (filters?.campus) {
    query['filter[field_campus]'] = filters.campus;
  }
  if (filters?.period) {
    query['filter[field_period]'] = filters.period;
  }

  return query;
};

export const getPlanningEntities = async (
  lang: 'es' | 'en',
  filters?: PlanningFilters,
  init?: RequestInit,
): Promise<PlanningEntity[]> => {
  const url = apiUrl(buildPlanningJsonApiPath(lang), buildPlanningJsonApiQuery(lang, filters));
  const res = await fetchJson<JsonApiPlanningResponse>(url, { cache: 'no-store', ...init });
  return Array.isArray(res?.data) ? res.data : [];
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

export const getEducationalLevelOptions = (entities: PlanningEntity[], lang: 'es' | 'en'): MultiSelectOption[] => {
  const values = uniqueSorted(entities.map((e) => getLocalizedValue(e.attributes.field_educational_level, lang)));
  return values.map((value) => ({ value, label: value }));
};

export const getProgramOptions = (entities: PlanningEntity[], lang: 'es' | 'en'): MultiSelectOption[] => {
  const values = uniqueSorted(entities.map((e) => getLocalizedValue(e.attributes.field_program, lang)));
  return values.map((value) => ({ value, label: value }));
};

export const getCampusOptions = (entities: PlanningEntity[]): MultiSelectOption[] => {
  const values = uniqueSorted(entities.map((e) => (e.attributes.field_campus || '').trim()));
  return values.map((value) => ({ value, label: value }));
};

export const getPeriodOptions = (entities: PlanningEntity[]): MultiSelectOption[] => {
  const values = uniqueSorted(entities.map((e) => (e.attributes.field_period || '').trim()));
  return values.map((value) => ({ value, label: value }));
};

export const getAmount = (entities: PlanningEntity[]): number => {
  const raw = entities.map((e) => (e.attributes.field_amount || '0'))[0];
  return parseFloat(raw.replace(/,/g, ''));
};

export const findMatchingPlanningEntity = (
  entities: PlanningEntity[],
  lang: 'es' | 'en',
  selection: Required<PlanningFilters>,
): PlanningEntity | undefined => {
  return entities.find((entity) => {
    const attrs = entity.attributes;
    return (
      getLocalizedValue(attrs.field_educational_level, lang) === selection.educationalLevel &&
      getLocalizedValue(attrs.field_program, lang) === selection.program &&
      (attrs.field_campus || '').trim() === selection.campus &&
      (attrs.field_period || '').trim() === selection.period
    );
  });
};

export const submitPlanningNotification = async (params: {
  lang: 'es' | 'en';
  email: string;
  educational_level: string;
  program_type: string;
  campus: string;
  period: string;
  amount: string;
  turnstile_token: string;
}): Promise<void> => {
  const payload: MailSubmitPayload = {
    form_type: 'planning',
    data: {
      educational_level: params.educational_level,
      program_type: params.program_type,
      campus: params.campus,
      period: params.period,
      email: params.email,
      amount: params.amount,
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
