"use client";

import { useEffect, useState } from "react";
import HeroSlider, { type HeroSlide } from "@/components/Hero";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { getContentPage, type ContentType } from "@/services/contentPage";

type UnknownRecord = Record<string, unknown>;

const isRecord = (v: unknown): v is UnknownRecord => Boolean(v) && typeof v === 'object';

const getFirstStringValue = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const data = field.data;
  if (!Array.isArray(data) || !data[0] || !isRecord(data[0])) return undefined;
  const v = (data[0] as UnknownRecord).value;
  return typeof v === 'string' ? v : undefined;
};

const getFirstArrayEntry = (field: unknown): unknown | undefined => {
  if (!isRecord(field)) return undefined;
  const data = field.data;
  return Array.isArray(data) ? data[0] : undefined;
};

const getFirstEntityName = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const data = field.data;
  if (!Array.isArray(data) || !data[0] || !isRecord(data[0])) return undefined;
  const name = (data[0] as UnknownRecord).name;
  return typeof name === 'string' ? name : undefined;
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

const getFirstFile = (field: unknown): { uri: string; alt?: string; focalPoint?: { x: number; y: number } } | null => {
  if (!isRecord(field)) return null;
  const data = field.data;
  if (!data || typeof data !== 'object') return null;
  const rec = data as Record<string, unknown>;
  const firstKey = Object.keys(rec)[0];
  if (!firstKey) return null;
  const first = rec[firstKey];
  if (!isRecord(first)) return null;
  const file = first.file;
  if (!isRecord(file)) return null;
  const uri = typeof file.uri === 'string' ? file.uri : undefined;
  if (!uri) return null;
  const alt = typeof file.alt === 'string' ? file.alt : undefined;
  const fp = isRecord(file.focal_point) ? (file.focal_point as UnknownRecord) : undefined;
  const focalPoint = fp && typeof fp.x === 'number' && typeof fp.y === 'number' ? { x: fp.x, y: fp.y } : undefined;
  return { uri, alt, focalPoint };
};

const getAllFiles = (field: unknown): Array<{ uri: string; alt?: string; focalPoint?: { x: number; y: number } }> => {
  if (!isRecord(field)) return [];
  const data = field.data;
  if (!data || typeof data !== "object") return [];
  const rec = data as Record<string, unknown>;

  const keys = Object.keys(rec).sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
    return a.localeCompare(b);
  });

  return keys
    .map((k) => {
      const entry = rec[k];
      if (!isRecord(entry)) return null;
      const file = entry.file;
      if (!isRecord(file)) return null;
      const uri = typeof file.uri === "string" ? file.uri : undefined;
      if (!uri) return null;
      const alt = typeof file.alt === "string" ? file.alt : undefined;
      const fp = isRecord(file.focal_point) ? (file.focal_point as UnknownRecord) : undefined;
      const focalPoint = fp && typeof fp.x === "number" && typeof fp.y === "number" ? { x: fp.x, y: fp.y } : undefined;
      return { uri, alt, focalPoint };
    })
    .filter(Boolean) as Array<{ uri: string; alt?: string; focalPoint?: { x: number; y: number } }>;
};

const getCarouselImages = (fieldImagesCarrusel: unknown): Array<{ uri: string; alt?: string; focalPoint?: { x: number; y: number } }> => {
  if (!isRecord(fieldImagesCarrusel)) return [];
  const arr = fieldImagesCarrusel.data;
  if (!Array.isArray(arr)) return [];

  const images: Array<{ uri: string; alt?: string; focalPoint?: { x: number; y: number } }> = [];
  arr.forEach((entry) => {
    if (!isRecord(entry)) return;
    const data = isRecord(entry.data) ? (entry.data as UnknownRecord) : undefined;
    const fieldImages = data?.field_images;
    images.push(...getAllFiles(fieldImages));
  });
  return images;
};

const getVideoUrl = (field: unknown): string | null => {
  if (!isRecord(field)) return null;
  const data = field.data;
  if (!data || typeof data !== "object") return null;
  const rec = data as Record<string, unknown>;
  const firstKey = Object.keys(rec)[0];
  if (!firstKey) return null;
  const mediaItem = rec[firstKey];
  if (!isRecord(mediaItem)) return null;
  if (mediaItem.bundle === "remote_video" && typeof mediaItem.video_url === 'string') {
    return mediaItem.video_url;
  }
  return null;
};

