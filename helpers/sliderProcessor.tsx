import { type TestimonialItem, type CampusItem } from "@/components/Slider";
import { getFirstValue, isRecord, type UnknownRecord } from "@/helpers/cmsRecords";

// Utilidad para extraer texto plano del primer item de un campo tipo string/text/text_long
const getChildDataRecord = (obj: unknown, key: string): UnknownRecord => {
  if (!isRecord(obj)) return {};
  const v = obj[key];
  return isRecord(v) ? v : {};
};

const getChildDataArray = (obj: unknown, key: string): unknown[] => {
  const field = getChildDataRecord(obj, key);
  const data = field.data;
  return Array.isArray(data) ? data : [];
};

// SSR-safe helpers to parse limited HTML content without DOMParser
const getPlainText = (html?: string): string => {
  if (!html || typeof html !== 'string') return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

const extractStrongTexts = (html?: string): string[] => {
  if (!html || typeof html !== 'string') return [];
  const matches = [...html.matchAll(/<strong[^>]*>([\s\S]*?)<\/strong>/gi)];
  return matches
    .map(m => getPlainText(m[1]))
    .filter(s => !!s);
};

const removeStrongBlocks = (html?: string): string => {
  if (!html || typeof html !== 'string') return "";
  return html.replace(/<strong[^>]*>[\s\S]*?<\/strong>/gi, " ");
};

const removeMetaTags = (html?: string): string => {
  if (!html || typeof html !== 'string') return "";
  return html.replace(/<meta[^>]*>/gi, " ");
};

const cleanupDescriptionHtml = (html: string): string => {
  if (!html) return "";

  // Remove empty paragraphs that only contain whitespace, <br>, &nbsp; or whitespace-only spans.
  const withoutEmptyParas = html.replace(
    /<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>|<span[^>]*>\s*<\/span>)*<\/p>/gi,
    " "
  );

  // Remove leading/trailing <br> chains that commonly appear due to WYSIWYG formatting.
  const withoutEdgeBreaks = withoutEmptyParas
    .replace(/^(?:\s|<br\s*\/?>)+/gi, "")
    .replace(/(?:\s|<br\s*\/?>)+$/gi, "");

  return withoutEdgeBreaks.trim();
};

const toFullUrl = (uri: string | undefined, base: string): string | undefined => {
  if (!uri) return undefined;
  return `${base}${uri.startsWith("/") ? uri : `/${uri}`}`;
};

const getFirstMediaRecord = (imageData: unknown): UnknownRecord | undefined => {
  if (!imageData || typeof imageData !== 'object') return undefined;
  const imgRec = imageData as Record<string, unknown>;
  const firstMediaKey = Object.keys(imgRec)[0];
  const mediaItem = firstMediaKey ? imgRec[firstMediaKey] : undefined;
  return isRecord(mediaItem) ? (mediaItem as UnknownRecord) : undefined;
};

const getRemoteVideoPoster = (mediaRec: UnknownRecord, fullBase: string): string | undefined => {
  const thumb = isRecord(mediaRec.thumbnail) ? (mediaRec.thumbnail as UnknownRecord) : undefined;
  const tUri = typeof thumb?.uri === 'string' ? thumb.uri : undefined;
  if (tUri) return toFullUrl(tUri, fullBase);

  const fmi = isRecord(mediaRec.field_media_image) ? (mediaRec.field_media_image as UnknownRecord) : undefined;
  const fmiUri = typeof fmi?.uri === 'string' ? fmi.uri : undefined;
  if (fmiUri) return toFullUrl(fmiUri, fullBase);

  const fmiData0 = Array.isArray(fmi?.data) ? (fmi.data as unknown[])[0] : undefined;
  const fmiData0Rec = isRecord(fmiData0) ? (fmiData0 as UnknownRecord) : undefined;
  const fmiData0Uri = typeof fmiData0Rec?.uri === 'string' ? fmiData0Rec.uri : undefined;
  return toFullUrl(fmiData0Uri, fullBase);
};

