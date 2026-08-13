"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import VideoModal from "../ui/VideoModal";
import SafeHtml from "@/components/ui/SafeHtml";
import { shouldOpenInNewTab } from "@/helpers/SmartLink";
import { getYouTubeId } from "@/components/hero/utils";

export type TestimonialMediaType =
  | { type: "image"; src: string; alt?: string }
  | { type: "video"; src: string; poster?: string };

export interface TestimonialItem {
  id: string;
  media: TestimonialMediaType;
  description: string; // El testimonio/quote
  title: string; // Nombre de la persona
  subtitle: string; // Título/cargo/carrera
  extra?: string; // Línea opcional adicional (ej. empresa)
  extras?: string[]; // Líneas opcionales adicionales (ilimitadas)
}

export interface TestimonialsSliderProps {
  items: TestimonialItem[];
  autoPlay?: boolean;
  autoPlayMs?: number;
  className?: string;
  sectionTitle?: string;
  sectionTitleClassName?: string;
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function TestimonialsSlider({
  items,
  autoPlay = false,
  autoPlayMs = 5000,
  className,
  sectionTitle,
  sectionTitleClassName,
}: TestimonialsSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const [titleInView, setTitleInView] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Navegación
  const goToNext = useCallback(() => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
      setIsFading(false);
    }, 300);
  }, [items.length]);

  const goToPrev = useCallback(() => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
      setIsFading(false);
    }, 300);
  }, [items.length]);

  // Autoplay
  useEffect(() => {
    if (!autoPlay || items.length <= 1) return;
    
    if (timerRef.current) clearTimeout(timerRef.current);
    
    timerRef.current = setTimeout(() => {
      goToNext();
    }, autoPlayMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, autoPlay, autoPlayMs, items.length, goToNext]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setTitleInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
    };
  }, []);

  const openVideoModal = () => {
    setIsModalOpen(true);
  };

  const handleQuoteClick = (event: React.MouseEvent<HTMLQuoteElement>) => {
    const el = event.target as HTMLElement | null;
    const a = el?.closest?.("a") as HTMLAnchorElement | null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href) return;
    const origin = typeof window !== "undefined" ? window.location.origin : undefined;
    if (shouldOpenInNewTab(href, origin)) {
      event.preventDefault();
      window.open(href, "_blank", "noopener,noreferrer");
    }
  };

  if (!items || items.length === 0) {
    return null;
  }

  const currentItem = items[currentIndex];
  const isVideo = currentItem.media.type === "video";
  const showNavigation = items.length > 1;

  return (
    <section className={classNames("w-full mt-6 lg:mt-11", className)}>
      <div ref={rootRef} className="w-full max-w-content mx-auto px-0 lg:px-10 relative">
        {/* Título de la sección - Desktop fuera del contenedor / Mobile sobre la imagen */}
        {sectionTitle && (
          <div
            className={classNames(
              "hidden lg:block absolute -top-5 left-4 lg:left-10 -translate-y-6 z-10 transition-all duration-700 ease-out",
              titleInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12"
            )}
          >
            <h3 className={classNames(
              "text-blanco bg-verde-master-dark-500 px-8 py-6 rounded-br-[56px] text-3xl [@media(max-width:1110px)]:!text-[40px] lg:text-4xl font-bold",
              sectionTitleClassName
            )}>
              {sectionTitle}
            </h3>
          </div>
        )}

        {/* Contenedor con fondo */}
        <div className="bg-tono-grises-50 lg:rounded-bl-[56px] lg:rounded-tr-[56px] rounded-br-[32px] lg:rounded-br-none lg:min-h-[560px]">
          <div className="flex flex-col lg:grid lg:grid-cols-[486px_1fr] gap-0 lg:gap-8 items-center h-full">
          {/* Media */}
          <div className={classNames(
            "max-w-[486px] w-full lg:w-[486px] relative shadow-lg rounded-bl-[56px] h-[520px] lg:h-full lg:min-h-[560px] transition-opacity duration-300",
            isFading ? "opacity-0" : "opacity-100"
          )}>
            {/* Mobile section title over media */}
            {sectionTitle && (
              <div
                className={classNames(
                  "absolute top-0 lg:right-0 left-0 z-10 lg:hidden translate-y-[-24px] transition-all duration-700 ease-out",
                  titleInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12"
                )}
              >
                <h3 className={classNames(
                  "text-blanco bg-verde-master-dark-500 px-6 py-4 rounded-br-[40px] text-2xl font-bold",
                  sectionTitleClassName
                )}>
                  {sectionTitle}
                </h3>
              </div>
            )}
            {isVideo && currentItem.media.type === "video" ? (
              <>
                {(() => {
                  // Generar thumbnail de YouTube si no hay poster
                  const youtubeId = getYouTubeId(currentItem.media.src);
                  const thumbnailSrc = currentItem.media.poster || 
                    (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : null);
                  
                  return thumbnailSrc ? (
                    <Image
                      src={thumbnailSrc}
                      alt="Video thumbnail"
                      fill
                      className="object-cover lg:rounded-bl-[56px] rounded-bl-[32px]"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  ) : null;
                })()}
                <button
                  type="button"
                  aria-label="Reproducir video"
                  onClick={openVideoModal}
                  className="cursor-pointer absolute left-6 bottom-6 lg:left-8 lg:bottom-8 z-10 bg-white hover:bg-white hover:text-verde-master-dark-500 text-verde-master-dark-900 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all"
                >
                  <span className="border-[2px] border-verde-master-medium-500 rounded-full flex items-center justify-center">
                    <PlayArrowIcon className="text-2xl lg:text-3xl" />
                  </span>
                </button>
              </>
            ) : (
              currentItem.media.type === "image" && (
                <Image
                  src={currentItem.media.src}
                  alt={currentItem.media.alt || "Testimonial image"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              )
            )}
          </div>

          {/* Contenido (sin animación de fade) */}
          <div className={classNames(
            "w-full flex flex-col justify-between h-full px-4 py-8 lg:pt-14"
          )}>
            <div className="flex-1 flex flex-col justify-center mb-10 lg:mb-0">
                {/* Descripción/Quote */}
                <SafeHtml
                  as="blockquote"
                  html={currentItem.description}
                  className="text-lg lg:text-[22px] text-verde-master-dark-500 mb-6 font-semibold tecmi-link-light"
                  onClick={handleQuoteClick}
                />

                {/* Título y Subtítulo */}
                <p className="text-base lg:text-[22px] font-bold text-verde-master-medium-500">
                {currentItem.title}
                </p>
                <p className="text-base lg:text-[22px] font-bold text-verde-master-medium-500">
                {currentItem.subtitle}
                </p>
                {currentItem.extra ? (
                  <p className="text-base lg:text-[22px] font-bold text-verde-master-medium-500">
                    {currentItem.extra}
                  </p>
                ) : null}
                {Array.isArray(currentItem.extras)
                  ? currentItem.extras.slice(1).map((line, idx) => (
                      <p key={idx} className="text-base lg:text-[22px] font-bold text-verde-master-medium-500">
                        {line}
                      </p>
                    ))
                  : null}
            </div>

            {/* Navegación circular */}
            {showNavigation ? (
              <div className="flex gap-4 justify-end lg:justify-start lg:mt-2">
                <button
                  type="button"
                  onClick={goToPrev}
                  aria-label="Anterior"
                  className="w-12 h-12 cursor-pointer rounded-full border-2 border-verde-master-dark-500 text-verde-master-dark-500 hover:bg-verde-master-dark-500 hover:text-blanco flex items-center justify-center transition-all"
                >
                  <ArrowBackIcon className="text-xl" />
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  aria-label="Siguiente"
                  className="w-12 h-12 cursor-pointer rounded-full bg-verde-master-medium-500 text-blanco hover:bg-verde-master-medium-500 flex items-center justify-center transition-all"
                >
                  <ArrowForwardIcon className="text-xl" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
        </div>
      </div>

      {/* Video Modal */}
      {isVideo && currentItem.media.type === "video" && (
        <VideoModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          videoUrl={currentItem.media.src}
        />
      )}
    </section>
  );
}
