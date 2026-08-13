"use client";

import { ButtonHTMLAttributes, forwardRef, MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { trackCtaClick, trackFileDownload } from "@/lib/analytics";

export type ButtonVariant = "primary" | "secondary" | "outline-inverse";
export type ButtonSize = "small" | "medium" | "large";
export type ButtonSegment =
  | "default"
  | "view-more"
  | "view-more-alt"
  | "professional"
  | "postgraduates"
  | "banner"
  | "hero-secondary"
  | "form"
  | "error";

export type ButtonFocus =
  | "primary-a"
  | "primary-b"
  | "secondary-a"
  | "secondary-b"
  | "primary-a-dark"
  | "primary-b-dark"
  | "secondary-a-dark"
  | "secondary-b-dark"
  | "none";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  segment?: ButtonSegment;
  focus?: ButtonFocus;
  disabled?: boolean;
  href?: string;
  download?: boolean;
  target?: string;
  rel?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  children: ReactNode;
  className?: string;
  fullWidth?: boolean;
  textClassName?: string; // extra classes for the inner text span
  iconCircleClassName?: string; // extra classes for the icon circle span
  focusClassName?: string;
}

// Mapeo de colores por segmento
const segmentColors: Record<ButtonSegment, { bg: string; text: string; hoverBg?: string; hoverText?: string }> = {
  default: {
    bg: "bg-verde-master-bright-500",
    text: "text-verde-master-dark-500",
    hoverBg: "group-hover:bg-white",
    hoverText: "group-hover:text-verde-master-medium-500",
  },
  "view-more": {
    bg: "",
    text: "text-verde-master-dark-500",
    hoverBg: "",
    hoverText: "group-hover:text-verde-master-medium-500 group-hover:border-verde-master-medium-500",
  },
  "view-more-alt": {
    bg: "",
    text: "text-verde-master-medium-600",
    hoverBg: "",
    hoverText: "group-hover:text-verde-master-dark-500 group-hover:border-verde-master-dark-500",
  },
  professional: {
    bg: "bg-verde-master-dark-500",
    text: "text-blanco",
    hoverBg: "",
    hoverText: "group-hover:text-verde-master-bright-600",
  },
  postgraduates: {
    bg: "bg-verde-master-medium-500",
    text: "text-blanco",
    hoverBg: "group-hover:bg-verde-master-medium-600",
    hoverText: "group-hover:text-verde-master-bright-600",
  },
  banner: {
    bg: "bg-white",
    text: "text-verde-master-medium-500",
    hoverBg: "group-hover:bg-verde-master-bright-500",
    hoverText: "group-hover:text-verde-master-dark-500",
  },
  "hero-secondary": {
    bg: "bg-white",
    text: "text-verde-master-dark-500",
    hoverBg: "group-hover:bg-verde-master-bright-500",
    hoverText: "group-hover:text-verde-master-dark-500",
  },
  form: {
    bg: "",
    text: "text-verde-master-bright-600",
    hoverBg: "",
    hoverText: "group-hover:text-white group-hover:border-white",
  },
  error: {
    bg: "bg-transparent",
    text: "text-verde-master-medium-500",
    hoverBg: "group-hover:text-verde-master-dark-500 group-hover:border-verde-master-dark-500",
    hoverText: "group-hover:text-verde-master-dark-500 group-hover:border-verde-master-dark-500",
  },
};

