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
  collapseWithDom,
  expandWithDom,
  getEffectiveLocale,
  resolveShowMoreConfig,
  toAbsoluteUrl,
  toggleExpandedWithoutDom,
} from "./cardModuleInfoUtils";

export interface CardModuleInfoBiographyCardProps {
  payload: CMSPayload;
}

const getDescriptionClampStyle = (contentExpanded: boolean, clampLines: number): React.CSSProperties => {
  if (contentExpanded) {
    return {
      fontFamily: "var(--font-mulish)",
    };
  }
  return {
    fontFamily: "var(--font-mulish)",
    display: "-webkit-box",
    WebkitLineClamp: clampLines,
    WebkitBoxOrient: "vertical" as const,
    overflow: "hidden",
  };
};


interface UseBiographyCardArgs {
  titleText: string;
  titlePosition: "left" | "right";
  descriptionHtml: string;
}

interface UseBiographyCardReturn {
  rootRef: React.RefObject<HTMLDivElement | null>;
  inView: boolean;
  isMobile: boolean;
  expanded: boolean;
  contentExpanded: boolean;
  descriptionMaxHeight: number | null;
  hasOverflow: boolean;
  rightTitleLines: 1 | 2;
  rightTitleMeasureRef: React.RefObject<HTMLHeadingElement | null>;
  descriptionRefDesktop: React.RefObject<HTMLDivElement | null>;
  descriptionRefMobile: React.RefObject<HTMLDivElement | null>;
  clampLines: number;
  onToggleExpanded: () => void;
}

function useBiographyCard({ titleText, titlePosition, descriptionHtml }: UseBiographyCardArgs): UseBiographyCardReturn {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [contentExpanded, setContentExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [descriptionMaxHeight, setDescriptionMaxHeight] = useState<number | null>(null);
  const rightTitleMeasureRef = useRef<HTMLHeadingElement | null>(null);
  const [rightTitleLines, setRightTitleLines] = useState<1 | 2>(2);
  const descriptionRefDesktop = useRef<HTMLDivElement | null>(null);
  const descriptionRefMobile = useRef<HTMLDivElement | null>(null);

  const clampLines = isMobile ? 10 : 20;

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
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isMobile) return;
    if (titlePosition !== "right") return;

    const compute = () => {
      const el = rightTitleMeasureRef.current;
      if (!el) return;
      const styles = window.getComputedStyle(el);
      let lh = parseFloat(styles.lineHeight || "0");
      if (!lh || Number.isNaN(lh)) {
        const fs = parseFloat(styles.fontSize || "0");
        lh = fs ? fs * 1.2 : 0;
      }
      if (!lh) return;
      const height = el.getBoundingClientRect().height;
      const lines = Math.round(height / lh);
      setRightTitleLines(lines <= 1 ? 1 : 2);
    };

    const raf = window.requestAnimationFrame(compute);
    window.addEventListener("resize", compute);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", compute);
    };
  }, [isMobile, titlePosition, titleText]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = isMobile ? descriptionRefMobile.current : descriptionRefDesktop.current;
    if (!el) return;

    if (!contentExpanded && descriptionMaxHeight === null) {
      const t0 = window.setTimeout(() => {
        setDescriptionMaxHeight(el.clientHeight);
      }, 0);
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
  }, [contentExpanded, descriptionHtml, descriptionMaxHeight, isMobile]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = isMobile ? descriptionRefMobile.current : descriptionRefDesktop.current;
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

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => measure()) : null;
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
  }, [descriptionHtml, contentExpanded, clampLines, isMobile]);

  const onToggleExpanded = () => {
    if (typeof window === "undefined") {
      toggleExpandedWithoutDom(setExpanded, setContentExpanded);
      return;
    }

    const el = isMobile ? descriptionRefMobile.current : descriptionRefDesktop.current;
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
    rootRef,
    inView,
    isMobile,
    expanded,
    contentExpanded,
    descriptionMaxHeight,
    hasOverflow,
    rightTitleLines,
    rightTitleMeasureRef,
    descriptionRefDesktop,
    descriptionRefMobile,
    clampLines,
    onToggleExpanded,
  };
}

