"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { DayPicker } from "react-day-picker";
import { addMonths, format, parseISO, setMonth as setMonthDateFns, setYear as setYearDateFns } from "date-fns";
import { es, enUS } from "date-fns/locale";
import type { Locale } from "date-fns/locale";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";

export interface DatePickerProps {
  value?: string;
  onChange: (value: string) => void;
  lang?: "es" | "en";
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  success?: boolean;
  className?: string;
  inputClassName?: string;
  popoverClassName?: string;
  fromYear?: number;
  toYear?: number;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

const formatISODate = (d: Date): string => {
  const y = d.getFullYear();
  const m = pad2(d.getMonth() + 1);
  const day = pad2(d.getDate());
  return `${y}-${m}-${day}`;
};

const parseISODateSafe = (value?: string): Date | undefined => {
  const v = (value || "").trim();
  if (!v) return undefined;
  try {
    const d = parseISO(v);
    return Number.isNaN(d.getTime()) ? undefined : d;
  } catch {
    return undefined;
  }
};

const formatDisplayDate = (selected: Date | undefined, effectiveLang: "es" | "en", locale: Locale): string => {
  if (!selected) return "";
  return format(selected, effectiveLang === "en" ? "MM/dd/yyyy" : "dd/MM/yyyy", { locale });
};

const getInputClassName = (
  error: boolean,
  success: boolean,
  disabled: boolean,
  inputClassName: string
): string => {
  const borderClass = error
    ? "border-rojo-error-500"
    : success
      ? "border-verde-master-bright-500"
      : "border-transparent";
  const disabledClass = disabled ? "bg-tono-grises-50 opacity-60 cursor-not-allowed" : "bg-blanco";
  const cursorClass = disabled ? "cursor-not-allowed" : "cursor-pointer";
  return [
    "w-full h-12 px-4 pr-12 rounded-[8px] border-2",
    borderClass,
    disabledClass,
    cursorClass,
    "flex items-center justify-between text-left",
    "focus:outline-none focus:ring-2 focus:ring-verde-master-medium-500",
    "hover:border-2 hover:border-verde-master-bright-500",
    inputClassName,
  ].join(" ");
};

const getYearRange = (fromYear?: number, toYear?: number): number[] => {
  const yFrom = fromYear ?? new Date().getFullYear() - 15;
  const yTo = toYear ?? new Date().getFullYear() + 1;
  const years: number[] = [];
  for (let y = yFrom; y <= yTo; y++) years.push(y);
  return years;
};

function useDatePickerPopover(
  isOpen: boolean,
  disabled: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>
) {
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    if (disabled) return;
    if (!isOpen) {
      setPopoverPos(null);
      return;
    }
    if (typeof window === "undefined") return;

    const btn = containerRef.current?.querySelector("button");
    if (!btn) return;

    const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

    const update = () => {
      const rect = btn.getBoundingClientRect();
      const gap = 8;
      const width = rect.width;
      const maxLeft = Math.max(8, window.innerWidth - width - 8);
      const left = clamp(rect.left, 8, maxLeft);
      const maxTop = Math.max(8, window.innerHeight - 8);
      const top = clamp(rect.bottom + gap, 8, maxTop);
      setPopoverPos({ top, left, width });
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [isOpen, disabled, containerRef]);

  return popoverPos;
}

interface MonthSelectProps {
  month: Date;
  setMonth: React.Dispatch<React.SetStateAction<Date>>;
  locale: Locale;
}

function MonthSelect({ month, setMonth, locale }: MonthSelectProps) {
  const selectClassName =
    "w-[120px] bg-transparent border-0 px-1 py-1 text-verde-master-dark-500 font-bold underline underline-offset-4 decoration-2 decoration-verde-master-dark-500 appearance-none focus:outline-none text-center";
  const style = {
    fontFamily: "var(--font-montserrat, var(--font-mulish))",
    fontSize: "14px",
    textAlignLast: "center" as const,
  };

  return (
    <select
      className={selectClassName}
      style={style}
      value={month.getMonth()}
      onChange={(e) => {
        const mm = Number(e.target.value);
        if (!Number.isFinite(mm)) return;
        setMonth((m) => setMonthDateFns(m, mm));
      }}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <option key={`m-${i}`} value={i}>
          {format(new Date(2020, i, 1), "LLLL", { locale })}
        </option>
      ))}
    </select>
  );
}

interface YearSelectProps {
  month: Date;
  setMonth: React.Dispatch<React.SetStateAction<Date>>;
  fromYear?: number;
  toYear?: number;
}