const focusStyles: Record<ButtonFocus, { container: string; textPart: string; iconCircle: string }> = {
  "primary-a": {
    container:
      "focus:outline-none focus:ring-3 focus:ring-verde-master-dark-500 focus:ring-offset-4 focus:ring-offset-white",
    textPart:
      "group-focus:text-verde-master-bright-600",
    iconCircle:
      "group-focus:text-verde-master-bright-600",
  },
  "primary-b": {
    container:
      "focus:outline-none focus:ring-1 focus:ring-verde-master-medium-500 focus:ring-offset-2 focus:ring-offset-verde-master-medium-500 p-1",
    textPart:
      "group-focus:text-verde-master-bright-600 group-focus:bg-verde-master-medium-500",
    iconCircle:
      "group-focus:text-verde-master-bright-600 group-focus:bg-verde-master-medium-500",
  },
  "secondary-a": {
    container:
      "focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-verde-master-medium-500 focus:!p-1 focus:!pl-5",
    textPart:
      "group-focus:text-verde-master-medium-500 group-focus:bg-transparent !shadow-none",
    iconCircle:
      "group-focus:text-verde-master-medium-500 group-focus:bg-transparent group-focus:border-2 group-focus:border-verde-master-medium-500",
  },
  "secondary-b": {
    container:
      "focus:outline-none focus:ring-1 focus:ring-white focus:ring-offset-2 focus:ring-offset-verde-master-dark-500 focus:p-1",
    textPart:
      "group-focus:text-verde-master-dark-500 group-focus:bg-transparent !shadow-none",
    iconCircle:
      "group-focus:text-verde-master-dark-500 group-focus:bg-transparent group-focus:border-2 group-focus:border-verde-master-dark-500",
  },
  "primary-a-dark": {
    container:
      "focus:outline-none focus:ring-1 focus:ring-white focus:ring-offset-1 focus:ring-offset-white focus:p-1",
    textPart: "group-focus:text-verde-master-medium-500 group-focus:bg-white",
    iconCircle: "group-focus:text-verde-master-medium-500 group-focus:bg-white",
  },
  "primary-b-dark": {
    container:
      "focus:outline-none focus:ring-1 focus:ring-white focus:ring-offset-1 focus:ring-offset-white focus:p-1",
    textPart: "group-focus:text-verde-master-dark-500 group-focus:bg-verde-master-bright-600",
    iconCircle: "group-focus:text-verde-master-dark-500 group-focus:bg-verde-master-bright-600",
  },
  "secondary-a-dark": {
    container:
      "focus:outline-none focus:ring-1 focus:ring-white focus:ring-offset-2 focus:ring-offset-white focus:p-1",
    textPart:
      "group-focus:text-white group-focus:bg-transparent !shadow-none",
    iconCircle:
      "group-focus:text-white group-focus:bg-transparent group-focus:border-3 group-focus:border-white",
  },
  "secondary-b-dark": {
    container:
      "focus:outline-none focus:ring-1 focus:ring-white focus:ring-offset-2 focus:ring-offset-white focus:p-1",
    textPart:
      "group-focus:text-verde-master-bright-600 group-focus:bg-transparent !shadow-none",
    iconCircle:
      "group-focus:text-verde-master-bright-600 group-focus:bg-transparent group-focus:border-3 group-focus:border-verde-master-bright-600",
  },
  none: {
    container: "focus:outline-none focus-visible:outline-none",
    textPart: "",
    iconCircle: "",
  },
};

