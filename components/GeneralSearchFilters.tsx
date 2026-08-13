"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { getIcon } from "@/utils/icons";
import { DatePicker, MultiSelect } from "@/components/ui";

type Option = { id: string; name: string };

export type GeneralSearchFiltersResultGroup = "pages" | "downloads";

export interface GeneralSearchFiltersConfig {
  offerTypes: { id: string; name: string; types?: Option[] }[];
  estados: { id: string; name: string; campus?: Option[] }[];
  resultGroups: { id: GeneralSearchFiltersResultGroup; name: string; types?: { id: string; name: string }[] }[];
}

export interface GeneralSearchFiltersValue {
  offerTypeIds?: string[];
  programTypeIds?: string[];
  estadoIds?: string[];
  campusIds?: string[];
  resultGroupId?: GeneralSearchFiltersResultGroup;
  contentTypeId?: string;
  contentTypeIds?: string[];
  dateValue?: string;
}

export interface GeneralSearchFiltersPlaceholders {
  offerType?: string;
  programType?: string;
  estado?: string;
  campus?: string;
  resultType?: string;
  contentType?: string;
  date?: string;
  clearText?: string;
  clearAriaLabel?: string;
  clearIconName?: string;
}

type SingleSelectOption = { value: string; label: string; disabled?: boolean };

