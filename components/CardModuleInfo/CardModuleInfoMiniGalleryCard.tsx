"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Button from "@/components/ui/Button";
import SafeHtml from "@/components/ui/SafeHtml";
import { getIcon } from "@/utils/icons";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { getFirstValue } from "@/helpers/cmsRecords";
import {
  CMSPayload,
  getEffectiveLocale,
  resolveShowMoreConfig,
  toAbsoluteUrl,
  toggleExpandedWithoutDom,
  expandWithDom,
  collapseWithDom,
} from "./cardModuleInfoUtils";

export interface CardModuleInfoMiniGalleryCardProps {
  payload: CMSPayload;
}

type MiniGalleryImage = {
  src: string;
  alt: string;
  focalPoint?: { x?: number; y?: number };
};



const buildMiniGalleryImages = (raw: unknown, titleText: string): MiniGalleryImage[] => {
  if (!raw || typeof raw !== "object") return [];

  const entries = Object.values(raw) as CMSPayload[];
  const sorted = entries
    .slice()
    .sort((a, b) => (Number(a?.entity_reference_id || 0) || 0) - (Number(b?.entity_reference_id || 0) || 0));

  return sorted
    .map((item) => {
      const file = item?.file;
      const src = toAbsoluteUrl(file?.uri);
      if (!src) return null;
      const alt = file?.alt || file?.title || titleText || "";
      return { src, alt, focalPoint: file?.focal_point } as MiniGalleryImage;
    })
    .filter(Boolean) as MiniGalleryImage[];
};

type UseMiniGalleryCardReturn = {
  descriptionRef: React.RefObject<HTMLDivElement | null>;
  expanded: boolean;
  contentExpanded: boolean;
  descriptionMaxHeight: number | null;
  hasOverflow: boolean;
  clampLines: number;
  onToggleExpanded: () => void;
};

function useMiniGalleryCard(descriptionHtml: string): UseMiniGalleryCardReturn {
  const [isMobile, setIsMobile] = useState(false);
  const descriptionRef = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [contentExpanded, setContentExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [descriptionMaxHeight, setDescriptionMaxHeight] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const clampLines = isMobile ? 10 : 20;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = descriptionRef.current;
    if (!el) return;

    if (!contentExpanded && descriptionMaxHeight === null) {
      const t0 = window.setTimeout(() => setDescriptionMaxHeight(el.clientHeight), 0);
      return () => window.clearTimeout(t0);
    }

    const syncHeight = () => {
      if (!descriptionHtml) return;
      if (!descriptionMaxHeight) return;
      if (!contentExpanded) return;
      setDescriptionMaxHeight(el.scrollHeight);
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncHeight) : null;
    ro?.observe(el);
    window.addEventListener("resize", syncHeight);
    const t = window.setTimeout(syncHeight, 50);

    return () => {
      window.clearTimeout(t);
      ro?.disconnect();
      window.removeEventListener("resize", syncHeight);
    };
  }, [contentExpanded, descriptionHtml, descriptionMaxHeight]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = descriptionRef.current;
    if (!el) return;

    if (!descriptionHtml) {
      setHasOverflow(false);
      return;
    }

    if (contentExpanded) {
      setHasOverflow(false);
      return;
    }

    const measure = () => {
      const overflow = el.scrollHeight > el.clientHeight + 2;
      setHasOverflow(overflow);
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);

    window.addEventListener("resize", measure);
    const t1 = window.setTimeout(measure, 50);
    const t2 = window.setTimeout(measure, 200);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [descriptionHtml, contentExpanded, clampLines]);

  const onToggleExpanded = () => {
    if (typeof window === "undefined") {
      toggleExpandedWithoutDom(setExpanded, setContentExpanded);
      return;
    }

    const el = descriptionRef.current;
    if (!el) {
      toggleExpandedWithoutDom(setExpanded, setContentExpanded);
      return;
    }

    if (!expanded) {
      expandWithDom(el, setDescriptionMaxHeight, setExpanded, setContentExpanded);
      return;
    }

    collapseWithDom(el, setDescriptionMaxHeight, setExpanded, setContentExpanded);
  };

  return {
    descriptionRef,
    expanded,
    contentExpanded,
    descriptionMaxHeight,
    hasOverflow,
    clampLines,
    onToggleExpanded,
  };
}

type MiniGalleryShowMoreConfig = NonNullable<ReturnType<typeof resolveShowMoreConfig>>;

interface MiniGalleryDescriptionProps {
  descriptionHtml: string;
  descriptionRef: React.RefObject<HTMLDivElement | null>;
  descriptionMaxHeight: number | null;
  contentExpanded: boolean;
  clampLines: number;
  expanded: boolean;
  hasOverflow: boolean;
  showMoreConfig: MiniGalleryShowMoreConfig | null;
  onToggleExpanded: () => void;
}