interface BiographyCardViewProps {
  titleText: string;
  titlePosition: "left" | "right";
  titleRadiusClass: string;
  titleAnimClass: string;
  imageSrc: string | undefined;
  imageAlt: string;
  imageRadiusClass: string;
  descriptionHtml: string;
  descriptionMaxHeight: number | null;
  contentExpanded: boolean;
  clampLines: number;
  hasOverflow: boolean;
  expanded: boolean;
  showMoreConfig: { moreText: string; lessText: string; iconName?: string } | null;
  rightTitleLines: 1 | 2;
  rightTitleMeasureRef: React.RefObject<HTMLHeadingElement | null>;
  descriptionRefDesktop: React.RefObject<HTMLDivElement | null>;
  descriptionRefMobile: React.RefObject<HTMLDivElement | null>;
  rootRef: React.RefObject<HTMLDivElement | null>;
  onToggleExpanded: () => void;
}

interface BiographyCardTitleProps {
  titleText: string;
  titlePosition: "left" | "right";
  titleRadiusClass: string;
  titleAnimClass: string;
  rightTitleMeasureRef?: React.RefObject<HTMLHeadingElement | null>;
  className?: string;
}

const BiographyCardTitle = ({ titleText, titlePosition, titleRadiusClass, titleAnimClass, rightTitleMeasureRef, className }: BiographyCardTitleProps) => {
  if (!titleText) return null;
  return (
    <div
      className={`${titleRadiusClass} bg-verde-master-dark-500 text-blanco font-extrabold text-[32px] lg:text-5xl leading-tight px-6 lg:pr-10 lg:pl-8 py-4 lg:py-6 max-w-[95%] transition-all duration-700 ease-out ${titleAnimClass} ${className || ""}`}
      style={{ fontFamily: "var(--font-mulish)" }}
    >
      {rightTitleMeasureRef ? (
        <h5 ref={rightTitleMeasureRef} className="line-clamp-3">
          {titleText}
        </h5>
      ) : titlePosition === "right" ? (
        <h4 className="line-clamp-3 lg:line-clamp-2">{titleText}</h4>
      ) : (
        <h3 className="line-clamp-3 lg:line-clamp-2">{titleText}</h3>
      )}
    </div>
  );
};

interface BiographyCardImageProps {
  imageSrc: string;
  imageAlt: string;
  imageRadiusClass: string;
  className?: string;
  sizes: string;
}

const BiographyCardImage = ({ imageSrc, imageAlt, imageRadiusClass, className, sizes }: BiographyCardImageProps) => (
  <div className={`relative w-full overflow-hidden ${imageRadiusClass} ${className || ""}`}>
    <Image src={imageSrc} alt={imageAlt} fill className="object-cover" sizes={sizes} />
  </div>
);

interface BiographyCardDescriptionProps {
  descriptionHtml: string;
  descriptionMaxHeight: number | null;
  descriptionRef: React.RefObject<HTMLDivElement | null>;
  contentExpanded: boolean;
  clampLines: number;
  className?: string;
}

const BiographyCardDescription = ({
  descriptionHtml,
  descriptionMaxHeight,
  descriptionRef,
  contentExpanded,
  clampLines,
  className,
}: BiographyCardDescriptionProps) => {
  if (!descriptionHtml) return null;
  return (
    <div
      className={`overflow-hidden transition-[max-height] duration-700 ease-in-out ${className || ""}`}
      style={descriptionMaxHeight ? { maxHeight: `${descriptionMaxHeight}px` } : undefined}
    >
      <SafeHtml
        ref={descriptionRef}
        html={descriptionHtml}
        className="text-verde-master-dark-500 text-base [&_p]:m-0"
        style={getDescriptionClampStyle(contentExpanded, clampLines)}
      />
    </div>
  );
};

interface BiographyCardToggleButtonProps {
  showMoreConfig: { moreText: string; lessText: string; iconName?: string } | null;
  hasOverflow: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
}

const BiographyCardToggleButton = ({ showMoreConfig, hasOverflow, expanded, onToggleExpanded }: BiographyCardToggleButtonProps) => {
  if (!showMoreConfig || (!hasOverflow && !expanded)) return null;
  const Icon = showMoreConfig.iconName ? getIcon(showMoreConfig.iconName) : null;
  return (
    <div className="mt-6 flex justify-center">
      <Button
        variant="primary"
        segment="view-more"
        size="medium"
        onClick={onToggleExpanded}
        className="w-fit !justify-center"
        textClassName="!bg-transparent !shadow-none !rounded-none"
        iconCircleClassName="!bg-transparent !border-3 w-12 h-12"
        focus="secondary-a"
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
  );
};

