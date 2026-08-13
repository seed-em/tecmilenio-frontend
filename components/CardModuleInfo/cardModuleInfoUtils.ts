// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CMSPayload = any;

import { getFirstValue } from "@/helpers/cmsRecords";
import type { Dispatch, SetStateAction } from "react";

export const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export const getEffectiveLocale = (pathname: string | null | undefined, locale: string): "es" | "en" => {
  const seg = String(pathname || "").split("/")[1]?.toLowerCase();
  if (seg === "en" || seg === "es") return seg;
  return locale === "en" ? "en" : "es";
};

export const extractShowMoreFromEntityRefRevisions = (
  field: CMSPayload
): { moreText?: string; lessText?: string; iconName?: string } | null => {
  const arr = Array.isArray(field?.data) ? field.data : [];
  const first = arr[0];
  const fd = first?.data || {};
  const moreText = getFirstValue(fd.field_texto_de_link) || getFirstValue(fd.field_label) || getFirstValue(fd.field_text);
  const lessText =
    getFirstValue(fd.field_texto_de_link_menos) || getFirstValue(fd.field_less_label) || getFirstValue(fd.field_less_text);
  const iconName = getFirstValue(fd.field_icono) || getFirstValue(fd.field_icon);
  if (!moreText && !lessText && !iconName) return null;
  return { moreText: moreText || undefined, lessText: lessText || undefined, iconName: iconName || undefined };
};

export const resolveShowMoreConfig = (
  data: CMSPayload,
  effectiveLocale: "es" | "en"
): { moreText: string; lessText: string; iconName?: string } | null => {
  const moreText =
    getFirstValue(data.field_show_more_text) ||
    getFirstValue(data.field_mostrar_mas_texto) ||
    getFirstValue(data.field_texto_mostrar_mas);

  const lessText =
    getFirstValue(data.field_show_less_text) ||
    getFirstValue(data.field_mostrar_menos_texto) ||
    getFirstValue(data.field_texto_mostrar_menos);

  const iconName =
    getFirstValue(data.field_show_more_icon) ||
    getFirstValue(data.field_mostrar_mas_icono) ||
    getFirstValue(data.field_icono_mostrar_mas);

  const fromRef =
    extractShowMoreFromEntityRefRevisions(data.field_show_more_button) ||
    extractShowMoreFromEntityRefRevisions(data.field_boton_mostrar_mas) ||
    extractShowMoreFromEntityRefRevisions(data.field_show_more_link);

  const defaultMoreText = effectiveLocale === "en" ? "Show more" : "Mostrar más";
  const defaultLessText = effectiveLocale === "en" ? "Show less" : "Mostrar menos";

  const merged = {
    moreText: (moreText || fromRef?.moreText || defaultMoreText) as string,
    lessText: (lessText || fromRef?.lessText || defaultLessText) as string,
    iconName: iconName || fromRef?.iconName,
  };

  if (effectiveLocale === "en") {
    if (merged.moreText === "Mostrar más") merged.moreText = "Show more";
    if (merged.lessText === "Mostrar menos") merged.lessText = "Show less";
  }

  const enabled = Boolean(moreText || lessText || iconName || fromRef);
  if (!enabled) return null;
  return merged;
};

export const nextFrame = (): Promise<void> => {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
};

export const delayMs = (ms: number): Promise<void> => {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(), ms);
  });
};

export const toggleExpandedWithoutDom = (
  setExpanded: Dispatch<SetStateAction<boolean>>,
  setContentExpanded: Dispatch<SetStateAction<boolean>>,
) => {
  setExpanded((v) => !v);
  setContentExpanded((v) => !v);
};

export const expandWithDom = (
  el: HTMLDivElement,
  setDescriptionMaxHeight: Dispatch<SetStateAction<number | null>>,
  setExpanded: Dispatch<SetStateAction<boolean>>,
  setContentExpanded: Dispatch<SetStateAction<boolean>>,
) => {
  const collapsedHeight = el.clientHeight;
  setDescriptionMaxHeight(collapsedHeight);
  setExpanded(true);
  setContentExpanded(true);
  const run = async () => {
    await nextFrame();
    await delayMs(20);
    setDescriptionMaxHeight(el.scrollHeight);
  };
  run();
};

export const collapseWithDom = (
  el: HTMLDivElement,
  setDescriptionMaxHeight: Dispatch<SetStateAction<number | null>>,
  setExpanded: Dispatch<SetStateAction<boolean>>,
  setContentExpanded: Dispatch<SetStateAction<boolean>>,
) => {
  const fullHeight = el.scrollHeight;
  setDescriptionMaxHeight(fullHeight);
  setExpanded(false);
  const run = async () => {
    await nextFrame();
    await delayMs(20);
    setContentExpanded(false);
    await nextFrame();
    await delayMs(20);
    setDescriptionMaxHeight(el.clientHeight);
  };
  run();
};