function SingleSelect({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  className,
}: {
  options: SingleSelectOption[];
  value?: string;
  onChange: (value?: string) => void;
  placeholder: string;
  disabled: boolean;
  className: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDown = (ev: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(ev.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    if (disabled) setIsOpen(false);
  }, [disabled]);

  const selected = options.find((o) => o.value === value);
  const displayText = selected?.label || placeholder;

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => {
          if (disabled) return;
          setIsOpen((v) => !v);
        }}
        disabled={disabled}
        className={`${className} pr-12 ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span
          className={`min-w-0 flex-1 text-left truncate ${selected ? "text-verde-master-dark-500" : "text-gray-500"}`}
          style={{ fontFamily: "var(--font-mulish)" }}
        >
          {displayText}
        </span>
      </button>

      <ArrowDownwardIcon
        className={`absolute right-3 top-1/2 -translate-y-1/2 text-verde-master-dark-500 transition-transform duration-200 pointer-events-none ${
          isOpen ? "rotate-180" : "rotate-0"
        }`}
      />

      {isOpen && !disabled ? (
        <div className="absolute z-50 w-full mt-1 bg-blanco border border-gray-300 rounded shadow-lg max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`w-full cursor-pointer px-4 py-3 text-left text-verde-master-dark-500 ${opt.disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"}`}
              style={{ fontFamily: "var(--font-mulish)" }}
              disabled={Boolean(opt.disabled)}
              onClick={() => {
                if (opt.disabled) return;
                onChange(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function GeneralSearchFilters({
  className = "",
  title,
  config,
  placeholders,
  value,
  onChange,
  onClear,
  enableDateForPages,
  hideTitle,
}: {
  className?: string;
  title?: string;
  config: GeneralSearchFiltersConfig | null;
  placeholders?: GeneralSearchFiltersPlaceholders;
  value: GeneralSearchFiltersValue;
  onChange: (next: GeneralSearchFiltersValue) => void;
  onClear: () => void;
  enableDateForPages?: boolean;
  hideTitle?: boolean;
}) {
  const { locale } = useGeoLocale();
  const isEn = locale === "en";

  const translateCategoryLabel = (raw: string): string => {
    const n = String(raw || "").trim().toLowerCase();
    if (n === "tecmilenio section") return isEn ? "Other" : "Otros";
    if (!isEn) return raw;
    if (n === "programa" || n === "programas") return "Program";
    return raw;
  };

  const selectBaseClass =
    "w-full bg-blanco rounded-[8px] h-12 px-4 flex items-center justify-between text-verde-master-dark-500";
  const isDownloads = value.resultGroupId === "downloads";

  const disabled = !config;

  const hasAcademicOrLocationFilters =
    Boolean((value.offerTypeIds ?? []).length) ||
    Boolean((value.programTypeIds ?? []).length) ||
    Boolean((value.estadoIds ?? []).length) ||
    Boolean((value.campusIds ?? []).length);

  const offerTypes = useMemo(() => config?.offerTypes ?? [], [config]);
  const selectedOfferIds = useMemo(() => value.offerTypeIds ?? [], [value.offerTypeIds]);
  const programTypes = useMemo(() => {
    if (!selectedOfferIds.length) return [] as Option[];
    const map = new Map<string, string>();
    offerTypes
      .filter((o) => selectedOfferIds.includes(o.id))
      .forEach((o) => (o.types ?? []).forEach((t) => map.set(t.id, t.name)));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [offerTypes, selectedOfferIds]);

  const estados = useMemo(() => config?.estados ?? [], [config]);
  const selectedEstadoIds = useMemo(() => value.estadoIds ?? [], [value.estadoIds]);
  const allCampus: Option[] = useMemo(() => {
    const map = new Map<string, string>();
    estados.forEach((e) => (e.campus ?? []).forEach((c) => map.set(c.id, c.name)));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [estados]);

  const filterCampusIdsByEstadoIds = (campusIds: string[], estadoIds: string[]): string[] => {
    if (!campusIds.length) return campusIds;
    if (!estadoIds.length) return campusIds;

    const allowed = new Set<string>();
    estados
      .filter((e) => estadoIds.includes(e.id))
      .forEach((e) => (e.campus ?? []).forEach((c) => allowed.add(c.id)));

    return campusIds.filter((id) => allowed.has(id));
  };
  const campusOptions: Option[] = useMemo(() => {
    if (!selectedEstadoIds.length) return allCampus.sort((a, b) => a.name.localeCompare(b.name));
    const map = new Map<string, string>();
    estados
      .filter((e) => selectedEstadoIds.includes(e.id))
      .forEach((e) => (e.campus ?? []).forEach((c) => map.set(c.id, c.name)))
    return Array.from(map.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [allCampus, estados, selectedEstadoIds]);

  const resultGroups = config?.resultGroups ?? [];
  const resultGroup = resultGroups.find((g) => g.id === value.resultGroupId);
  const contentTypes = resultGroup?.types ?? [];

  const phOfferType = placeholders?.offerType || "Nivel educativo";
  const phProgramType = placeholders?.programType || "Tipo de programa";
  const phEstado = placeholders?.estado || "Estado";
  const phCampus = placeholders?.campus || "Campus";
  const phResultType = placeholders?.resultType || "Tipo de resultado";
  const phContentType = placeholders?.contentType || "Tipo de contenido";
  const phDate = placeholders?.date || "Buscar por fecha";
  const clearText = placeholders?.clearText || "Limpiar filtros";
  const clearAriaLabel = placeholders?.clearAriaLabel || clearText;
  const ClearIcon = placeholders?.clearIconName ? getIcon(placeholders.clearIconName, DeleteOutlineIcon) : DeleteOutlineIcon;

  const displayTitle = title || "Filtros";
  const dateEnabled = !disabled && (isDownloads || (enableDateForPages && value.resultGroupId === "pages"));

  return (
    <div className={`bg-verde-master-dark-500 rounded-br-[32px] lg:rounded-br-[56px] px-4 lg:px-10 py-6 lg:py-12 pt-0 ${className}`.trim()}>
      {hideTitle ? null : <div className="text-blanco font-extrabold text-xl mb-6">{displayTitle}</div>}

      <div className="flex flex-col gap-4 w-full max-w-full lg:max-w-[360px]">
        <MultiSelect
          options={offerTypes.map((o) => ({ value: o.id, label: o.name }))}
          value={value.offerTypeIds ?? []}
          onChange={(next) =>
            onChange({
              ...value,
              offerTypeIds: next,
              programTypeIds: [],
            })
          }
          placeholder={phOfferType}
          disabled={disabled || isDownloads}
          className="!max-w-none lg:!max-w-none"
        />

        <MultiSelect
          options={programTypes.map((pt) => ({ value: pt.id, label: pt.name }))}
          value={value.programTypeIds ?? []}
          onChange={(next) => onChange({ ...value, programTypeIds: next })}
          placeholder={phProgramType}
          disabled={disabled || isDownloads || !selectedOfferIds.length || programTypes.length === 0}
          className="!max-w-none lg:!max-w-none"
        />

        <MultiSelect
          options={estados.map((e) => ({ value: e.id, label: e.name }))}
          value={value.estadoIds ?? []}
          onChange={(next) =>
            onChange({
              ...value,
              estadoIds: next,
              campusIds: filterCampusIdsByEstadoIds(value.campusIds ?? [], next),
            })
          }
          placeholder={phEstado}
          disabled={disabled || isDownloads}
          className="!max-w-none lg:!max-w-none"
        />

        <MultiSelect
          options={campusOptions.map((c) => ({ value: c.id, label: c.name }))}
          value={value.campusIds ?? []}
          onChange={(next) => onChange({ ...value, campusIds: next })}
          placeholder={phCampus}
          disabled={disabled || isDownloads}
          className="!max-w-none lg:!max-w-none"
        />

        <SingleSelect
          options={resultGroups.map((g) => ({
            value: g.id,
            label: g.name,
            disabled: g.id === "downloads" && hasAcademicOrLocationFilters,
          }))}
          value={value.resultGroupId}
          onChange={(next) =>
            onChange({
              ...value,
              resultGroupId: next as GeneralSearchFiltersResultGroup | undefined,
              contentTypeId: undefined,
              contentTypeIds: undefined,
              dateValue: undefined,
              ...(next === "downloads"
                ? {
                    offerTypeIds: [],
                    programTypeIds: [],
                    estadoIds: [],
                    campusIds: [],
                  }
                : null),
            })
          }
          placeholder={phResultType}
          disabled={disabled}
          className={selectBaseClass}
        />

        {isDownloads ? (
          <MultiSelect
            options={contentTypes.map((ct) => ({ value: ct.id, label: translateCategoryLabel(ct.name) }))}
            value={value.contentTypeIds ?? []}
            onChange={(next) => onChange({ ...value, contentTypeIds: next, contentTypeId: undefined })}
            placeholder={phContentType}
            disabled={disabled || !value.resultGroupId || contentTypes.length === 0}
            className="!max-w-none lg:!max-w-none"
          />
        ) : (
          <SingleSelect
            options={contentTypes.map((ct) => ({ value: ct.id, label: translateCategoryLabel(ct.name) }))}
            value={value.contentTypeId}
            onChange={(next) => onChange({ ...value, contentTypeId: next, contentTypeIds: undefined })}
            placeholder={phContentType}
            disabled={disabled || !value.resultGroupId || contentTypes.length === 0}
            className={selectBaseClass}
          />
        )}

        <div className="relative w-full">
          <DatePicker
            value={value.dateValue ?? ""}
            onChange={(next) => onChange({ ...value, dateValue: next || undefined })}
            placeholder={phDate}
            disabled={!dateEnabled}
            fromYear={2010}
            toYear={new Date().getFullYear() + 1}
            inputClassName={!dateEnabled ? "opacity-50" : ""}
          />
        </div>
      </div>

      <button
        type="button"
        className="cursor-pointer mt-6 flex items-center gap-2 text-verde-master-bright-500 font-bold"
        style={{ fontFamily: "var(--font-mulish)" }}
        onClick={onClear}
        aria-label={clearAriaLabel}
      >
        <span>{clearText}</span>
        <ClearIcon style={{ fontSize: 20 }} />
      </button>
    </div>
  );
}