const extractFirstSpanStyles = (html?: string): { color?: string; backgroundColor?: string } => {
  if (!html) return {};
  const spanMatch = html.match(/<span[^>]*style=["']([^"']+)["'][^>]*>/i);
  if (!spanMatch) return {};
  const style = spanMatch[1];
  const colorMatch = style.match(/(^|;)\s*color\s*:\s*([^;]+)/i);
  const bgMatch = style.match(/(^|;)\s*background-color\s*:\s*([^;]+)/i);
  return {
    color: colorMatch ? colorMatch[2].trim() : undefined,
    backgroundColor: bgMatch ? bgMatch[2].trim() : undefined,
  };
};

const stripHtml = (s?: string): string | undefined => {
  if (!s) return undefined;
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

interface LinkCta {
  text?: string;
  href?: string;
  icon?: string;
}

const getLinkCta = (field: unknown): LinkCta | undefined => {
  const entry = getFirstArrayEntry(field);
  const rec = isRecord(entry) ? (entry as UnknownRecord) : undefined;
  const data = isRecord(rec?.data) ? (rec!.data as UnknownRecord) : undefined;
  if (!data) return undefined;
  return {
    text: getFirstStringValue(data.field_texto_de_link),
    href: getFirstStringValue(data.field_url),
    icon: getFirstStringValue(data.field_icono),
  };
};

const buildCampusSlides = (nodeData: UnknownRecord, defaultTitle: string, nodeTitle?: string): HeroSlide[] => {
  const campusTitleFromField = getFirstStringValue(nodeData.title);
  const campusTitle = nodeTitle || campusTitleFromField || defaultTitle;
  const campusDescHtml = getFirstStringValue(nodeData.field_hero_description);
  const campusSpaceName = getFirstEntityName(nodeData.field_espacio);
  const campusImages = getAllFiles(nodeData.field_campus_image);

  return campusImages
    .map((img) => {
      const imageSrc = toAbsoluteUrl(img.uri);
      if (!imageSrc) return null;
      return {
        media: {
          type: 'image',
          src: imageSrc,
          mobileSrc: imageSrc,
          alt: img.alt,
          focalPoint: img.focalPoint,
        },
        tags: ["campus"],
        title: campusTitle,
        subtitleHtml: campusDescHtml,
        subtitleBadgeText: campusSpaceName,
      };
    })
    .filter(Boolean) as HeroSlide[];
};

const buildCarruselSlides = (
  images: Array<{ uri: string; alt?: string; focalPoint?: { x: number; y: number } }>,
  titleHtml?: string,
  descHtml?: string
): HeroSlide[] => {
  return images
    .map((img) => {
      const src = toAbsoluteUrl(img.uri);
      if (!src) return null;
      return {
        media: {
          type: 'image',
          src,
          mobileSrc: src,
          alt: img.alt,
          focalPoint: img.focalPoint,
        },
        tags: ["home"],
        titleHtml,
        subtitleHtml: descHtml,
      };
    })
    .filter(Boolean) as HeroSlide[];
};

const buildVideoSlide = (
  videoUrl: string,
  displayMode: string | undefined,
  h1Text: string | undefined,
  titleHtml: string | undefined,
  descHtml: string | undefined
): HeroSlide => {
  return {
    media: {
      type: "youtube",
      url: videoUrl,
    },
    title: displayMode === 'hero_video' ? h1Text : undefined,
    titleHtml: displayMode === 'hero_video' ? undefined : titleHtml,
    subtitleHtml: displayMode === 'hero_video' ? undefined : descHtml,
  };
};

const buildImageSlide = (
  displayMode: string | undefined,
  imageSrc: string,
  imageMobileSrc: string | undefined,
  focalPoint: { x: number; y: number } | undefined,
  logo: { uri: string; alt?: string; focalPoint?: { x: number; y: number } } | null,
  logoSrc: string | undefined,
  titleHtml: string | undefined,
  descHtml: string | undefined,
  h1Text: string | undefined,
  titleMain: string,
  titleRest: string | undefined,
  titleStyles: { color?: string; backgroundColor?: string },
  descStyles: { color?: string; backgroundColor?: string },
  primary: LinkCta | undefined,
  secondary: LinkCta | undefined
): HeroSlide => {
  if (displayMode === 'detail_hero') {
    return {
      media: {
        type: "image",
        src: imageSrc,
        focalPoint,
        programStyle: {
          card: {
            logoSrc,
            logoAlt: logo?.alt,
            titleMain: titleMain || undefined,
            titleRest,
            description: stripHtml(descHtml),
            accentColor: titleStyles.color,
            panelBgColor: titleStyles.backgroundColor,
            descriptionBgColor: descStyles.backgroundColor,
            descriptionTextColor: descStyles.color,
          },
          ctaPrimary: primary?.text ? { label: primary.text, href: primary.href, iconName: primary.icon } : undefined,
          ctaSecondary: secondary?.text ? { label: secondary.text, href: secondary.href, iconName: secondary.icon } : undefined,
        },
      },
    };
  }

  if (displayMode === 'hero_tipo_de_programa') {
    return {
      media: {
        type: "image",
        src: imageSrc,
        mobileSrc: imageMobileSrc,
        focalPoint,
        overlayLogoAboveSubtitle: logoSrc ? { src: logoSrc, alt: logo?.alt } : undefined,
      },
      titleHtml,
      subtitleHtml: descHtml,
    };
  }

  return {
    media: { type: "image", src: imageSrc, mobileSrc: imageMobileSrc, focalPoint },
    titleHtml,
    subtitleHtml: descHtml,
  };
};

const buildHeroSlides = (nodeData: UnknownRecord): HeroSlide[] => {
  const heroField = nodeData.field_hero;
  const heroEntry = getFirstArrayEntry(heroField);
  const heroItemRec = isRecord(heroEntry) ? (heroEntry as UnknownRecord) : undefined;
  const hero = isRecord(heroItemRec?.data) ? (heroItemRec!.data as UnknownRecord) : undefined;

  const displayMode: string | undefined =
    (isRecord(heroItemRec) ? (heroItemRec.display_mode as string | undefined) : undefined) ??
    (isRecord(heroField) ? (heroField.display_mode as string | undefined) : undefined);

  const titleHtml = getFirstStringValue(hero?.field_title);
  const descHtml = getFirstStringValue(hero?.field_description);
  const h1Text = getFirstStringValue(hero?.field_h1);

  if (displayMode === 'hero_carrusel') {
    const imagesCarrusel = getCarouselImages(hero?.field_images_carrusel);
    if (imagesCarrusel.length > 0) {
      return buildCarruselSlides(imagesCarrusel, titleHtml, descHtml);
    }
  }

  const heroVideoUrl = displayMode === 'hero_video' ? getVideoUrl(hero?.field_video) : null;
  const videoUrl = heroVideoUrl || getVideoUrl(hero?.field_bg_image);
  if (videoUrl) {
    return [buildVideoSlide(videoUrl, displayMode, h1Text, titleHtml, descHtml)];
  }

  const bg = getFirstFile(hero?.field_bg_image);
  const imageSrc = toAbsoluteUrl(bg?.uri);
  if (!imageSrc) return [];

  const bgMobile = getFirstFile(hero?.field_bg_image_mobile);
  const logo = getFirstFile(hero?.field_section_logo);
  const imageMobileSrc = toAbsoluteUrl(bgMobile?.uri);
  const focalPoint = bg?.focalPoint;
  const logoSrc = toAbsoluteUrl(logo?.uri);
  const titleStyles = extractFirstSpanStyles(titleHtml);
  const descStyles = extractFirstSpanStyles(descHtml);
  const plainTitle = stripHtml(titleHtml) || "";
  const firstSpace = plainTitle.indexOf(" ");
  const titleMain = firstSpace > 0 ? plainTitle.slice(0, firstSpace) : plainTitle;
  const titleRest = firstSpace > 0 ? plainTitle.slice(firstSpace + 1) : undefined;

  const primary = getLinkCta(hero?.field_primary_button);
  const secondary = getLinkCta(hero?.field_secundary_button);

  return [
    buildImageSlide(
      displayMode,
      imageSrc,
      imageMobileSrc,
      focalPoint,
      logo,
      logoSrc,
      titleHtml,
      descHtml,
      h1Text,
      titleMain,
      titleRest,
      titleStyles,
      descStyles,
      primary,
      secondary
    ),
  ];
};

export default function HeroProgram({ title, lang, type = 'tecmilenio_page', prefetchedNode }: { title: string; lang?: "en" | "es"; type?: ContentType; prefetchedNode?: unknown }) {
  const { locale } = useGeoLocale();
  const finalLang = (lang || (locale === "en" ? "en" : "es")) as "en" | "es";
  const [slides, setSlides] = useState<HeroSlide[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const node = prefetchedNode ?? (await getContentPage({ title, lang: finalLang, type }))?.[0];
        if (cancelled) return;
        const nodeRec = isRecord(node) ? (node as UnknownRecord) : {};
        const nodeData = isRecord(nodeRec.data) ? (nodeRec.data as UnknownRecord) : {};

        if (type === 'campus') {
          const campusTitleFromNode = typeof nodeRec.node_title === "string" ? nodeRec.node_title : undefined;
          setSlides(buildCampusSlides(nodeData, title, campusTitleFromNode));
          return;
        }

        setSlides(buildHeroSlides(nodeData));
      } catch {
        setSlides([]);
      }
    })();
    return () => { cancelled = true; };
  }, [title, finalLang, prefetchedNode, type]);

  return <HeroSlider slides={slides} autoPlay={type !== 'campus'} />;
}
