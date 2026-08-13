import type { CampusItem } from "@/components/DynamicSlider";
import {
  asRecord,
  getField,
  getFieldData,
  getFirstValue,
  isRecord,
  type UnknownRecord,
} from "@/helpers/cmsRecords";

// Devuelve URL absoluta para recursos del backend
const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

// SSR-safe: extrae texto plano de HTML sin DOMParser
const getPlainText = (html?: string): string => {
  if (!html || typeof html !== 'string') return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

export interface ProcessedContentViewCampus {
  id: string | number;
  title?: string; // sectionTitle
  variant: "campus";
  items: CampusItem[];
  principalButtonText?: string;
  principalButtonHref?: string;
  principalButtonIcon?: string;
}

const extractPosterUrl = (mediaRec: UnknownRecord): string | undefined => {
  const thumb = isRecord(mediaRec.thumbnail) ? (mediaRec.thumbnail as UnknownRecord) : undefined;
  const thumbUri = typeof thumb?.uri === "string" ? thumb.uri : undefined;
  if (thumbUri) return toAbsoluteUrl(thumbUri);

  const fmi = isRecord(mediaRec.field_media_image) ? (mediaRec.field_media_image as UnknownRecord) : undefined;
  const fmiUri = typeof fmi?.uri === "string" ? fmi.uri : undefined;
  if (fmiUri) return toAbsoluteUrl(fmiUri);

  const fmiData0 = Array.isArray(fmi?.data) ? fmi.data[0] : undefined;
  const fmiData0Rec = isRecord(fmiData0) ? (fmiData0 as UnknownRecord) : undefined;
  const fmiData0Uri = typeof fmiData0Rec?.uri === "string" ? fmiData0Rec.uri : undefined;
  if (fmiData0Uri) return toAbsoluteUrl(fmiData0Uri);

  return undefined;
};

const buildDynamicImageMedia = (mediaRec: UnknownRecord, title: string): CampusItem["media"] | null => {
  const file = isRecord(mediaRec.file) ? (mediaRec.file as UnknownRecord) : undefined;
  const uri = typeof file?.uri === "string" ? file.uri : undefined;
  const alt = typeof file?.alt === "string" ? file.alt : undefined;
  if (!uri) return null;
  return {
    type: "image",
    src: toAbsoluteUrl(uri) || "/placeholder.jpg",
    alt: alt || title,
  };
};

const buildDynamicVideoMedia = (mediaRec: UnknownRecord): CampusItem["media"] | null => {
  const videoUrl = typeof mediaRec.video_url === "string" ? mediaRec.video_url : undefined;
  if (!videoUrl) return null;
  const posterUrl = extractPosterUrl(mediaRec);
  return { type: "video", src: videoUrl, poster: posterUrl };
};

const buildDynamicMedia = (imageData: unknown, title: string): CampusItem["media"] => {
  if (!imageData || typeof imageData !== "object") return { type: "image", src: "/placeholder.jpg" };
  const imgRec = imageData as UnknownRecord;
  const firstKey = Object.keys(imgRec)[0];
  const mediaItem = firstKey ? imgRec[firstKey] : undefined;
  const mediaRec = asRecord(mediaItem);

  if (mediaRec?.bundle === "image") {
    const result = buildDynamicImageMedia(mediaRec, title);
    if (result) return result;
  }

  if (mediaRec?.bundle === "remote_video") {
    const result = buildDynamicVideoMedia(mediaRec);
    if (result) return result;
  }

  return { type: "image", src: "/placeholder.jpg" };
};

const buildCampusLink = (rd: UnknownRecord) => {
  const link0 = getFieldData(rd, "field_campus_link")[0];
  const link0Data = isRecord(link0) && isRecord(link0.data) ? (link0.data as UnknownRecord) : undefined;
  const buttonText = link0Data ? getFirstValue(getField(link0Data, "field_texto_de_link")) : undefined;
  const buttonHref = link0Data ? getFirstValue(getField(link0Data, "field_url")) : undefined;
  const buttonIcon = link0Data ? getFirstValue(getField(link0Data, "field_icono")) : undefined;
  return { buttonText, buttonHref, buttonIcon };
};

const buildCampusCoords = (rd: UnknownRecord): { latitude: number; longitude: number } | undefined => {
  const ownCampus0 = getFieldData(rd, "field_own_campus")[0];
  const ownCampus0Rec = isRecord(ownCampus0) ? (ownCampus0 as UnknownRecord) : undefined;
  const ownLoc = ownCampus0Rec && isRecord(ownCampus0Rec.field_location) ? (ownCampus0Rec.field_location as UnknownRecord) : undefined;
  const lat = ownLoc && typeof ownLoc.field_lat === "number" ? (ownLoc.field_lat as number) : null;
  const lng = ownLoc && typeof ownLoc.field_lng === "number" ? (ownLoc.field_lng as number) : null;

  if (typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng)) {
    return { latitude: lat, longitude: lng };
  }
  return undefined;
};

const parseDynamicCampusSlide = (row: unknown, idx: number): CampusItem => {
  const rowRec = isRecord(row) ? (row as UnknownRecord) : {};
  const rd = isRecord(rowRec.data) ? (rowRec.data as UnknownRecord) : {};

  const title = getFirstValue(getField(rd, "title")) || `Campus ${idx + 1}`;
  const descHtml = getFirstValue(getField(rd, "field_campus_description")) || "";
  const metadata = getPlainText(descHtml);

  const imageField = getField(rd, "field_campus_image");
  const imageData = isRecord(imageField) ? imageField.data : undefined;
  const media = buildDynamicMedia(imageData, title);

  const { buttonText, buttonHref, buttonIcon } = buildCampusLink(rd);
  const coords = buildCampusCoords(rd);

  return {
    id: `campus-${idx}`,
    label: title,
    media,
    title,
    metadata,
    buttonText,
    buttonHref,
    buttonIcon,
    ...(coords ? { coords } : null),
  };
};

export function processContentViewCampus(entry: unknown): ProcessedContentViewCampus | null {
  if (!isRecord(entry) || entry.bundle !== "content_view") return null;

  const data = isRecord(entry.data) ? (entry.data as UnknownRecord) : {};
  const sectionTitle = getFirstValue(getField(data, "field_campus_principal_title"));

  // Botón principal
  const principalLink = getFieldData(data, "field_principal_link_campus")[0];
  const principalLinkData = isRecord(principalLink) && isRecord(principalLink.data) ? (principalLink.data as UnknownRecord) : undefined;
  const principalButtonText = principalLinkData ? getFirstValue(getField(principalLinkData, "field_texto_de_link")) : undefined;
  const principalButtonHref = principalLinkData ? getFirstValue(getField(principalLinkData, "field_url")) : undefined;
  const principalButtonIcon = principalLinkData ? getFirstValue(getField(principalLinkData, "field_icono")) : undefined;

  // Items de campus
  const view = Array.isArray(entry.view_result) ? (entry.view_result as unknown[]) : [];

  const items: CampusItem[] = view.map((row: unknown, idx: number) => parseDynamicCampusSlide(row, idx));

  return {
    id: (entry.id as string | number) ?? "",
    title: sectionTitle,
    variant: "campus",
    items,
    principalButtonText,
    principalButtonHref,
    principalButtonIcon,
  };
}
