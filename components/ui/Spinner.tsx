import React from 'react';

export interface SpinnerProps {
  size?: number;
  className?: string;
  colorClassName?: string;
  label?: string;
}

export function Spinner({ size = 20, className = '', colorClassName = 'text-verde-master-bright-500', label }: SpinnerProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`} role="status" aria-live="polite" aria-busy="true">
      <svg
        className={`animate-spin ${colorClassName}`}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-100" d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export default Spinner;