interface BiographyCardDesktopProps extends BiographyCardViewProps {
  titleAnimClass: string;
}

const BiographyCardDesktop = ({
  titleText,
  titlePosition,
  titleRadiusClass,
  titleAnimClass,
  imageSrc,
  imageAlt,
  imageRadiusClass,
  descriptionHtml,
  descriptionMaxHeight,
  contentExpanded,
  clampLines,
  hasOverflow,
  expanded,
  showMoreConfig,
  rightTitleLines,
  rightTitleMeasureRef,
  descriptionRefDesktop,
  onToggleExpanded,
}: BiographyCardDesktopProps) => (
  <div className="hidden lg:block">
    <div className="relative">
      <div className="grid grid-cols-1 lg:grid-cols-[690px_1fr] items-start">
        <div className="relative">
          {titlePosition === "left" ? (
            <div className="absolute left-0 top-0 z-10">
              <BiographyCardTitle
                titleText={titleText}
                titlePosition={titlePosition}
                titleRadiusClass={titleRadiusClass}
                titleAnimClass={titleAnimClass}
                className="lg:max-w-[554px]"
              />
            </div>
          ) : null}
          {imageSrc ? (
            <BiographyCardImage
              imageSrc={imageSrc}
              imageAlt={imageAlt}
              imageRadiusClass={imageRadiusClass}
              className={`${titlePosition === "right" ? "mt-[107px]" : "mt-6"} h-[570px]`}
              sizes="(min-width:1024px) 50vw, 100vw"
            />
          ) : null}
        </div>
        <div className={`relative p-8 ${titlePosition === "right" ? "lg:pt-[155px]" : "mt-6"}`}>
          {titlePosition === "right" ? (
            <BiographyCardTitle
              titleText={titleText}
              titlePosition={titlePosition}
              titleRadiusClass={titleRadiusClass}
              titleAnimClass={titleAnimClass}
              rightTitleMeasureRef={rightTitleMeasureRef}
              className={`absolute left-[-32px] ${rightTitleLines === 1 ? "top-6" : "top-0"} z-10 lg:max-w-[650px]`}
            />
          ) : null}
          <BiographyCardDescription
            descriptionHtml={descriptionHtml}
            descriptionMaxHeight={descriptionMaxHeight}
            descriptionRef={descriptionRefDesktop}
            contentExpanded={contentExpanded}
            clampLines={clampLines}
            className={titlePosition === "right" ? "mt-12" : ""}
          />
          <BiographyCardToggleButton
            showMoreConfig={showMoreConfig}
            hasOverflow={hasOverflow}
            expanded={expanded}
            onToggleExpanded={onToggleExpanded}
          />
        </div>
      </div>
    </div>
  </div>
);

interface BiographyCardMobileProps extends BiographyCardViewProps {
  titleAnimClass: string;
}

const BiographyCardMobile = ({
  titleText,
  titlePosition,
  titleRadiusClass,
  titleAnimClass,
  imageSrc,
  imageAlt,
  imageRadiusClass,
  descriptionHtml,
  descriptionMaxHeight,
  contentExpanded,
  clampLines,
  hasOverflow,
  expanded,
  showMoreConfig,
  descriptionRefMobile,
  onToggleExpanded,
}: BiographyCardMobileProps) => (
  <div className="lg:hidden">
    <div className="relative">
      <BiographyCardTitle
        titleText={titleText}
        titlePosition={titlePosition}
        titleRadiusClass={titleRadiusClass}
        titleAnimClass={titleAnimClass}
        className="inline-block lg:max-w-[554px]"
      />
      {descriptionHtml ? (
        <div className="mt-8 px-8 lg:px-0">
          <BiographyCardDescription
            descriptionHtml={descriptionHtml}
            descriptionMaxHeight={descriptionMaxHeight}
            descriptionRef={descriptionRefMobile}
            contentExpanded={contentExpanded}
            clampLines={clampLines}
          />
          <BiographyCardToggleButton
            showMoreConfig={showMoreConfig}
            hasOverflow={hasOverflow}
            expanded={expanded}
            onToggleExpanded={onToggleExpanded}
          />
        </div>
      ) : null}
      {imageSrc ? (
        <BiographyCardImage
          imageSrc={imageSrc}
          imageAlt={imageAlt}
          imageRadiusClass={imageRadiusClass}
          className="mt-6 h-[542px]"
          sizes="100vw"
        />
      ) : null}
    </div>
  </div>
);

