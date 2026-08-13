"use client";

import Calendar from "./Calendar";
import { useCallback, useEffect, useRef, useState } from "react";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import HeroImageMedia from "./hero/HeroImageMedia";
import { NativeVideo } from "./hero/HeroVideoMedia";
import HeroYouTubeMedia from "./hero/HeroYouTubeMedia";
import HeroSkeleton from "./skeleton/HeroSkeleton";

export type SliderTag = string;

export type SliderMedia =
  | { type: "image"; src: string; mobileSrc?: string; alt?: string; focalPoint?: { x: number; y: number }; programStyle?: { card: import("./ui/ProgramHeroCard").ProgramHeroCardProps; ctaPrimary?: { label: string; href?: string; iconName?: string }; ctaSecondary?: { label: string; href?: string; iconName?: string } }; overlayLogoAboveSubtitle?: { src: string; alt?: string }; cta?: { label: string; href?: string; iconName?: string } }
  | { type: "video"; src: string; poster?: string }
  | { type: "youtube"; url: string; poster?: string };

export interface DataBarItem {
  label: string;
  sublabel?: string;
  href?: string;
}

export interface HeroSlide {
  media: SliderMedia;
  tags?: SliderTag[]; // chips opcionales sobre el hero
  title?: string; // título principal sobre la imagen
  subtitle?: string; // subtítulo/descripción sobre la imagen
  titleHtml?: string; // versión HTML (cuando viene del backend con estilos)
  subtitleHtml?: string; // versión HTML (cuando viene del backend con estilos)
  subtitleBadgeText?: string;
}

export interface HeroSliderProps {
  slides: HeroSlide[];
  dataItems?: DataBarItem[];
  autoPlay?: boolean;
  autoPlayMs?: number;
  overlapUnderHeaderPx?: number; // si se quiere que el slider pase por debajo del header inferior
}

export default function HeroSlider({
  slides,
  dataItems = [],
  autoPlay = true,
  autoPlayMs = 6000,
  overlapUnderHeaderPx = 0,
}: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false); // solo para el slide de video actual
  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => {
    // Inicializar correctamente para evitar autoplay en mobile
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return false;
  });
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Detectar si es desktop y actualizar en resize
  useEffect(() => {
    const checkIsDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    
    // Marcar como montado
    setMounted(true);
    
    // Listener para resize
    window.addEventListener('resize', checkIsDesktop);
    return () => window.removeEventListener('resize', checkIsDesktop);
  }, []);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + slides.length) % slides.length), [slides.length]);

  // autoplay de slides (si hay más de 1)
  useEffect(() => {
    if (!autoPlay || slides.length <= 1) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      next();
    }, autoPlayMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [index, autoPlay, autoPlayMs, slides.length, next]);

  // reset de reproducción al cambiar de slide (solo autoplay en desktop)
  useEffect(() => {
    // No ejecutar hasta que el componente esté montado
    if (!mounted) return;
    
    const current = slides[index];
    const isVideoSlide =
      current?.media?.type === "video" || current?.media?.type === "youtube";
    
    // Verificar tamaño de pantalla en tiempo real para evitar autoplay en mobile
    const currentIsDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const shouldAutoPlayVideo = isVideoSlide && currentIsDesktop;
    
    setIsPlaying(shouldAutoPlayVideo);
  }, [index, slides, isDesktop, mounted]);

  if (!slides || slides.length === 0) {
    return <HeroSkeleton />;
  }

  const current = slides[index];
  const underHeaderStyle = overlapUnderHeaderPx
    ? { marginTop: `-${overlapUnderHeaderPx}px` }
    : undefined;

  // Determinar si es video (native o YouTube)
  const isVideo = current.media.type === "video" || current.media.type === "youtube";
  const isCampus = Boolean(current.tags?.includes("campus"));
  const isHome = Boolean(current.tags?.includes("home"));
  const useAltArrowControls = isCampus || isHome;
  const hasSliderControls = slides.length > 1 && useAltArrowControls;

  return (
    <section className="relative w-full lg:-mt-[72px]" style={underHeaderStyle}>
      {/* Contenedor con el mismo ancho que Header/Footer */}
      <div className="w-full max-w-content mx-auto">
        {/* Viewport */}
        <div className={`relative w-full overflow-hidden ${
          isVideo 
            ? 'h-[220px] lg:h-[672px]' 
            : 'h-[585px] lg:h-[672px]'
        }`}>
        {/* Media */}
        {current.media.type === "image" ? (
          <HeroImageMedia
            src={current.media.src}
            mobileSrc={current.media.mobileSrc}
            alt={current.media.alt}
            mobileFocalPoint={current.media.focalPoint}
            title={current.title}
            subtitle={current.subtitle}
            titleHtml={current.titleHtml}
            subtitleHtml={current.subtitleHtml}
            subtitleBadgeText={current.subtitleBadgeText}
            programStyle={current.media.programStyle}
            logoAboveSubtitle={current.media.overlayLogoAboveSubtitle}
            cta={current.media.cta}
            isCampus={isCampus}
            hasSliderControls={hasSliderControls}
            wideSubtitleCard={isHome}
          />
        ) : current.media.type === "video" ? (
          <NativeVideo src={current.media.src} poster={current.media.poster} isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
        ) : (
          <HeroYouTubeMedia
            url={current.media.url}
            poster={current.media.poster}
            h1Text={current.title}
            isPlaying={isPlaying}
            onToggle={() => setIsPlaying((p) => !p)}
          />
        )}

        {/* Se eliminan etiquetas sobre el video según requerimiento */}

        {/* Controles izquierda/derecha */}
        {slides.length > 1 && useAltArrowControls ? (
          <div className="absolute left-4 bottom-4 lg:left-auto lg:right-10 lg:bottom-10 lg:w-[588px] flex gap-3 justify-start z-10">
            <button
              type="button"
              aria-label="Anterior"
              onClick={prev}
              className="cursor-pointer flex w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-blanco hover:bg-white text-verde-master-dark-500 items-center justify-center shadow-md"
            >
              <ArrowForwardIcon fontSize="small" className="rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Siguiente"
              onClick={next}
              className="cursor-pointer flex w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-verde-master-bright-500 hover:bg-verde-master-bright-600 text-verde-master-dark-500 items-center justify-center shadow-md"
            >
              <ArrowForwardIcon fontSize="small" />
            </button>
          </div>
        ) : (
          slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Anterior"
                onClick={prev}
                className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#002320]/70 hover:bg-[#002320] text-blanco items-center justify-center"
              >
                <ArrowBackIosNewIcon fontSize="small" />
              </button>
              <button
                type="button"
                aria-label="Siguiente"
                onClick={next}
                className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#002320]/70 hover:bg-[#002320] text-blanco items-center justify-center"
              >
                <ArrowForwardIosIcon fontSize="small" />
              </button>
            </>
          )
        )}
        {/* Indicadores (dots) */}
        {slides.length > 1 && !useAltArrowControls && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={`Ir al slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 w-2 rounded-full ${
                  i === index ? "bg-blanco" : "bg-white/50"
                }`}
              />)
            )}
          </div>
        )}
        </div>
      </div>

      {/* Barra de datos inferior (Calendar) */}
      {dataItems.length > 0 && (
        <Calendar items={dataItems} className="relative z-[1]  w-full max-w-content mx-auto" />
      )}
    </section>
  );
}
