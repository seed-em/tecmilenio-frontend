"use client";

import { useState, useRef, useEffect } from "react";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CheckIcon from "@mui/icons-material/Check";
import Spinner from "./Spinner";

export interface MultiSelectOption {
  value: string;
  label: string;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  success?: boolean;
  error?: boolean;
  loading?: boolean;
  className?: string;
  buttonClassName?: string;
  checkboxIconAfterSelecting?: boolean;
}

function getDisplayText(
  options: MultiSelectOption[],
  value: string[],
  placeholder: string,
  disabled: boolean
): string {
  if (value.length === 0) return placeholder;
  if (disabled && options.length === 0) return placeholder;
  const labels = value
    .map((v) => options.find((opt) => opt.value === v)?.label)
    .filter(Boolean) as string[];
  return labels.length > 0 ? labels.join(", ") : placeholder;
}

function getBorderClass(
  disabled: boolean,
  error: boolean,
  isSuccess: boolean,
  hasValue: boolean
): string {
  if (disabled) return "border-almost-black-200";
  if (error) return "border-rojo-error-500";
  if (isSuccess) return "border-verde-master-bright-800";
  if (hasValue) return "border-verde-master-bright-800";
  return "border-verde-master-medium-900";
}

function getTextColorClass(disabled: boolean, error: boolean, hasValue: boolean): string {
  if (disabled) return "text-almost-black-200";
  if (error) return "text-rojo-error-500";
  if (hasValue) return "text-verde-master-bright-800";
  return "text-gray-500";
}

function MultiSelectIcon({
  loading,
  isSuccess,
  checkboxIconAfterSelecting,
  hasValue,
  isOpen,
}: {
  loading: boolean;
  isSuccess: boolean;
  checkboxIconAfterSelecting: boolean;
  hasValue: boolean;
  isOpen: boolean;
}) {
  if (loading) {
    return <Spinner size={16} className="absolute right-3 top-1/2 -translate-y-1/2" />;
  }
  if (isSuccess && checkboxIconAfterSelecting) {
    return (
      <CheckIcon
        className="absolute right-3 top-1/2 -translate-y-1/2 text-verde-master-bright-800"
        fontSize="small"
      />
    );
  }
  return (
    <ArrowDownwardIcon
      className={`absolute right-3 top-1/2 -translate-y-1/2 transition-transform duration-200 ${hasValue ? "text-verde-master-bright-800" : "text-verde-master-dark-500"} ${isOpen ? "rotate-180" : "rotate-0"}`}
    />
  );
}

function MultiSelectOption({
  option,
  isSelected,
  onToggle,
}: {
  option: MultiSelectOption;
  isSelected: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer">
      <span className="flex-1 text-sm text-verde-master-dark-500">
        {option.label}
      </span>
      <div className="relative w-5 h-5 flex items-center justify-center shrink-0">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggle}
          className="appearance-none w-5 h-5 border-2 border-verde-master-dark-500 rounded cursor-pointer checked:bg-azul-institucional-500 checked:border-azul-institucional-500 transition-colors"
        />
        {isSelected && (
          <svg
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            style={{ fill: '#ffffff' }}
          >
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#002320"/>
          </svg>
        )}
      </div>
    </label>
  );
}

export default function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Seleccionar",
  disabled = false,
  success = false,
  error = false,
  loading = false,
  className = "",
  buttonClassName = "",
  checkboxIconAfterSelecting = false
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cerrar dropdown cuando se deshabilita el componente
  useEffect(() => {
    if (disabled) {
      setIsOpen(false);
    }
  }, [disabled]);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const handleOptionToggle = (optionValue: string) => {
    const newValue = value.includes(optionValue)
      ? value.filter((v) => v !== optionValue)
      : [...value, optionValue];
    onChange(newValue);
  };

  const displayText = getDisplayText(options, value, placeholder, disabled);
  const hasValue = value.length > 0;
  const isSuccess = success && hasValue && !error;
  const borderClass = getBorderClass(disabled, error, isSuccess, hasValue);
  const textColorClass = getTextColorClass(disabled, error, hasValue);

  return (
    <div ref={containerRef} className={`relative lg:max-w-[300px] w-full ${className}`}>
      {/* Botón principal */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`
          w-full h-full bg-blanco text-verde-master-dark-500 px-4 py-3 pr-10 rounded
          flex items-center justify-between
          focus:outline-none focus:ring-2 focus:ring-verde-master-medium-500 border-2 border-transparent hover:border-2 hover:border-verde-master-bright-500
          ${borderClass}
          ${disabled ? "text-almost-black-200 cursor-not-allowed opacity-50" : "cursor-pointer"}
          text-sm
          ${buttonClassName}
        `}
      >
        <span
          className={`min-w-0 flex-1 text-left truncate text-sm lg:text-base ${textColorClass}`}
          style={{ fontFamily: 'var(--font-mulish)' }}
        >
          {displayText}
        </span>
        <MultiSelectIcon
          loading={loading}
          isSuccess={isSuccess}
          checkboxIconAfterSelecting={checkboxIconAfterSelecting}
          hasValue={hasValue}
          isOpen={isOpen}
        />
      </button>

      {/* Dropdown con opciones */}
      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 bg-blanco border border-gray-300 rounded shadow-lg max-h-60 overflow-y-auto">
          {options.map((option) => (
            <MultiSelectOption
              key={option.value}
              option={option}
              isSelected={value.includes(option.value)}
              onToggle={() => handleOptionToggle(option.value)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
