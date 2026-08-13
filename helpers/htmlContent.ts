/**
 * Utilidades para post-procesar HTML proveniente del CMS antes de
 * inyectarlo con `dangerouslySetInnerHTML`.
 */

import { shouldOpenInNewTab } from "@/helpers/SmartLink";

/**
 * Envuelve cada `<table>...</table>` con un `<div class="tecmi-table-wrap">`
 * para permitir scroll horizontal cuando el contenido excede el contenedor.
 *
 * También agrega la clase `tecmi-table` a la tabla para aplicarle estilos de marca.
 */
export function wrapTablesWithScroll(html: string): string {
  if (!html || typeof html !== "string") return html;
  if (!html.toLowerCase().includes("<table")) return html;

  // Añade la clase tecmi-table a cualquier <table ...>
  const withClass = html.replace(/<table\b([^>]*)>/gi, (_match, attrs: string) => {
    const classMatch = attrs.match(/\bclass\s*=\s*("([^"]*)"|'([^']*)')/i);
    if (classMatch) {
      const existing = classMatch[2] ?? classMatch[3] ?? "";
      const merged = `${existing} tecmi-table`.trim();
      return `<table${attrs.replace(classMatch[0], `class="${merged}"`)}>`;
    }
    return `<table${attrs} class="tecmi-table">`;
  });

  // Envuelve el bloque entero <table>...</table> en un div con overflow-x
  return withClass.replace(
    /<table\b[\s\S]*?<\/table>/gi,
    (match) => `<div class="tecmi-table-wrap">${match}</div>`
  );
}

export function addTargetBlankToExternalLinks(html: string, origin?: string): string {
  if (!html || typeof html !== "string") return html;
  if (!html.toLowerCase().includes("<a")) return html;

  try {
    return String(html).replace(/<a\b([^>]*?)>/gi, (match, attrs: string) => {
      const hrefMatch = attrs.match(/\bhref\s*=\s*(\"([^\"]*)\"|'([^']*)'|([^\s>]+))/i);
      const href = (hrefMatch?.[2] ?? hrefMatch?.[3] ?? hrefMatch?.[4] ?? "").trim();
      if (!href) return match;
      if (!shouldOpenInNewTab(href, origin)) return match;

      let nextAttrs = attrs;

      if (!/\btarget\s*=/i.test(nextAttrs)) {
        nextAttrs = `${nextAttrs} target="_blank"`;
      }

      const relMatch = nextAttrs.match(/\brel\s*=\s*(\"([^\"]*)\"|'([^']*)')/i);
      if (!relMatch) {
        nextAttrs = `${nextAttrs} rel="noopener noreferrer"`;
      } else {
        const existing = (relMatch[2] ?? relMatch[3] ?? "").trim();
        const parts = new Set(existing.split(/\s+/g).filter(Boolean));
        const lower = existing.toLowerCase();
        if (!lower.includes("noopener")) parts.add("noopener");
        if (!lower.includes("noreferrer")) parts.add("noreferrer");
        const merged = Array.from(parts).join(" ");
        nextAttrs = nextAttrs.replace(relMatch[0], `rel="${merged}"`);
      }

      return `<a${nextAttrs}>`;
    });
  } catch {
    return html;
  }
}
