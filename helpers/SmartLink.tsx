import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Determina si un href es externo (URL absoluta) o interno (ruta relativa / ancla).
 * Reutilizable para componentes que necesitan decidir entre <Link> y <a target="_blank">.
 */
export function isExternalHref(href?: string): boolean {
  if (!href) return false;
  const h = href.trim().toLowerCase();
  if (!h) return false;
  if (h.startsWith("/") || h.startsWith("#")) return false;
  if (h.startsWith("http://") || h.startsWith("https://") || h.startsWith("//")) return true;
  return false;
}

export function shouldOpenInNewTab(href?: string, origin?: string): boolean {
  if (!href) return false;
  if (!isExternalHref(href)) return false;
  if (!origin) return true;
  try {
    const url = new URL(href, origin);
    return url.origin !== origin;
  } catch {
    return true;
  }
}

export type SmartLinkProps = {
  href: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
  target?: string;
  rel?: string;
};

/**
 * Renderiza <a target="_blank" rel="noopener noreferrer"> para URLs externas
 * y <Link> de next/link para rutas internas.
 */
export default function SmartLink({ href, className, onClick, children, target, rel }: SmartLinkProps) {
  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        className={className}
        onClick={onClick}
        target={target || "_blank"}
        rel={rel || "noopener noreferrer"}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} onClick={onClick} target={target} rel={rel}>
      {children}
    </Link>
  );
}