function YearSelect({ month, setMonth, fromYear, toYear }: YearSelectProps) {
  const selectClassName =
    "w-[120px] bg-transparent border-0 px-1 py-1 text-verde-master-dark-500 font-bold underline underline-offset-4 decoration-2 decoration-verde-master-dark-500 appearance-none focus:outline-none text-center";
  const style = {
    fontFamily: "var(--font-montserrat, var(--font-mulish))",
    fontSize: "14px",
    textAlignLast: "center" as const,
  };
  const years = useMemo(() => getYearRange(fromYear, toYear), [fromYear, toYear]);

  return (
    <select
      className={selectClassName}
      style={style}
      value={month.getFullYear()}
      onChange={(e) => {
        const yy = Number(e.target.value);
        if (!Number.isFinite(yy)) return;
        setMonth((m) => setYearDateFns(m, yy));
      }}
    >
      {years.map((y) => (
        <option key={`y-${y}`} value={y}>
          {y}
        </option>
      ))}
    </select>
  );
}

interface DatePickerPopoverProps {
  popoverPos: { top: number; left: number; width: number } | null;
  popoverRef: React.RefObject<HTMLDivElement | null>;
  popoverClassName: string;
  month: Date;
  setMonth: React.Dispatch<React.SetStateAction<Date>>;
  selected: Date | undefined;
  onSelectDate: (d: Date) => void;
  locale: Locale;
  fromYear?: number;
  toYear?: number;
  weekStartsOn: 0 | 1;
}

function DatePickerPopover({
  popoverPos,
  popoverRef,
  popoverClassName,
  month,
  setMonth,
  selected,
  onSelectDate,
  locale,
  fromYear,
  toYear,
  weekStartsOn,
}: DatePickerPopoverProps) {
  if (typeof document === "undefined" || !popoverPos) return null;

  return createPortal(
    <div
      ref={popoverRef}
      className={
        "tm-datepicker-popover fixed z-[9999] bg-blanco border-2 border-verde-master-dark-500 rounded-[12px] shadow-lg overflow-hidden " +
        `${popoverClassName}`
      }
      style={{
        top: popoverPos.top,
        left: popoverPos.left,
        width: popoverPos.width,
        maxHeight: "calc(100vh - 16px)",
      }}
    >
      <div className="tm-datepicker-header-scroll px-4 py-3">
        <div className="w-full flex items-center justify-between gap-2">
          <button
            type="button"
            className="h-10 w-10 rounded-[10px] text-verde-master-dark-500 hover:bg-tono-grises-50 flex items-center justify-center"
            onClick={() => setMonth((m) => addMonths(m, -1))}
            aria-label="Prev month"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="8" height="12" viewBox="0 0 8 12" fill="none">
              <path d="M7.41 10.59L2.83 6L7.41 1.41L6 0L0 6L6 12L7.41 10.59Z" fill="#002320" />
            </svg>
          </button>

          <div className="flex-1 flex items-center justify-center gap-3">
            <MonthSelect month={month} setMonth={setMonth} locale={locale} />
            <YearSelect month={month} setMonth={setMonth} fromYear={fromYear} toYear={toYear} />
          </div>

          <button
            type="button"
            className="pr-4 lg:pr-0 h-10 w-10 rounded-[10px] text-verde-master-dark-500 hover:bg-tono-grises-50 flex items-center justify-center"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="8" height="12" viewBox="0 0 8 12" fill="none" className="rotate-180">
              <path d="M7.41 10.59L2.83 6L7.41 1.41L6 0L0 6L6 12L7.41 10.59Z" fill="#002320" />
            </svg>
          </button>
        </div>
      </div>

      <div className="tm-datepicker-scroll px-4 py-4">
        <DayPicker
          mode="single"
          selected={selected}
          onSelect={(d: Date | undefined) => {
            if (d) onSelectDate(d);
          }}
          month={month}
          onMonthChange={setMonth}
          locale={locale}
          captionLayout="label"
          fromYear={fromYear}
          toYear={toYear}
          weekStartsOn={weekStartsOn}
          showOutsideDays
          className="w-full"
          modifiersClassNames={{
            today: "bg-verde-master-bright-500 text-verde-master-dark-500 font-bold",
          }}
          classNames={{
            months: "w-full",
            month: "w-full",
            caption: "hidden",
            caption_label: "hidden",
            month_caption: "hidden",
            nav: "hidden",
            dropdowns: "hidden",
            table: "w-full border-collapse",
            head_row: "flex w-full justify-center gap-1 mb-2",
            head_cell: "w-10 text-center font-bold text-verde-master-dark-500 text-[16px]",
            row: "flex w-full justify-center gap-1",
            cell: "w-10 flex justify-center",
            day: "w-10 p-0",
            day_button:
              "h-10 w-10 flex items-center justify-center rounded-[8px] text-verde-master-dark-500 hover:bg-tono-grises-50 leading-none text-sm lg:text-[18px]",
            weekdays: "flex w-full justify-center gap-1 mb-2 pr-4 lg:pr-0",
            weekday: "w-10 text-center font-bold text-verde-master-dark-500 text-[16px]",
            weeks: "flex flex-col gap-1 pr-4 lg:pr-0",
            week: "flex w-full justify-center gap-1",
            day_selected: "bg-verde-master-bright-500 text-verde-master-dark-500 hover:bg-verde-master-bright-500",
            day_today: "",
            day_outside: "text-gray-300",
          }}
          styles={{
            root: { fontFamily: "var(--font-mulish)" },
          }}
        />
      </div>

      <style jsx>{`
        .tm-datepicker-header-scroll {
          max-height: 120px;
          overflow: auto;
          scrollbar-width: thin;
          scrollbar-color: #002320 #f3f4f6;
        }

        @media (min-width: 1024px) {
          .tm-datepicker-header-scroll {
            max-height: none;
            overflow: visible;
          }
        }

        .tm-datepicker-header-scroll::-webkit-scrollbar {
          width: 8px;
        }
        .tm-datepicker-header-scroll::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 999px;
        }
        .tm-datepicker-header-scroll::-webkit-scrollbar-thumb {
          background: #002320;
          border-radius: 999px;
          border: 2px solid #f3f4f6;
        }

        .tm-datepicker-scroll {
          max-height: calc(100vh - 220px);
          overflow: auto;
          scrollbar-width: thin;
          scrollbar-color: #002320 #f3f4f6;
        }

        .tm-datepicker-scroll::-webkit-scrollbar {
          width: 8px;
        }
        .tm-datepicker-scroll::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 999px;
        }
        .tm-datepicker-scroll::-webkit-scrollbar-thumb {
          background: #002320;
          border-radius: 999px;
          border: 2px solid #f3f4f6;
        }
      `}</style>
    </div>,
    document.body
  );
}

