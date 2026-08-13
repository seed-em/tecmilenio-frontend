"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { getIcon } from "@/utils/icons";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

type UnknownRecord = Record<string, unknown>;

const EMPTY_RECORD: UnknownRecord = {};

const isRecord = (v: unknown): v is UnknownRecord => Boolean(v) && typeof v === "object";

const getField = (obj: UnknownRecord | undefined, key: string): unknown => {
  return obj ? obj[key] : undefined;
};

const getFirstValue = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || arr.length === 0) return undefined;
  const first = arr[0];
  if (!isRecord(first)) return undefined;
  const v = first.value;
  return typeof v === "string" ? v : undefined;
};

const getFirstEntityName = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || arr.length === 0) return undefined;
  const first = arr[0];
  if (!isRecord(first)) return undefined;
  const name = first.name;
  return typeof name === "string" ? name : undefined;
};

const getFieldDataArray = (obj: UnknownRecord | undefined, key: string): unknown[] => {
  const field = getField(obj, key);
  if (!isRecord(field)) return [];
  const data = field.data;
  return Array.isArray(data) ? (data as unknown[]) : [];
};

type MeetingOption = {
  label: string;
  href: string;
};

export interface MeetingProps {
  payload: unknown;
  className?: string;
}

export default function Meeting({ payload, className }: MeetingProps) {
  const entry = useMemo(() => (isRecord(payload) ? (payload as UnknownRecord) : EMPTY_RECORD), [payload]);
  const data = useMemo(() => (isRecord(entry.data) ? (entry.data as UnknownRecord) : EMPTY_RECORD), [entry.data]);

  const title = getFirstValue(getField(data, "field_title_section")) || "";
  const subtitle = getFirstValue(getField(data, "field_subtitle_section")) || "";
  const placeholder = getFirstValue(getField(data, "field_placeholder")) || "";

  const linkEntry = getFieldDataArray(data, "field_redirection_link")[0];
  const linkData = isRecord(linkEntry) && isRecord(linkEntry.data) ? (linkEntry.data as UnknownRecord) : {};
  const linkText = getFirstValue(getField(linkData, "field_texto_de_link")) || "";
  const linkIconName = getFirstValue(getField(linkData, "field_icono")) || "ic:baseline-arrow-forward";
  const LinkIcon = getIcon(linkIconName);

  const options: MeetingOption[] = useMemo(() => {
    const rows = getFieldDataArray(data, "field_meeting_links");
    return rows
      .map((row) => {
        const rowRec = isRecord(row) ? (row as UnknownRecord) : {};
        const rd = isRecord(rowRec.data) ? (rowRec.data as UnknownRecord) : {};
        const taxonomyName = getFirstEntityName(getField(rd, "field_taxonomia")) || "";
        const href = getFirstValue(getField(rd, "field_url")) || "";
        if (!taxonomyName || !href) return null;
        return { label: taxonomyName, href };
      })
      .filter(Boolean) as MeetingOption[];
  }, [data]);

  const [selectedLabel, setSelectedLabel] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const selectedHref = useMemo(() => {
    const found = options.find((o) => o.label === selectedLabel);
    return found?.href || "";
  }, [options, selectedLabel]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isDisabled = !selectedHref;

  return (
    <section className={`w-full px-4 lg:px-10 ${className ?? ""}`.trim()}>
      <div className="w-full max-w-content mx-auto">
        <div className="bg-verde-profesional-200 rounded-br-[32px] lg:rounded-br-[56px] px-4 min-[361px]:px-8 pb-8 pt-6 lg:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
            <div className="max-w-[536px]">
              {title && (
                <h3 className="text-verde-master-dark-500 font-extrabold leading-tight text-3xl lg:text-5xl">
                  {title}
                </h3>
              )}
            </div>

            <div className="flex flex-col gap-6">
              {subtitle && (
                <p
                  className="text-verde-master-dark-500 font-bold text-base lg:text-xl leading-snug lg:max-w-[340px] w-full"
                  style={{ fontFamily: "var(--font-mulish)" }}
                >
                  {subtitle}
                </p>
              )}

              <div>
                <div ref={dropdownRef} className="relative lg:max-w-[340px] w-full h-12">
                  <button
                    type="button"
                    onClick={() => setIsOpen((v) => !v)}
                    className={
                      "w-full border border-gray-30 border-2 bg-blanco text-verde-master-dark-500 px-4 py-3 pr-10 rounded flex items-center justify-between  hover:border-2 hover:border-verde-master-bright-500 cursor-pointer text-sm"
                    }
                  >
                    <span
                      className={`min-w-0 flex-1 text-left truncate text-sm lg:text-base ${
                        selectedLabel ? "text-verde-master-dark-500" : "text-gray-500"
                      }`}
                      style={{ fontFamily: "var(--font-mulish)" }}
                    >
                      {selectedLabel || placeholder}
                    </span>
                    <ArrowDownwardIcon
                      className={`absolute right-3 top-1/2 -translate-y-1/2 text-verde-master-dark-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-blanco rounded shadow-lg max-h-60 overflow-y-auto">
                      {options.map((o) => (
                        <button
                          key={o.label}
                          type="button"
                          className="w-full text-left flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer"
                          onClick={() => {
                            setSelectedLabel(o.label);
                            setIsOpen(false);
                          }}
                        >
                          <span
                            className="flex-1 text-sm text-verde-master-dark-500"
                            style={{ fontFamily: "var(--font-mulish)" }}
                          >
                            {o.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {linkText && (
                <div className="flex items-center gap-3 justify-center lg:justify-start">
                  <Button
                    href={isDisabled ? undefined : selectedHref}
                    variant="primary"
                    segment="postgraduates"
                    size="medium"
                    disabled={isDisabled}
                    iconRight={<LinkIcon style={{ fontSize: 20 }} />}
                  >
                    {linkText}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
