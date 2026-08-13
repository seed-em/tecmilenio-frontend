"use client";

import { Check, ErrorOutlineOutlined } from "@mui/icons-material";
import type { ChangeEvent } from "react";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export const isValidEmail = (value: string): boolean =>
  EMAIL_REGEX.test(value.trim());

/**
 * Splits a comma-separated string into trimmed email addresses.
 * Returns an array of non-empty strings.
 */
export const parseEmails = (value: string): string[] =>
  value
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

/**
 * Returns true only if ALL parsed email addresses are valid.
 */
export const areAllEmailsValid = (value: string): boolean => {
  const emails = parseEmails(value);
  if (emails.length === 0) return false;
  return emails.every((email) => EMAIL_REGEX.test(email));
};

type EmailValidity = {
  emailValid: boolean;
  emailError: boolean;
  emailSuccess: boolean;
};

const getEmailValidity = (value: string, allowMultiple: boolean): EmailValidity => {
  const emailValid = allowMultiple ? areAllEmailsValid(value) : isValidEmail(value);
  const hasContent = value.trim().length > 0;
  return {
    emailValid,
    emailError: hasContent && !emailValid,
    emailSuccess: hasContent && emailValid,
  };
};

const getEmailBorderClass = (value: string, validity: EmailValidity): string => {
  if (validity.emailError) return "border-rojo-error-500";
  if (validity.emailSuccess) return "border-verde-master-bright-800";
  if (value.trim().length > 0) return "border-verde-master-medium-500";
  return "border-transparent";
};

const getEmailTextClass = (validity: EmailValidity): string => {
  if (validity.emailError) return "text-rojo-error-500";
  if (validity.emailSuccess) return "text-verde-master-bright-800";
  return "text-verde-master-dark-500";
};

export interface EmailInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  disabled?: boolean;
  touched?: boolean;
  showIcons?: boolean;
  /** When true, allows multiple comma-separated emails. Default false. */
  allowMultiple?: boolean;
  className?: string;
}

export default function EmailInput({
  value,
  onChange,
  onBlur,
  placeholder = "Tu correo",
  disabled = false,
  touched = false,
  showIcons = true,
  allowMultiple = false,
  className = "",
}: EmailInputProps) {
  const validity = getEmailValidity(value, allowMultiple);
  const { emailError, emailSuccess } = validity;

  const emailBorderClass = getEmailBorderClass(value, validity);
  const emailTextClass = getEmailTextClass(validity);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleBlur = () => {
    onBlur?.();
  };

  return (
    <div className={`relative w-full ${className}`}>
      <input
        type={allowMultiple ? "text" : "email"}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full bg-blanco rounded-[8px] h-12 px-4 pr-10 border-2 ${emailBorderClass} hover:border-verde-master-bright-500 focus:outline-none focus:ring-2 focus:ring-verde-master-medium-500 text-sm lg:text-base placeholder-gray-400 disabled:opacity-50 ${emailTextClass}`}
        style={{ fontFamily: "var(--font-mulish)" }}
        autoComplete="email"
      />
      {showIcons && touched && emailSuccess && !allowMultiple ? (
        <Check
          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-verde-master-bright-800"
          fontSize="small"
        />
      ) : null}
      {showIcons && touched && emailError ? (
        <ErrorOutlineOutlined
          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-rojo-error-500"
          fontSize="small"
        />
      ) : null}
    </div>
  );
}