export default function DatePicker({
  value,
  onChange,
  lang,
  placeholder = "Input",
  disabled = false,
  error = false,
  success = false,
  className = "",
  inputClassName = "",
  popoverClassName = "",
  fromYear,
  toYear,
}: DatePickerProps) {
  const { locale: geoLocale } = useGeoLocale();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const selected = useMemo(() => parseISODateSafe(value), [value]);
  const effectiveLang: "es" | "en" = lang || (geoLocale === "en" ? "en" : "es");
  const locale = effectiveLang === "en" ? enUS : es;

  const [month, setMonth] = useState<Date>(() => {
    const base = selected || new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  useEffect(() => {
    if (!selected) return;
    setMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
  }, [selected]);

  useEffect(() => {
    const onDown = (ev: MouseEvent) => {
      if (!containerRef.current) return;
      const target = ev.target as Node;
      const clickedInsideContainer = containerRef.current.contains(target);
      const clickedInsidePopover = popoverRef.current ? popoverRef.current.contains(target) : false;
      if (!clickedInsideContainer && !clickedInsidePopover) setIsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    if (disabled) setIsOpen(false);
  }, [disabled]);

  const popoverPos = useDatePickerPopover(isOpen, disabled, containerRef);
  const displayValue = formatDisplayDate(selected, effectiveLang, locale);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`.trim()}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((v) => (disabled ? v : !v))}
        className={getInputClassName(error, success, disabled, inputClassName)}
        style={{ fontFamily: "var(--font-mulish)" }}
        aria-label={placeholder}
        title={placeholder}
      >
        <span className={`min-w-0 flex-1 truncate text-sm lg:text-base ${displayValue ? "text-verde-master-dark-500" : "text-gray-500"}`}>
          {displayValue || placeholder}
        </span>
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-verde-master-dark-500 pointer-events-none">
          <CalendarMonthIcon fontSize="small" />
        </span>
      </button>

      {isOpen && !disabled && popoverPos && (
        <DatePickerPopover
          popoverPos={popoverPos}
          popoverRef={popoverRef}
          popoverClassName={popoverClassName}
          month={month}
          setMonth={setMonth}
          selected={selected}
          onSelectDate={(d) => {
            onChange(formatISODate(d));
            setIsOpen(false);
          }}
          locale={locale}
          fromYear={fromYear}
          toYear={toYear}
          weekStartsOn={effectiveLang === "en" ? 0 : 1}
        />
      )}
    </div>
  );
}