function BiographyCardView(props: BiographyCardViewProps) {
  const { clampLines, rootRef } = props;
  const isMobile = clampLines === 10;
  const titleAnimClass = isMobile ? "opacity-100 translate-x-0" : props.titleAnimClass;

  return (
    <section className="w-full">
      <div ref={rootRef} className="w-full max-w-content mx-auto px-0 lg:pr-10 lg:pl-8">
        <BiographyCardDesktop {...props} titleAnimClass={titleAnimClass} />
        <BiographyCardMobile {...props} titleAnimClass={titleAnimClass} />
      </div>
    </section>
  );
}

export default function CardModuleInfoBiographyCard({ payload }: CardModuleInfoBiographyCardProps) {
  const data = useMemo(() => payload?.data || {}, [payload]);
  const { locale } = useGeoLocale();
  const pathname = usePathname();

  const effectiveLocale = useMemo(() => {
    return getEffectiveLocale(pathname, locale);
  }, [locale, pathname]);

  const titleText = getFirstValue(data.field_title_card) || "";
  const descriptionHtml = getFirstValue(data.field_description_card) || "";

  const titlePosRaw = Array.isArray(data.field_title_position?.data) ? data.field_title_position.data[0]?.value : undefined;
  const titlePosition: "left" | "right" = titlePosRaw === "right" ? "right" : "left";

  const imageData = data.field_image?.data;
  const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
  const file = firstKey ? imageData[firstKey]?.file : undefined;
  const imageSrc = toAbsoluteUrl(file?.uri);
  const imageAlt = file?.alt || titleText || "";

  const {
    rootRef,
    inView,
    expanded,
    contentExpanded,
    descriptionMaxHeight,
    hasOverflow,
    rightTitleLines,
    rightTitleMeasureRef,
    descriptionRefDesktop,
    descriptionRefMobile,
    clampLines,
    onToggleExpanded,
  } = useBiographyCard({ titleText, titlePosition, descriptionHtml });

  const showMoreConfig = useMemo(() => {
    return resolveShowMoreConfig(data, effectiveLocale);
  }, [data, effectiveLocale]);

  const titleAnimClass = useMemo(() => {
    if (inView) return "opacity-100 translate-x-0";
    return titlePosition === "left" ? "opacity-0 -translate-x-16" : "opacity-0 translate-x-16";
  }, [inView, titlePosition]);

  const imageRadiusClass = useMemo(() => {
    return titlePosition === "left" ? "rounded-br-[32px] lg:rounded-bl-[56px] lg:rounded-br-[0px]" : "rounded-br-[32px] lg:rounded-tl-[56px] lg:rounded-br-[0px]";
  }, [titlePosition]);

  const titleRadiusClass = useMemo(() => {
    return titlePosition === "left" ? "rounded-br-[32px] lg:rounded-br-[56px] lg:rounded-bl-[0px]" : "rounded-br-[32px] lg:rounded-br-[56px] lg:rounded-bl-[0px]";
  }, [titlePosition]);

  if (!titleText && !descriptionHtml && !imageSrc) return null;

  return (
    <BiographyCardView
      titleText={titleText}
      titlePosition={titlePosition}
      titleRadiusClass={titleRadiusClass}
      titleAnimClass={titleAnimClass}
      imageSrc={imageSrc}
      imageAlt={imageAlt}
      imageRadiusClass={imageRadiusClass}
      descriptionHtml={descriptionHtml}
      descriptionMaxHeight={descriptionMaxHeight}
      contentExpanded={contentExpanded}
      clampLines={clampLines}
      hasOverflow={hasOverflow}
      expanded={expanded}
      showMoreConfig={showMoreConfig}
      rightTitleLines={rightTitleLines}
      rightTitleMeasureRef={rightTitleMeasureRef}
      descriptionRefDesktop={descriptionRefDesktop}
      descriptionRefMobile={descriptionRefMobile}
      rootRef={rootRef}
      onToggleExpanded={onToggleExpanded}
    />
  );
}