export function compareAlpha(a: string, b: string): number {
  return a.localeCompare(b, "es", { sensitivity: "base" });
}

export function parseWeight(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number.parseInt(v, 10);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

export function stripMetaAndImages(html: string): string {
  return html
    .replace(/<meta\b[^>]*>/gi, "")
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi, "");
}

export function removeBackgroundFromInlineStyles(html: string): string {
  return html.replace(/\sstyle\s*=\s*"([^"]*)"/gi, (_m, styleValue: string) => {
    const cleaned = styleValue
      .split(";")
      .map((rule) => rule.trim())
      .filter(Boolean)
      .filter((rule) => {
        const key = rule.split(":")[0]?.trim().toLowerCase();
        return key !== "background" && key !== "background-color";
      })
      .join("; ");

    return cleaned ? ` style="${cleaned}"` : "";
  });
}

export function sanitizeDescriptionHtml(html?: string): string {
  if (!html) return "";
  const withoutMetaAndImages = stripMetaAndImages(html);
  return removeBackgroundFromInlineStyles(withoutMetaAndImages);
}

export function getExploreText(lang: "en" | "es"): "Explore" | "Explorar" {
  return lang === "en" ? "Explore" : "Explorar";
}

export function normalizeCmsHref(href?: string): string | undefined {
  if (!href) return undefined;
  const trimmed = String(href).trim();
  if (!trimmed) return undefined;

  // Leave special protocols / anchors intact
  if (/^(?:https?:\/\/|mailto:|tel:|#)/i.test(trimmed)) return trimmed;

  // Ensure path-based links are absolute to avoid being appended to the current route
  return `/${trimmed.replace(/^\/+/, "")}`;
}

export function getOfferBgColor500(title?: string): string | undefined {
  const key = String(title || "")
    .trim()
    .toLowerCase();
  if (key === "profesional" || key === "undergraduate programs" || key === "undergraduate program") {
    return "var(--color-verde-profesional-500)";
  }
  if (key === "posgrados" || key === "posgrado" || key === "postgraduate programs" || key === "postgraduate program") {
    return "var(--color-verde-posgrados-500)";
  }
  if (key === "preparatoria" || key === "prepatoria" || key === "high school" || key === "highschool") {
    return "var(--color-naranja-preparatoria-500)";
  }
  if (key === "skilling center" || key === "skilling-center" || key === "skillingcenter") {
    return "var(--color-azul-skilling-center-500)";
  }
  return undefined;
}
