"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ProgramHeroCard, { type ProgramHeroCardProps } from "../ui/ProgramHeroCard";
import { Button } from "../ui";
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { getIcon } from "@/utils/icons";

export type HeroImageMediaProps = {
  src: string;
  mobileSrc?: string;
  alt?: string;
  mobileFocalPoint?: { x: number; y: number };
  title?: string;
  subtitle?: string;
  titleHtml?: string;
  subtitleHtml?: string;
  subtitleBadgeText?: string;
  programStyle?: { card: ProgramHeroCardProps; ctaPrimary?: { label: string; href?: string; iconName?: string }; ctaSecondary?: { label: string; href?: string; iconName?: string } };
  logoAboveSubtitle?: { src: string; alt?: string };
  cta?: { label: string; href?: string; iconName?: string };
  isCampus?: boolean;
  hasSliderControls?: boolean;
  wideSubtitleCard?: boolean;
};

const extractBackgroundColor = (html?: string): string | undefined => {
  if (!html) return undefined;
  const match = html.match(/background-color\s*:\s*([^;"']+)/i);
  return match ? match[1].trim() : undefined;
};

interface UseHeroImageMediaReturn {
  ctaRef: React.RefObject<HTMLDivElement | null>;
  isMobile: boolean;
  animateIn: boolean;
  mobileBottomPx: number;
  subtitleBg: string | undefined;
  useWideSubtitleCard: boolean;
  showPrimary: boolean;
  showSecondary: boolean;
}

function useHeroImageMedia({
  subtitleHtml,
  titleHtml,
  isCampus,
  wideSubtitleCard,
  programStyle,
}: HeroImageMediaProps): UseHeroImageMediaReturn {
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [animateIn, setAnimateIn] = useState<boolean>(false);

  const subtitleBg =
    extractBackgroundColor(subtitleHtml) || extractBackgroundColor(titleHtml);
  const useWideSubtitleCard = Boolean(isCampus || wideSubtitleCard);

  const primaryHref = (programStyle?.ctaPrimary?.href || "").trim() || undefined;
  const secondaryHref = (programStyle?.ctaSecondary?.href || "").trim() || undefined;

  const showPrimary = Boolean(programStyle?.ctaPrimary?.label && primaryHref);
  const showSecondary = Boolean(programStyle?.ctaSecondary?.label && secondaryHref);
  const ctaCount = (showPrimary ? 1 : 0) + (showSecondary ? 1 : 0);
  const [mobileBottomPx, setMobileBottomPx] = useState<number>(
    ctaCount === 0 ? 80 : ctaCount === 1 ? 112 : 168
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mobile = window.innerWidth < 1024;
    setIsMobile(mobile);
    if (mobile) {
      if (ctaCount === 0) {
        setMobileBottomPx(80);
      }
      const el = ctaRef.current;
      if (el) {
        const gap = 48; // px spacing entre card y CTAs (+16px)
        setMobileBottomPx(el.offsetHeight + gap);
      }
    }
    // trigger entrance animation after first paint
    const timer = setTimeout(() => setAnimateIn(true), 50);
    return () => clearTimeout(timer);
  }, [ctaCount, programStyle?.ctaPrimary, programStyle?.ctaSecondary]);

  return {
    ctaRef,
    isMobile,
    animateIn,
    mobileBottomPx,
    subtitleBg,
    useWideSubtitleCard,
    showPrimary,
    showSecondary,
  };
}

function HeroImages({
  src,
  mobileSrc,
  alt,
  mobileFocalPoint,
}: {
  src: string;
  mobileSrc?: string;
  alt?: string;
  mobileFocalPoint?: { x: number; y: number };
}) {
  return (
    <>
      {/* Desktop image */}
      <div className="hidden lg:block relative h-full w-full">
        <Image
          src={src}
          alt={alt || "Hero"}
          fill
          priority
          fetchPriority="high"
          className="object-cover"
          sizes="(min-width: 921px) 1440px, 100vw"
        />
      </div>
      {/* Mobile image (if provided), fallback to desktop src */}
      <div className="block lg:hidden relative h-full w-full">
        <Image
          src={mobileSrc || src}
          alt={alt || "Hero"}
          fill
          priority
          fetchPriority="high"
          className="object-cover"
          style={{
            objectFit: 'cover',
            ...(mobileFocalPoint ? { objectPosition: `${mobileFocalPoint.x}% ${mobileFocalPoint.y}%` } : {}),
          }}
          sizes="100vw"
        />
      </div>
    </>
  );
}

function HeroProgramCtas({
  programStyle,
  ctaRef,
}: {
  programStyle: NonNullable<HeroImageMediaProps['programStyle']>;
  ctaRef: React.RefObject<HTMLDivElement | null>;
}) {
  const primaryHref = (programStyle?.ctaPrimary?.href || "").trim() || undefined;
  const secondaryHref = (programStyle?.ctaSecondary?.href || "").trim() || undefined;
  const showPrimary = Boolean(programStyle?.ctaPrimary?.label && primaryHref);
  const showSecondary = Boolean(programStyle?.ctaSecondary?.label && secondaryHref);

  if (!showPrimary && !showSecondary) return null;

  const PrimaryIcon = (programStyle?.ctaPrimary?.iconName || "").trim()
    ? getIcon(programStyle!.ctaPrimary!.iconName!, FileDownloadOutlinedIcon)
    : FileDownloadOutlinedIcon;
  const SecondaryIcon = (programStyle?.ctaSecondary?.iconName || "").trim()
    ? getIcon(programStyle!.ctaSecondary!.iconName!, ArrowForwardIcon)
    : ArrowForwardIcon;

  return (
    <div ref={ctaRef} className="absolute inset-x-4 bottom-4 z-20 flex flex-col gap-2 lg:inset-auto lg:right-10 lg:bottom-10 lg:z-auto lg:w-auto">
      {showPrimary ? (
        <Button
          size="medium"
          href={primaryHref}
          iconRight={<PrimaryIcon style={{ fontSize: 24 }} />}
          variant="primary"
          segment="professional"
          className="justify-end"
          textClassName="text-center lg:max-w-[354px]"
        >
          {programStyle!.ctaPrimary!.label}
        </Button>
      ) : null}
      {showSecondary ? (
        <Button
          size="medium"
          href={secondaryHref}
          iconRight={<SecondaryIcon style={{ fontSize: 24 }} />}
          variant="secondary"
          segment="hero-secondary"
          className="justify-end"
          textClassName="text-center lg:max-w-[354px]"
        >
          {programStyle!.ctaSecondary!.label}
        </Button>
      ) : null}
    </div>
  );
}

function HeroProgramStyle({
  programStyle,
  isMobile,
  animateIn,
  mobileBottomPx,
  ctaRef,
}: {
  programStyle: NonNullable<HeroImageMediaProps['programStyle']>;
  isMobile: boolean;
  animateIn: boolean;
  mobileBottomPx: number;
  ctaRef: React.RefObject<HTMLDivElement | null>;
}) {
  const cardWrapperDesktop = "hidden lg:block absolute lg:left-[92px] lg:bottom-10 lg:z-auto";
  const cardWrapperMobileBase = "block lg:hidden absolute inset-x-4 z-10";

  return (
    <>
      {/* Mobile card (dynamic bottom + animation) */}
      <div
        className={`${cardWrapperMobileBase} transition-transform transition-opacity duration-700 ease-out ${animateIn ? 'opacity-100' : 'opacity-0'}`}
        style={{ bottom: isMobile ? mobileBottomPx : undefined, transform: animateIn ? 'translateY(0)' : 'translateY(-10vh)' }}
      >
        <ProgramHeroCard {...programStyle.card} />
      </div>
      {/* Desktop card (static bottom via lg classes) */}
      <div className={`${cardWrapperDesktop} transition-all duration-500 ease-out ${animateIn ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-full"}`}>
        <ProgramHeroCard {...programStyle.card} />
      </div>
      <HeroProgramCtas programStyle={programStyle} ctaRef={ctaRef} />
    </>
  );
}

function HeroTitle({
  title,
  titleHtml,
  animateIn,
}: {
  title?: string;
  titleHtml?: string;
  animateIn: boolean;
}) {
  const baseClass = `absolute top-4 inset-x-4 lg:bottom-10 lg:left-10 lg:top-auto lg:inset-x-auto text-4xl lg:text-7xl font-bold max-w-full lg:max-w-[588px] leading-tight transition-all duration-500 ease-out ${
    animateIn
      ? 'opacity-100 translate-y-0 lg:translate-y-0 lg:translate-x-0'
      : 'opacity-0 -translate-y-full lg:translate-y-0 lg:-translate-x-full'
  }`;

  if (titleHtml) {
    return <h1 className={baseClass} dangerouslySetInnerHTML={{ __html: titleHtml }} />;
  }
  if (title) {
    return <h1 className={`text-white ${baseClass}`}>{title}</h1>;
  }
  return null;
}

function HeroSubtitleCard({
  subtitle,
  subtitleHtml,
  subtitleBg,
  isCampus,
  subtitleBadgeText,
  useWideSubtitleCard,
  hasSliderControls,
}: {
  subtitle?: string;
  subtitleHtml?: string;
  subtitleBg?: string;
  isCampus?: boolean;
  subtitleBadgeText?: string;
  useWideSubtitleCard: boolean;
  hasSliderControls?: boolean;
}) {
  if (!subtitleHtml && !subtitle) return null;

  const roundedClass = isCampus && subtitleBadgeText ? "rounded-bl-[32px]" : "rounded-tr-[32px]";
  const maxWClass = useWideSubtitleCard ? "lg:max-w-[588px]" : "lg:max-w-md";
  const positionClass = hasSliderControls ? "bottom-20 lg:bottom-[104px]" : "bottom-4 lg:bottom-10";

  return (
    <div
      className={`absolute inset-x-4 bg-white px-4 py-4 ${roundedClass} max-w-full ${maxWClass} ${positionClass} lg:right-10 lg:left-auto`}
      style={subtitleBg ? { backgroundColor: subtitleBg } : undefined}
    >
      {isCampus && subtitleBadgeText ? (
        <div
          className="absolute -top-13 right-0 bg-verde-master-bright-500 text-verde-master-dark-500 font-bold px-4 py-3 rounded-tr-[32px] text-xl"
          style={{ fontFamily: 'var(--font-mulish)' }}
        >
          {subtitleBadgeText}
        </div>
      ) : null}
      {subtitleHtml ? (
        <div
          className="text-verde-master-dark-500 text-lg lg:text-lg font-normal"
          style={{ fontFamily: 'var(--font-mulish)' }}
          dangerouslySetInnerHTML={{ __html: subtitleHtml }}
        />
      ) : (
        <p className="text-lg font-normal" style={{ fontFamily: 'var(--font-mulish)' }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

function HeroLogoSubtitle({
  logo,
  subtitle,
  subtitleHtml,
  subtitleBg,
}: {
  logo: NonNullable<HeroImageMediaProps['logoAboveSubtitle']>;
  subtitle?: string;
  subtitleHtml?: string;
  subtitleBg?: string;
}) {
  return (
    <div className="absolute bottom-4 inset-x-4 lg:bottom-10 lg:right-10 lg:left-auto z-20 flex flex-col items-end">
      <div className="bg-white px-[33px] py-4 rounded-tr-[16px] inline-flex items-center shadow-md">
        <Image src={logo.src} alt={logo.alt || 'logo'} width={203} height={32} className="h-8 w-auto" />
      </div>
      {subtitleHtml ? (
        <div className="bg-white pr-4 pl-10 py-4 rounded-bl-[56px] max-w-full lg:max-w-md" style={subtitleBg ? { backgroundColor: subtitleBg } : undefined}>
          <div className="text-verde-master-dark-500 text-lg lg:text-lg font-normal" style={{ fontFamily: 'var(--font-mulish)' }} dangerouslySetInnerHTML={{ __html: subtitleHtml }} />
        </div>
      ) : subtitle ? (
        <div className="bg-white px-4 py-4 rounded-tr-[24px] max-w-full lg:max-w-md" style={subtitleBg ? { backgroundColor: subtitleBg } : undefined}>
          <p className="text-lg font-normal" style={{ fontFamily: 'var(--font-mulish)' }}>{subtitle}</p>
        </div>
      ) : null}
    </div>
  );
}

function HeroCta({ cta }: { cta?: HeroImageMediaProps['cta'] }) {
  if (!cta?.label) return null;
  const ctaHref = (cta.href || "").trim() || undefined;
  if (!ctaHref) return null;

  const CtaIcon = (cta.iconName || "").trim()
    ? getIcon(cta.iconName!, ArrowForwardIcon)
    : ArrowForwardIcon;

  return (
    <div className="absolute bottom-4 inset-x-4 lg:bottom-10 lg:right-10 lg:left-auto z-30">
      <div className="flex justify-end lg:justify-start">
        <Button
          size="medium"
          variant="primary"
          segment="professional"
          href={ctaHref}
          iconRight={<CtaIcon style={{ fontSize: 24 }} />}
          className="justify-end"
          textClassName="text-center lg:text-left lg:max-w-[354px]"
        >
          {cta.label}
        </Button>
      </div>
    </div>
  );
}

interface HeroTextOverlayProps extends HeroImageMediaProps {
  subtitleBg?: string;
  useWideSubtitleCard: boolean;
}

function HeroTextOverlay({
  title,
  subtitle,
  titleHtml,
  subtitleHtml,
  subtitleBadgeText,
  isCampus,
  hasSliderControls,
  logoAboveSubtitle,
  cta,
  subtitleBg,
  useWideSubtitleCard,
}: HeroTextOverlayProps) {
  const hasContent = Boolean(
    (title || subtitle) ||
    (titleHtml || subtitleHtml) ||
    logoAboveSubtitle ||
    (cta?.label && (cta.href || "").trim())
  );
  if (!hasContent) return null;

  return (
    <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent">
      {logoAboveSubtitle ? (
        <HeroLogoSubtitle
          logo={logoAboveSubtitle}
          subtitle={subtitle}
          subtitleHtml={subtitleHtml}
          subtitleBg={subtitleBg}
        />
      ) : null}
      <HeroTitle title={title} titleHtml={titleHtml} animateIn />
      {!logoAboveSubtitle ? (
        <HeroSubtitleCard
          subtitle={subtitle}
          subtitleHtml={subtitleHtml}
          subtitleBg={subtitleBg}
          isCampus={isCampus}
          subtitleBadgeText={subtitleBadgeText}
          useWideSubtitleCard={useWideSubtitleCard}
          hasSliderControls={hasSliderControls}
        />
      ) : null}
      <HeroCta cta={cta} />
    </div>
  );
}

export default function HeroImageMedia(props: HeroImageMediaProps) {
  const { src, mobileSrc, alt, mobileFocalPoint, programStyle } = props;
  const { ctaRef, isMobile, animateIn, mobileBottomPx, subtitleBg, useWideSubtitleCard } =
    useHeroImageMedia(props);

  return (
    <>
      <HeroImages src={src} mobileSrc={mobileSrc} alt={alt} mobileFocalPoint={mobileFocalPoint} />
      {programStyle ? (
        <HeroProgramStyle
          programStyle={programStyle}
          isMobile={isMobile}
          animateIn={animateIn}
          mobileBottomPx={mobileBottomPx}
          ctaRef={ctaRef}
        />
      ) : (
        <HeroTextOverlay {...props} subtitleBg={subtitleBg} useWideSubtitleCard={useWideSubtitleCard} />
      )}
    </>
  );
}