const buildMedia = (
  imageData: unknown,
  fullBase: string,
  altFallback: string
): TestimonialItem['media'] | CampusItem['media'] => {
  const mediaRec = getFirstMediaRecord(imageData);
  if (!mediaRec) return { type: "image", src: "/placeholder.jpg" };

  if (mediaRec.bundle === "remote_video" && typeof mediaRec.video_url === 'string') {
    return {
      type: "video",
      src: mediaRec.video_url as string,
      poster: getRemoteVideoPoster(mediaRec, fullBase),
    };
  }

  if (mediaRec.bundle === "image") {
    const file = isRecord(mediaRec.file) ? (mediaRec.file as UnknownRecord) : undefined;
    const uri = typeof file?.uri === 'string' ? file.uri : undefined;
    if (uri) {
      return {
        type: "image",
        src: toFullUrl(uri as string, fullBase) as string,
        alt: typeof file?.alt === 'string' ? file.alt : altFallback,
      };
    }
  }

  return { type: "image", src: "/placeholder.jpg" };
};

const parsePrincipalLink = (sliderData: UnknownRecord): Pick<ProcessedSlider, 'principalButtonText' | 'principalButtonHref' | 'principalButtonIcon'> => {
  const principalLinkData = getChildDataArray(sliderData, 'field_principal_link_slider')[0];
  const principalLinkDataRec = isRecord(principalLinkData) ? (principalLinkData as UnknownRecord) : undefined;
  const principalLinkInner = isRecord(principalLinkDataRec?.data) ? (principalLinkDataRec!.data as UnknownRecord) : undefined;
  return {
    principalButtonText: principalLinkInner ? getFirstValue(principalLinkInner.field_texto_de_link) : undefined,
    principalButtonHref: principalLinkInner ? getFirstValue(principalLinkInner.field_url) : undefined,
    principalButtonIcon: principalLinkInner ? getFirstValue(principalLinkInner.field_icono) : undefined,
  };
};

const parseTestimonialSlide = (slide: unknown, sIdx: number, fullBase: string): TestimonialItem => {
  const slideRec = isRecord(slide) ? (slide as UnknownRecord) : {};
  const sd = isRecord(slideRec.data) ? (slideRec.data as UnknownRecord) : {};
  const descriptionHtml = getFirstValue(sd.field_description_slide) || "";
  const imageData = isRecord(sd.field_image_slide) ? (sd.field_image_slide as UnknownRecord).data : undefined;

  const strongTexts = extractStrongTexts(descriptionHtml);
  const title = strongTexts[0] || "";
  const subtitle = strongTexts[1] || "";
  const extras = strongTexts.slice(2).filter(Boolean);
  const extra = extras[0] || "";

  const withoutStrong = removeStrongBlocks(descriptionHtml);
  const description = cleanupDescriptionHtml(removeMetaTags(withoutStrong));

  const media = buildMedia(imageData, fullBase, title) as TestimonialItem['media'];

  return {
    id: `slide-${sIdx}`,
    media,
    description,
    title,
    subtitle,
    ...(extra ? { extra } : null),
    ...(extras.length ? { extras } : null),
  };
};

const parseCampusLink = (sd: UnknownRecord) => {
  const linkData = getChildDataArray(sd, 'field_link_slide')[0];
  const linkRec = isRecord(linkData) ? (linkData as UnknownRecord) : undefined;
  const linkInner = isRecord(linkRec?.data) ? (linkRec!.data as UnknownRecord) : undefined;
  return {
    linkText: linkInner ? getFirstValue(linkInner.field_texto_de_link) : undefined,
    linkHref: linkInner ? getFirstValue(linkInner.field_url) : undefined,
  };
};

