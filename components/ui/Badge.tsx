"use client";

export interface BadgeProps {
  label: string;
  variant?: "primary" | "secondary" | "outline";
  size?: "small" | "medium" | "large";
  className?: string;
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function Badge({ 
  label, 
  variant = "primary", 
  size = "medium",
  className 
}: BadgeProps) {
  const baseStyles = "inline-flex items-center justify-center font-bold rounded-full whitespace-nowrap transition-colors";
  
  const sizeStyles = {
    small: "px-3 py-1 text-xs",
    medium: "px-4 py-2 text-sm",
    large: "px-6 py-3 text-base",
  };

  const variantStyles = {
    primary: "bg-verde-master-dark-900 text-blanco",
    secondary: "bg-verde-master-bright-500 text-verde-master-dark-900",
    outline: "bg-transparent border-2 border-verde-master-dark-900 text-verde-master-dark-900",
  };

  return (
    <span
      className={classNames(
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
    >
      {label}
    </span>
  );
}
