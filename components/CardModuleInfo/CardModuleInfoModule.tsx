"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import SafeHtml from "@/components/ui/SafeHtml";
import ShareButton from "@/components/ui/ShareButton";
import { getIcon } from "@/utils/icons";
import { getFirstValue } from "@/helpers/cmsRecords";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export interface CardModuleInfoModuleProps {
  payload: CMSPayload;
}

const getFirstEntityFileUri = (field: CMSPayload): string | undefined => {
  const data = field?.data;
  if (!data || typeof data !== "object") return undefined;
  const firstKey = Object.keys(data)[0];
  const file = firstKey ? (data as Record<string, CMSPayload>)[firstKey]?.file : undefined;
  const uri = file?.uri;
  return typeof uri === "string" ? uri : undefined;
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

const resolveFocalPoint = (
  file: CMSPayload,
): { x: number; y: number } | undefined => {
  const fp = file?.focal_point;
  const x = fp?.x;
  const y = fp?.y;
  if (typeof x !== "number" || typeof y !== "number") return undefined;
  return { x, y };
};

const resolveImagePosition = (data: CMSPayload): "left" | "right" => {
  const imagePosition = Array.isArray(data.field_image_position?.data)
    ? data.field_image_position.data[0]?.value
    : undefined;
  return imagePosition === "left" ? "left" : "right";
};

const getShareNetworks = (field: CMSPayload): Array<{ network: string; url: string }> => {
  const arr = field?.data;
  if (!Array.isArray(arr)) return [];
  return arr
    .map((child: CMSPayload) => {
      const cd = child?.data || {};
      const icon = getFirstValue(cd.field_icono);
      if (!icon) return null;
      const url = getFirstValue(cd.field_url) || "#";
      return { network: icon, url };
    })
    .filter(Boolean) as Array<{ network: string; url: string }>;
};

const getFirstInlineStyleColor = (
  html: string,
  cssProp: "background-color" | "color"
): string | undefined => {
  if (!html) return undefined;
  const re = new RegExp(`${cssProp}\\s*:\\s*([^;\"']+)`, "i");
  const match = html.match(re);
  const value = match?.[1]?.trim();
  return value || undefined;
};

export default function CardModuleInfoModule({ payload }: CardModuleInfoModuleProps) {
  const data = payload?.data || {};

  const titleHtml = getFirstValue(data.field_formatted_title) || "";
  const descriptionHtml = getFirstValue(data.field_description_card) || "";

  const imageData = data.field_image?.data;
  const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
  const file = firstKey ? imageData[firstKey]?.file : undefined;
  const imageSrc = toAbsoluteUrl(file?.uri);
  const imageAlt = file?.alt || "";
  const focalPoint = resolveFocalPoint(file);
  const mobileImageStyle = focalPoint
    ? { objectFit: "cover" as const, objectPosition: `${focalPoint.x}% ${focalPoint.y}%` }
    : undefined;

  const position = resolveImagePosition(data);

  const multiUseLinksArr = Array.isArray(data.field_link_multiuso?.data) ? data.field_link_multiuso.data : [];
  const secondaryLinksArr = Array.isArray(data.field_link_secundario?.data) ? data.field_link_secundario.data : [];

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [mounted, setMounted] = useState(false);

  const titleBgColor = useMemo(() => {
    return getFirstInlineStyleColor(titleHtml, "background-color");
  }, [titleHtml]);

  const titleAnimClass = useMemo(() => {
    if (inView) return "opacity-100 translate-x-0";
    return position === "right" ? "opacity-0 -translate-x-16" : "opacity-0 translate-x-16";
  }, [inView, position]);

  const titleSideClass = useMemo(() => {
    return position === "right" ? "left-0 lg:left-auto lg:-right-75" : "left-0 lg:-left-48";
  }, [position]);

  const imageJustifyClass = useMemo(() => {
    return position === "left" ? "lg:justify-self-start" : "lg:justify-self-end";
  }, [position]);

  const imageRadiusClass = useMemo(() => {
    return position === "left"
      ? "rounded-tl-[32px] lg:rounded-tl-[56px]"
      : "rounded-br-[32px] lg:rounded-tr-[56px] lg:rounded-br-[0px]";
  }, [position]);

  const titleRadiusClass = useMemo(() => {
    return position === "left" ? "rounded-bl-[32px] lg:rounded-bl-[56px] lg:rounded-br-[0px]" : "rounded-br-[32px] lg:rounded-br-[56px] lg:rounded-bl-[0px]";
  }, [position]);

  const gridColsClass = useMemo(() => {
    return position === "left" ? "lg:grid-cols-[690px_1fr]" : "lg:grid-cols-[1fr_690px]";
  }, [position]);

  useEffect(() => {
    if (!rootRef.current || typeof window === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setInView(true);
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const titleBlock = titleHtml && (
    <div
      className={`${titleRadiusClass} pl-4 lg:pl-8 pr-8 lg:pr-10 py-4 lg:py-6 max-w-[95%] lg:max-w-[620px] w-fit transition-all duration-700 ease-out ${titleAnimClass}`}
      style={titleBgColor ? { backgroundColor: titleBgColor } : undefined}
    >
      <SafeHtml
        as="div"
        html={titleHtml}
        className="text-[32px] lg:text-5xl font-extrabold text-blanco leading-tight"
      />
    </div>
  );

  const textCol = (
    <div className="relative flex flex-col justify-end py-8 px-4 lg:px-8 justify-self-start items-start w-full">
      <div className="hidden lg:block">
        {titleHtml && (
          <div className={`absolute ${titleSideClass} top-0 -translate-y-1/2 z-10`}>{titleBlock}</div>
        )}
      </div>

      {descriptionHtml && (
        <SafeHtml
          html={descriptionHtml}
          className="text-verde-master-dark-500 text-base min-[1040px]:text-lg"
          style={{ fontFamily: "var(--font-mulish)" }}
        />
      )}

      {mounted && (multiUseLinksArr.length > 0 || secondaryLinksArr.length > 0) && (
        <div className="mt-6 flex flex-col gap-4 items-center lg:items-start w-full lg:w-auto">
          {multiUseLinksArr.map((l: CMSPayload, idx: number) => {
            const ld = l?.data || {};
            if (l?.display_mode === "link_compartir") {
              const label = getFirstValue(ld.field_label) || "Compartir";
              const networks = getShareNetworks(ld.field_child_link);
              return (
                <ShareButton
                  key={`multiuse-${l?.id ?? idx}`}
                  label={label}
                  segment="cardPrimary"
                  size="medium"
                  networks={networks}
                  textClassName="py-3 px-5 rounded-[28px] !pr-5"
                  iconCircleClassName="w-12 h-12 border-none"
                />
              );
            }

            const iconName = getFirstValue(ld.field_icono) || "ic:baseline-arrow-forward";
            const text = getFirstValue(ld.field_texto_de_link) || "";
            const isDownload = l?.display_mode === "link_de_descarga";
            const href = isDownload
              ? toAbsoluteUrl(getFirstEntityFileUri(ld.field_download_file)) || "#"
              : getFirstValue(ld.field_url) || "#";
            if (!text) return null;
            const Icon = getIcon(iconName);
            return (
              <Button
                key={`multiuse-${l?.id ?? idx}`}
                href={href}
                variant="primary"
                segment="professional"
                size="medium"
                download={isDownload}
                iconRight={<Icon fontSize="medium" />}
                iconCircleClassName="w-12 h-12"
                className="lg:w-fit"
                fullWidth
              >
                {text}
              </Button>
            );
          })}

          {secondaryLinksArr.map((l: CMSPayload, idx: number) => {
            const ld = l?.data || {};
            if (l?.display_mode === "link_compartir") {
              const label = getFirstValue(ld.field_label) || "Compartir";
              const networks = getShareNetworks(ld.field_child_link);
              return (
                <ShareButton
                  key={`secondary-${l?.id ?? idx}`}
                  label={label}
                  segment="cardSecundary"
                  size="medium"
                  networks={networks}
                  textClassName="py-3 px-5 rounded-[28px] !pr-5"
                  iconCircleClassName="w-12 h-12 !border-verde-master-dark-500"
                />
              );
            }

            const iconName = getFirstValue(ld.field_icono) || "ic:baseline-arrow-forward";
            const text = getFirstValue(ld.field_texto_de_link) || "";
            const isDownload = l?.display_mode === "link_de_descarga";
            const href = isDownload
              ? toAbsoluteUrl(getFirstEntityFileUri(ld.field_download_file)) || "#"
              : getFirstValue(ld.field_url) || "#";
            if (!text) return null;
            const Icon = getIcon(iconName);
            return (
              <Button
                key={`secondary-${l?.id ?? idx}`}
                href={href}
                variant="outline-inverse"
                focus="secondary-a"
                segment="banner"
                size="medium"
                download={isDownload}
                className="!py-0 !pr-0 lg:gap-5 !pl-5 lg:w-fit"
                textClassName="text-verde-master-dark-500 group-hover:text-verde-master-medium-500 !ml-0 w-full text-center"
                iconCircleClassName="border-verde-master-dark-500 group-hover:border-verde-master-medium-500 text-verde-master-dark-500 group-hover:bg-verde-master-medium-500 group-hover:text-verde-master-medium-500 min-w-12"
                iconRight={<Icon fontSize="medium" />}
                fullWidth
              >
                {text}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );

  const imageCol = (
    <div className={`relative px-4 lg:px-0 pb-10 lg:pb-0 max-w-[690px] w-full ${imageJustifyClass}`}>
      {imageSrc && (
        <div className={`relative h-full w-full ${imageRadiusClass} overflow-hidden`}>
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover"
            sizes="(min-width:1024px) 50vw, 100vw"
          />
        </div>
      )}
    </div>
  );

  return (
    <section className="w-full">
      <div ref={rootRef} className="w-full max-w-content [@media(min-width:1440px)]:max-w-[1280px] mx-auto">
        <div className="lg:hidden flex flex-col lg:gap-6 overflow-hidden">
          {position === "left" ? (
            <>
              {titleBlock ? (
                <div className="flex justify-end w-full pl-4 relative z-10 -mb-8 lg:max-w-full">{titleBlock}</div>
              ) : null}
              {imageSrc && (
                <div className={`relative h-[390px] w-full ${imageRadiusClass} overflow-hidden`}>
                  <Image src={imageSrc} alt={imageAlt} fill className="object-cover" sizes="100vw" style={mobileImageStyle} />
                </div>
              )}
              {textCol}
            </>
          ) : (
            <>
              {titleBlock}
              {textCol}
              {imageSrc && (
                <div className={`relative h-[390px] w-full ${imageRadiusClass} overflow-hidden`}>
                  <Image src={imageSrc} alt={imageAlt} fill className="object-cover" sizes="100vw" style={mobileImageStyle} />
                </div>
              )}
            </>
          )}
        </div>

        <div className="hidden lg:flex lg:h-[510px] lg:px-10 items-end">
          <div className={`grid grid-cols-1 ${gridColsClass} h-[388px] w-full gap-0`}>
            {position === "left" ? (
              <>
                {imageCol}
                {textCol}
              </>
            ) : (
              <>
                {textCol}
                {imageCol}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