function classNames(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function isExternalHref(href?: string): boolean {
  if (!href) return false;
  const h = href.trim().toLowerCase();
  if (!h) return false;
  if (h.startsWith("/") || h.startsWith("#")) return false;
  if (h.startsWith("http://") || h.startsWith("https://") || h.startsWith("//")) return true;
  return false;
}

interface ButtonVariantClassesProps {
  variant: ButtonVariant;
  segment: ButtonSegment;
  size: ButtonSize;
  disabled: boolean;
  focusCfg: { container: string; textPart: string; iconCircle: string };
  fullWidth: boolean;
  textClassName?: string;
  iconCircleClassName?: string;
}

interface BuildVariantClassesBase {
  colors: (typeof segmentColors)["default"];
  disabled: boolean;
  focusCfg: ButtonVariantClassesProps["focusCfg"];
  textClasses: string;
  fullWidth: boolean;
  textClassName?: string;
  iconCircleSize: string;
  iconCircleClassName?: string;
}

function buildPrimaryClasses({
  colors,
  disabled,
  focusCfg,
  textClasses,
  fullWidth,
  textClassName,
  iconCircleSize,
  iconCircleClassName,
}: BuildVariantClassesBase) {
  return {
    containerExtra: "",
    textPartClasses: classNames(
      disabled ? "bg-gray-400" : colors.bg,
      !disabled && colors.hoverBg,
      disabled ? "text-gray-600" : colors.text,
      !disabled && colors.hoverText,
      "font-bold",
      "rounded-full",
      "transition-all duration-200",
      focusCfg.textPart,
      !disabled && "shadow-sm",
      textClasses,
      fullWidth && "flex-1 text-center",
      textClassName
    ),
    iconCircleClasses: classNames(
      disabled ? "bg-gray-400" : colors.bg,
      !disabled && colors.hoverBg,
      disabled ? "text-gray-600" : colors.text,
      !disabled && colors.hoverText,
      "rounded-full",
      "flex items-center justify-center",
      "flex-shrink-0",
      "transition-all duration-200",
      focusCfg.iconCircle,
      iconCircleSize,
      iconCircleClassName
    ),
  };
}

function buildSecondaryClasses({
  colors,
  disabled,
  focusCfg,
  textClasses,
  fullWidth,
  textClassName,
  iconCircleSize,
  iconCircleClassName,
}: BuildVariantClassesBase) {
  return {
    containerExtra: "",
    textPartClasses: classNames(
      disabled ? "bg-gray-400" : colors.bg,
      !disabled && colors.hoverBg,
      disabled ? "text-gray-600" : colors.text,
      !disabled && colors.hoverText,
      "font-bold",
      "rounded-full",
      "transition-all duration-200",
      focusCfg.textPart,
      !disabled && "shadow-sm",
      textClasses,
      fullWidth && "flex-1 text-center min-w-0",
      textClassName
    ),
    iconCircleClasses: classNames(
      disabled ? "bg-gray-400" : colors.bg,
      !disabled && colors.hoverBg,
      disabled ? "text-gray-600" : colors.text,
      !disabled && colors.hoverText,
      "rounded-full",
      "flex items-center justify-center",
      "flex-shrink-0",
      "transition-all duration-200",
      focusCfg.iconCircle,
      iconCircleSize,
      iconCircleClassName
    ),
  };
}

function buildOutlineInverseClasses({
  disabled,
  focusCfg,
  textClasses,
  fullWidth,
  textClassName,
  iconCircleSize,
  iconCircleClassName,
}: BuildVariantClassesBase) {
  return {
    containerExtra: classNames(
      "gap-3 pl-5 py-0 lg:px-5 lg:py-3",
      fullWidth && "w-full"
    ),
    textPartClasses: classNames(
      disabled ? "text-tono-grises-200" : "text-blanco",
      "font-bold !px-0 !py-0 ml-3",
      textClasses,
      "rounded-full",
      focusCfg.textPart,
      textClassName
    ),
    iconCircleClasses: classNames(
      "rounded-full w-12 h-12",
      "flex items-center justify-center",
      disabled ? "border-3 border-tono-grises-200" : "border-3 border-blanco",
      disabled ? "text-tono-grises-200" : "text-blanco",
      !disabled && "group-hover:bg-white group-hover:text-verde-master-dark-900",
      "transition-all duration-200",
      focusCfg.iconCircle,
      iconCircleSize,
      iconCircleClassName
    ),
  };
}

function getButtonVariantClasses({
  variant,
  segment,
  size,
  disabled,
  focusCfg,
  fullWidth,
  textClassName,
  iconCircleClassName,
}: ButtonVariantClassesProps) {
  const textClasses = {
    small: "px-4 py-1.5 text-sm",
    medium: "px-5 py-3 text-base",
    large: "px-8 py-3 lg:text-lg text-base",
  }[size];

  const iconCircleSize = {
    small: "w-7 h-7",
    medium: "w-11 h-11",
    large: "w-12 h-12",
  }[size];

  const base: BuildVariantClassesBase = {
    colors: segmentColors[segment],
    disabled,
    focusCfg,
    textClasses,
    fullWidth,
    textClassName,
    iconCircleSize,
    iconCircleClassName,
  };

  switch (variant) {
    case "primary":
      return buildPrimaryClasses(base);
    case "secondary":
      return buildSecondaryClasses(base);
    case "outline-inverse":
      return buildOutlineInverseClasses(base);
    default:
      return { textPartClasses: "", iconCircleClasses: "", containerExtra: "" };
  }
}

interface ButtonContentProps {
  iconLeft?: ReactNode;
  children: ReactNode;
  textPartClasses: string;
  iconRight?: ReactNode;
  iconCircleClasses: string;
}

const ButtonContent = ({ iconLeft, children, textPartClasses, iconRight, iconCircleClasses }: ButtonContentProps) => (
  <>
    {iconLeft && <span className="inline-flex items-center">{iconLeft}</span>}
    <span className={textPartClasses}>{children}</span>
    {iconRight && <span className={iconCircleClasses}>{iconRight}</span>}
  </>
);

interface ButtonLinkProps {
  href: string;
  allClasses: string;
  download: boolean;
  externalLink: boolean;
  effectiveHref?: string;
  target?: string;
  rel?: string;
  onClick: (e: MouseEvent<HTMLAnchorElement>) => void;
  content: ReactNode;
}

const ButtonLink = ({ href, allClasses, download, externalLink, effectiveHref, target, rel, onClick, content }: ButtonLinkProps) => {
  if (download) {
    return (
      <a href={effectiveHref} className={allClasses} download target={target} rel={rel} onClick={onClick}>
        {content}
      </a>
    );
  }
  if (externalLink) {
    return (
      <a href={href} className={allClasses} target={target} rel={rel} onClick={onClick}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={allClasses} target={target} rel={rel} onClick={onClick}>
      {content}
    </Link>
  );
};

interface UseButtonClickArgs {
  disabled?: boolean;
  download?: boolean;
  href?: string;
  ctaLabel: string;
  variant: ButtonVariant;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
}

const useButtonClick = ({ disabled, download, href, ctaLabel, variant, onClick }: UseButtonClickArgs) => {
  return (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (disabled) return;
    if (download && href) {
      trackFileDownload({ file_url: href, link_text: ctaLabel });
    } else {
      trackCtaClick({
        label: ctaLabel,
        href,
        variant,
        location: typeof window !== "undefined" ? window.location.pathname : undefined,
      });
    }
    if (!href && typeof onClick === "function") onClick(e as MouseEvent<HTMLButtonElement>);
  };
};

const getButtonLinkProps = (href?: string, target?: string, rel?: string, download?: boolean) => {
  const externalLink = Boolean(href && isExternalHref(href));
  const effectiveHref = download && href && externalLink ? `/api/download?url=${encodeURIComponent(href)}` : href;
  const effectiveTarget = !download && externalLink ? target || "_blank" : target;
  const effectiveRel = !download && externalLink ? rel || "noopener noreferrer" : rel;
  return { externalLink, effectiveHref, effectiveTarget, effectiveRel };
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "medium",
      segment = "default",
      focus = "primary-a",
      disabled = false,
      href,
      download = false,
      target,
      rel,
      iconLeft,
      iconRight,
      children,
      className,
      fullWidth = false,
      textClassName,
      iconCircleClassName,
      focusClassName,
      ...props
    },
    ref
  ) => {
    const focusCfg = focusStyles[focus];
    const baseClasses = classNames(
      "inline-flex items-center gap-0 group cursor-pointer",
      // Center by default; when full width, distribute to push icon to the right
      fullWidth ? "justify-between" : "justify-center",
      "transition-all duration-200",
      "rounded-full",
      focusCfg.container,
      fullWidth && "w-full",
      disabled && "cursor-not-allowed opacity-50",
      focusClassName
    );

    const { textPartClasses, iconCircleClasses, containerExtra } = getButtonVariantClasses({
      variant,
      segment,
      size,
      disabled,
      focusCfg,
      fullWidth,
      textClassName,
      iconCircleClassName,
    });

    const allClasses = classNames(baseClasses, containerExtra, className);
    const ctaLabel = typeof children === "string" ? children : "";
    const { externalLink, effectiveHref, effectiveTarget, effectiveRel } = getButtonLinkProps(href, target, rel, download);
    const handleAnalyticsClick = useButtonClick({
      disabled,
      download,
      href,
      ctaLabel,
      variant,
      onClick: props.onClick as ((e: MouseEvent<HTMLButtonElement>) => void) | undefined,
    });

    const content = (
      <ButtonContent
        iconLeft={iconLeft}
        textPartClasses={textPartClasses}
        iconRight={iconRight}
        iconCircleClasses={iconCircleClasses}
      >
        {children}
      </ButtonContent>
    );

    if (href && !disabled) {
      return (
        <ButtonLink
          href={href}
          allClasses={allClasses}
          download={download}
          externalLink={externalLink}
          effectiveHref={effectiveHref}
          target={effectiveTarget}
          rel={effectiveRel}
          onClick={handleAnalyticsClick}
          content={content}
        />
      );
    }

    return (
      <button ref={ref} className={allClasses} disabled={disabled} {...props} onClick={handleAnalyticsClick}>
        {content}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