function MiniGalleryDescription({
  descriptionHtml,
  descriptionRef,
  descriptionMaxHeight,
  contentExpanded,
  clampLines,
  expanded,
  hasOverflow,
  showMoreConfig,
  onToggleExpanded,
}: MiniGalleryDescriptionProps) {
  if (!descriptionHtml) return null;
  const Icon = showMoreConfig?.iconName ? getIcon(showMoreConfig.iconName) : null;

  return (
    <div className="text-verde-master-dark-500 text-base lg:text-lg [&_p]:m-0">
      <div
        className="overflow-hidden transition-[max-height] duration-700 ease-in-out"
        style={{ fontFamily: "var(--font-mulish)", ...(descriptionMaxHeight ? { maxHeight: `${descriptionMaxHeight}px` } : undefined) }}
      >
        <SafeHtml
          ref={descriptionRef}
          html={descriptionHtml}
          style={
            contentExpanded
              ? undefined
              : {
                  display: "-webkit-box",
                  WebkitLineClamp: clampLines,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }
          }
        />
      </div>

      {showMoreConfig && (hasOverflow || expanded) ? (
        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
            segment="view-more"
            size="medium"
            onClick={onToggleExpanded}
            className="w-fit !justify-center"
            textClassName="!bg-transparent !shadow-none !rounded-none"
            focus="secondary-a"
            iconCircleClassName="!bg-transparent !border-3 !border-verde-master-dark-500 w-12 h-12"
            iconRight={
              Icon ? (
                <span className={"inline-flex transition-transform duration-200 " + (expanded ? "rotate-180" : "rotate-0")}>
                  <Icon fontSize="medium" />
                </span>
              ) : null
            }
          >
            {expanded ? showMoreConfig.lessText : showMoreConfig.moreText}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

interface MiniGalleryGridProps {
  bigImage?: MiniGalleryImage;
  smallTop?: MiniGalleryImage;
  smallBottom?: MiniGalleryImage;
}

const MiniGalleryDesktopGrid = ({ bigImage, smallTop, smallBottom }: MiniGalleryGridProps) => (
  <div className="hidden lg:grid grid-cols-[282px_282px] grid-rows-[282px_282px] gap-6">
    {bigImage ? (
      <div className="relative col-span-1 row-span-2 w-[282px] h-[588px] overflow-hidden rounded-tl-[56px] rounded-br-[56px]">
        <Image src={bigImage.src} alt={bigImage.alt} fill className="object-cover" sizes="(min-width:1024px) 520px, 100vw" />
      </div>
    ) : null}
    {smallTop ? (
      <div className="relative col-span-1 row-span-1 w-[282px] h-[282px] overflow-hidden rounded-tr-[56px]">
        <Image src={smallTop.src} alt={smallTop.alt} fill className="object-cover" sizes="(min-width:1024px) 250px, 50vw" />
      </div>
    ) : null}
    {smallBottom ? (
      <div className="relative col-span-1 row-span-1 w-[282px] h-[282px] overflow-hidden rounded-bl-[56px]">
        <Image src={smallBottom.src} alt={smallBottom.alt} fill className="object-cover" sizes="(min-width:1024px) 250px, 50vw" />
      </div>
    ) : null}
  </div>
);

const MiniGalleryMobileGrid = ({ bigImage, smallTop, smallBottom }: MiniGalleryGridProps) => (
  <div className="lg:hidden">
    {bigImage ? (
      <div className="lg:mt-8 relative w-full h-[358px] overflow-hidden rounded-tl-[32px] rounded-br-[32px]">
        <Image src={bigImage.src} alt={bigImage.alt} fill className="object-cover" sizes="100vw" />
      </div>
    ) : null}
    <div className="mt-6 grid grid-cols-2 gap-[18px]">
      {smallTop ? (
        <div className="relative w-full h-[170px] overflow-hidden rounded-tr-[32px]">
          <Image src={smallTop.src} alt={smallTop.alt} fill className="object-cover" sizes="50vw" />
        </div>
      ) : null}
      {smallBottom ? (
        <div className="relative w-full h-[170px] overflow-hidden rounded-bl-[32px]">
          <Image src={smallBottom.src} alt={smallBottom.alt} fill className="object-cover" sizes="50vw" />
        </div>
      ) : null}
    </div>
  </div>
);

export default function CardModuleInfoMiniGalleryCard({ payload }: CardModuleInfoMiniGalleryCardProps) {
  const data = useMemo(() => payload?.data || {}, [payload]);
  const { locale } = useGeoLocale();
  const pathname = usePathname();

  const effectiveLocale = useMemo(() => getEffectiveLocale(pathname, locale), [pathname, locale]);
  const titleText = getFirstValue(data.field_title_card) || "";
  const descriptionHtml = getFirstValue(data.field_description_card) || "";

  const images = useMemo(
    () => buildMiniGalleryImages(data.field_mini_gallery_images?.data, titleText),
    [data.field_mini_gallery_images, titleText]
  );

  const bigImage = images[0];
  const smallTop = images[1];
  const smallBottom = images[2];

  const showMoreConfig = useMemo(
    () => resolveShowMoreConfig(data, effectiveLocale),
    [data, effectiveLocale]
  );

  const {
    descriptionRef,
    expanded,
    contentExpanded,
    descriptionMaxHeight,
    hasOverflow,
    clampLines,
    onToggleExpanded,
  } = useMiniGalleryCard(descriptionHtml);

  if (!titleText && !descriptionHtml && !bigImage && !smallTop && !smallBottom) return null;

  return (
    <section className="w-full px-4 lg:px-10">
      <div className="w-full max-w-content mx-auto">
        {titleText ? (
          <h2 className="px-0 lg:px-8 py-4 lg:py-6 font-extrabold text-verde-master-dark-500">
            {titleText}
          </h2>
        ) : null}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_588px] gap-6 lg:gap-8 items-start">
          <div className="px-0 lg:px-8 pt-4 pb-0 lg:py-6">
            <MiniGalleryDescription
              descriptionHtml={descriptionHtml}
              descriptionRef={descriptionRef}
              descriptionMaxHeight={descriptionMaxHeight}
              contentExpanded={contentExpanded}
              clampLines={clampLines}
              expanded={expanded}
              hasOverflow={hasOverflow}
              showMoreConfig={showMoreConfig}
              onToggleExpanded={onToggleExpanded}
            />
          </div>

          <div>
            <MiniGalleryDesktopGrid bigImage={bigImage} smallTop={smallTop} smallBottom={smallBottom} />
            <MiniGalleryMobileGrid bigImage={bigImage} smallTop={smallTop} smallBottom={smallBottom} />
          </div>
        </div>
      </div>
    </section>
  );
}