const parseCampusCoords = (sd: UnknownRecord) => {
  const ownCampus0 = getChildDataArray(sd, "field_own_campus")[0];
  const ownCampus0Rec = isRecord(ownCampus0) ? (ownCampus0 as UnknownRecord) : undefined;
  const ownLoc = ownCampus0Rec && isRecord(ownCampus0Rec.field_location) ? (ownCampus0Rec.field_location as UnknownRecord) : undefined;
  const lat = ownLoc && typeof ownLoc.field_lat === "number" ? ownLoc.field_lat : null;
  const lng = ownLoc && typeof ownLoc.field_lng === "number" ? ownLoc.field_lng : null;
  if (lat === null || lng === null || !Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
  return { latitude: lat, longitude: lng };
};

const parseCampusSlide = (slide: unknown, sIdx: number, fullBase: string): CampusItem => {
  const slideRec = isRecord(slide) ? (slide as UnknownRecord) : {};
  const sd = isRecord(slideRec.data) ? (slideRec.data as UnknownRecord) : {};
  const title = getFirstValue(sd.field_titulo_slide) || `Campus ${sIdx + 1}`;
  const descriptionHtml = getFirstValue(sd.field_description_slide) || "";
  const imageData = isRecord(sd.field_image_slide) ? (sd.field_image_slide as UnknownRecord).data : undefined;

  const { linkText, linkHref } = parseCampusLink(sd);
  const media = buildMedia(imageData, fullBase, title) as CampusItem['media'];
  const metadata = getPlainText(descriptionHtml);
  const coords = parseCampusCoords(sd);

  return {
    id: `campus-${sIdx}`,
    label: title,
    media,
    title,
    metadata,
    buttonText: linkText,
    buttonHref: linkHref,
    ...(coords ? { coords } : null),
  };
};

export interface ProcessedSlider {
  id: string;
  title: string;
  variant: "testimonials";
  items: TestimonialItem[];
  principalButtonText?: string;
  principalButtonHref?: string;
  principalButtonIcon?: string;
}

export interface ProcessedSliderCampus {
  id: string;
  title: string;
  variant: "campus";
  items: CampusItem[];
  principalButtonText?: string;
  principalButtonHref?: string;
  principalButtonIcon?: string;
}

export type ProcessedSliderUnion = ProcessedSlider | ProcessedSliderCampus;

const getSliderInput = (sliderEntry: unknown): { sliderData: UnknownRecord; slides: unknown[]; displayMode: string | undefined; fullBase: string } | null => {
  if (!isRecord(sliderEntry) || sliderEntry.bundle !== "slider") return null;
  const sliderData = isRecord(sliderEntry.data) ? (sliderEntry.data as UnknownRecord) : {};
  const slidesField = sliderData.field_slides_slider;
  const displayMode = isRecord(slidesField) ? (slidesField.display_mode as string | undefined) : undefined;
  const slides = isRecord(slidesField) && Array.isArray(slidesField.data) ? (slidesField.data as unknown[]) : [];
  const fullBase = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  return { sliderData, slides, displayMode, fullBase };
};

/**
 * Procesa un bundle "slider" del backend y devuelve los datos formateados
 */
export function processSlider(sliderEntry: unknown): ProcessedSliderUnion | null {
  const input = getSliderInput(sliderEntry);
  if (!input) return null;

  const { sliderData, slides, displayMode, fullBase } = input;
  const sliderTitle = getFirstValue(sliderData.field_principal_title_slider) || "Slider";
  const principal = parsePrincipalLink(sliderData);

  if (displayMode === "arrow_slide") {
    return {
      id: String(isRecord(sliderEntry) ? (sliderEntry.id ?? '') : ''),
      title: sliderTitle,
      variant: "testimonials",
      items: slides.map((slide, sIdx) => parseTestimonialSlide(slide, sIdx, fullBase)),
      ...principal,
    };
  }

  if (displayMode === "tabs_slide") {
    return {
      id: String(isRecord(sliderEntry) ? (sliderEntry.id ?? '') : ''),
      title: sliderTitle,
      variant: "campus",
      items: slides.map((slide, sIdx) => parseCampusSlide(slide, sIdx, fullBase)),
      ...principal,
    };
  }

  return null;
}
