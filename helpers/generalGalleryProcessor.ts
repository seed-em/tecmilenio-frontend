import {
  asRecord,
  asString,
  getFirstValue,
  getKeyedFirstRecord,
  stripHtmlToText as getPlainText,
  toAbsoluteBackendUrl as toAbsoluteUrl,
} from "@/helpers/cmsRecords";

// Preserva saltos de línea desde <br> y </p> (útil para títulos con 2 líneas)
const getTitleWithLineBreaks = (html?: string): string => {
  if (!html || typeof html !== "string") return "";
  const withNewlines = html
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/<\s*\/p\s*>/gi, "\n");
  return withNewlines.replace(/<[^>]*>/g, " ").replace(/\s*\n\s*/g, "\n").trim();
};

export interface ProcessedGeneralGalleryImage {
  id: string;
  src: string;
  alt?: string;
  description?: string;
}

export interface ProcessedGeneralGallery {
  id: string | number;
  title: string;
  topRow: ProcessedGeneralGalleryImage[];
  bottomRow: ProcessedGeneralGalleryImage[];
}

const getImageFile = (imageField: unknown): Record<string, unknown> | undefined =>
  asRecord(getKeyedFirstRecord(imageField)?.file);

const mapGalleryImage = (
  imgEntry: unknown,
  prefix: string,
  gIdx: number,
): ProcessedGeneralGalleryImage[] => {
  const imgRecord = asRecord(imgEntry) ?? {};
  const id = imgRecord.id ?? `${prefix}-${gIdx}`;
  const d = asRecord(imgRecord.data) ?? {};

  const file = getImageFile(d.field_image);
  const src = toAbsoluteUrl(asString(file?.uri));
  if (!src) return [];

  const description = getPlainText(getFirstValue(d.field_description));

  return [
    {
      id: `${prefix}-${id}`,
      src,
      alt: asString(file?.alt) ?? "",
      description: description || undefined,
    },
  ];
};

const mapGalleryGroup = (arr: unknown[], prefix: string): ProcessedGeneralGalleryImage[] =>
  arr.flatMap((imgEntry, gIdx) => mapGalleryImage(imgEntry, prefix, gIdx));

export function processGeneralGallery(entry: unknown): ProcessedGeneralGallery | null {
  if (!entry || typeof entry !== "object") return null;
  if ((entry as Record<string, unknown>).bundle !== "galeria_general") return null;

  const entryRecord = entry as Record<string, unknown>;
  const gd = (entryRecord.data && typeof entryRecord.data === "object" ? entryRecord.data : {}) as Record<string, unknown>;
  const titleHtml = getFirstValue(gd.field_title);
  const galleryTitle = getTitleWithLineBreaks(titleHtml) || "";

  const fieldGroup1 = gd.field_images_group_1;
  const fieldGroup2 = gd.field_images_group_2;
  const group1 =
    fieldGroup1 && typeof fieldGroup1 === "object" && Array.isArray((fieldGroup1 as Record<string, unknown>).data)
      ? ((fieldGroup1 as Record<string, unknown>).data as unknown[])
      : [];
  const group2 =
    fieldGroup2 && typeof fieldGroup2 === "object" && Array.isArray((fieldGroup2 as Record<string, unknown>).data)
      ? ((fieldGroup2 as Record<string, unknown>).data as unknown[])
      : [];

  const topRow = mapGalleryGroup(group1, `gallery-${entryRecord.id}-g1`);
  const bottomRow = mapGalleryGroup(group2, `gallery-${entryRecord.id}-g2`);

  if (topRow.length === 0 && bottomRow.length === 0) return null;

  return {
    id: entryRecord.id as string | number,
    title: galleryTitle,
    topRow,
    bottomRow,
  };
}
