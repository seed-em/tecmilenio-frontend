"use client";

import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import VideoPlayer from "../ui/VideoPlayer";
import { Button, Tabs } from "../ui";
import { getIcon } from "@/utils/icons";
import { sortByDistanceWithCoords, useStoredUserLocationCoords } from "@/hooks/useUserLocation";

export type CampusMediaType =
  | { type: "image"; src: string; alt?: string }
  | { type: "video"; src: string; poster?: string };

export interface CampusItem {
  id: string;
  label: string; // Nombre del campus para el tab
  media: CampusMediaType;
  title: string; // Nombre del campus en el card
  metadata?: string; // Info adicional (teléfonos, dirección, etc.)
  buttonText?: string;
  buttonHref?: string;
  buttonIcon?: string;
  coords?: { latitude: number; longitude: number };
}

export interface CampusSliderProps {
  items: CampusItem[];
  autoPlay?: boolean;
  autoPlayMs?: number;
  className?: string;
  sectionTitle?: string;
  sectionTitleClassName?: string;
  principalButtonText?: string;
  principalButtonHref?: string;
  principalButtonIcon?: string;
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function CampusSlider({
  items,
  autoPlay = false,
  autoPlayMs = 5000,
  className,
  sectionTitle,
  sectionTitleClassName,
  principalButtonText,
  principalButtonHref,
  principalButtonIcon,
}: CampusSliderProps) {
  const userCoords = useStoredUserLocationCoords();
  const sortedItems = useMemo(() => {
    return sortByDistanceWithCoords(items, userCoords, (it) => it.coords ?? null);
  }, [items, userCoords]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const [inView, setInView] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const activeItemIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeItemIdRef.current = sortedItems[currentIndex]?.id ?? null;
  }, [currentIndex, sortedItems]);

  useEffect(() => {
    const activeId = activeItemIdRef.current;
    if (!activeId) {
      setCurrentIndex(0);
      return;
    }

    const nextIdx = sortedItems.findIndex((it) => it.id === activeId);
    setCurrentIndex(nextIdx >= 0 ? nextIdx : 0);
  }, [sortedItems]);

  // Navegación
  const goToSlide = (index: number) => {
    if (index === currentIndex) return;
    setIsFading(true);
    setTimeout(() => {
      setCurrentIndex(index);
      setIsFading(false);
    }, 300);
  };

  const goToNext = useCallback(() => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % sortedItems.length);
      setIsFading(false);
    }, 300);
  }, [sortedItems.length]);

  // Autoplay (pausar cuando el video está reproduciendo)
  useEffect(() => {
    if (!autoPlay || sortedItems.length <= 1 || isPlaying) return;
    
    if (timerRef.current) clearTimeout(timerRef.current);
    
    timerRef.current = setTimeout(() => {
      goToNext();
    }, autoPlayMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, autoPlay, autoPlayMs, sortedItems.length, isPlaying, goToNext]);

  // Reset video al cambiar de slide
  useEffect(() => {
    setIsPlaying(false);
  }, [currentIndex]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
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

  const toggleVideo = () => {
    setIsPlaying((prev) => !prev);
  };

  if (!sortedItems || sortedItems.length === 0) {
    return null;
  }

  const currentItem = sortedItems[currentIndex];
  const isVideo = currentItem.media.type === "video";

  return (
    <section className={classNames("w-full relative", className)}>
      <div ref={rootRef} className="w-full max-w-content mx-auto px-0 lg:px-10">

        {/* Mobile layout */}
        <div className="block lg:hidden">
          {sectionTitle && (
            <div className="w-full overflow-x-hidden">
              <div
                className={classNames(
                  "bg-blanco text-negro px-6 py-5 rounded-br-[40px] inline-block transition-all duration-1000 ease-out max-w-full",
                  inView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-24"
                )}
              >
                <h2 className={classNames("text-2xl font-bold", sectionTitleClassName)}>
                  {sectionTitle}
                </h2>
                {principalButtonText && principalButtonIcon && (
                  <div className="mt-3">
                    <Button
                      href={principalButtonHref || "#"}
                      variant="primary"
                      segment="professional"
                      size="medium"
                      iconRight={(() => {
                        const IconComponent = getIcon(principalButtonIcon);
                        return <IconComponent style={{ fontSize: 18 }} />;
                      })()}
                    >
                      {principalButtonText}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Media (solo aquí aplica fade) */}
          <div className={classNames(
            "relative w-full h-[520px] sm:h-[300px] rounded-tl-[40px] overflow-hidden"
          )}>
            <div className={classNames(
              "absolute inset-0 transition-opacity duration-300",
              isFading ? "opacity-0" : "opacity-100"
            )}>
            {isVideo ? (
              currentItem.media.type === "video" && (
                <VideoPlayer
                  src={currentItem.media.src}
                  poster={currentItem.media.poster}
                  isPlaying={isPlaying}
                  onToggle={toggleVideo}
                  controlsPosition="bottom-right"
                  objectFit="cover"
                  buttonVariant="slider"
                />
              )
            ) : (
              currentItem.media.type === "image" && (
                <Image
                  src={currentItem.media.src}
                  alt={currentItem.media.alt || "Campus image"}
                  fill
                  className="object-cover"
                  sizes="100vw"
                  priority
                />
              )
            )}
            </div>
          </div>

          {/* Tabs under media */}
          <Tabs
            variant="accordion"
            items={sortedItems.map((it) => ({ id: it.id, label: it.label }))}
            activeId={sortedItems[currentIndex]?.id}
            onChange={(id) => {
              const idx = sortedItems.findIndex((it) => it.id === id);
              if (idx !== -1) goToSlide(idx);
            }}
          />

          {/* Card content (sin fade) */}
          <div className={classNames(
            "bg-verde-master-dark-500 text-blanco p-6 rounded-br-[32px] lg:rounded-br-[56px]"
          )}>
            <div
              className={classNames(
                "transition-all duration-1000 ease-out",
                inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-24"
              )}
            >
              <h3 className="text-2xl font-bold mb-3">{currentItem.title}</h3>
            {currentItem.metadata && (
              <p className="text-base mb-4 opacity-90 whitespace-pre-line text-[#FCFCFC]" style={{ fontFamily: 'var(--font-mulish)' }}>
                {currentItem.metadata}
              </p>
            )}
            {currentItem.buttonText && (
              <div className="flex justify-end">
                <Button
                  href={currentItem.buttonHref || "#"}
                  variant="outline-inverse"
                  textClassName="whitespace-nowrap min-[361px]:whitespace-normal text-sm min-[361px]:text-base"
                  size="medium"
                  iconRight={(() => {
                    const iconName = currentItem.buttonIcon || "ic:baseline-arrow-forward";
                    const IconComponent = getIcon(iconName);
                    return <IconComponent className="text-lg" />;
                  })()}
                >
                  {currentItem.buttonText}
                </Button>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Desktop layout */}
        <div className="hidden lg:block">
          {/* Contenedor principal con imagen, título y overlay (sin fade en el contenedor) */}
          <div className={classNames(
            "relative w-full h-[600px] rounded-tl-[56px] overflow-hidden"
          )}>
            {/* Media de fondo */}
            <div className={classNames(
              "absolute inset-0 transition-opacity duration-300",
              isFading ? "opacity-0" : "opacity-100"
            )}>
              {isVideo ? (
                currentItem.media.type === "video" && (
                  <VideoPlayer
                    src={currentItem.media.src}
                    poster={currentItem.media.poster}
                    isPlaying={isPlaying}
                    onToggle={toggleVideo}
                    controlsPosition="bottom-right"
                    objectFit="cover"
                    buttonVariant="slider"
                  />
                )
              ) : (
                currentItem.media.type === "image" && (
                  <Image
                    src={currentItem.media.src}
                    alt={currentItem.media.alt || "Campus image"}
                    fill
                    className="object-cover"
                    sizes="100vw"
                    priority
                  />
                )
              )}
            </div>

            {/* Overlay oscuro */}
            <div className="absolute inset-0 bg-gradient-to-b from-negro/30 to-negro/50" />

            {/* Título superior - parcialmente sobre la imagen con fondo blanco */}
            {sectionTitle && (
              <div className="absolute top-0 right-0 z-10 max-w-[408px]">
                <div
                  className={classNames(
                    "bg-blanco text-negro px-8 py-6 rounded-bl-[56px] max-w-2xl transition-all duration-1000 ease-out",
                    inView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-24"
                  )}
                >
                  <h2 className={classNames(
                    "text-5xl font-bold mb-6",
                    sectionTitleClassName
                  )}>
                    {sectionTitle}
                  </h2>
                  {principalButtonText && principalButtonIcon && (
                    <Button
                      href={principalButtonHref || "#"}
                      variant="primary"
                      segment="professional"
                      size="medium"
                      iconRight={(() => {
                        const IconComponent = getIcon(principalButtonIcon);
                        return <IconComponent style={{ fontSize: 18 }} />;
                      })()}
                    >
                      {principalButtonText}
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Card con contenido - inferior izquierda */}
            <div className="absolute bottom-0 left-0">
              <div
                className={classNames(
                  "bg-verde-master-dark-500 text-blanco px-8 py-6 rounded-tr-[56px] w-[493px] transition-all duration-1000 ease-out",
                  inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-24"
                )}
              >
                <h3 className="text-4xl font-bold mb-4">{currentItem.title}</h3>
                {currentItem.metadata && (
                  <p className="text-lg mb-4 opacity-90 whitespace-pre-line text-[#FCFCFC]" style={{ fontFamily: 'var(--font-mulish)' }}>
                    {currentItem.metadata}
                  </p>
                )}
                {currentItem.buttonText && (
                  <Button
                    href={currentItem.buttonHref || "#"}
                    variant="outline-inverse"
                    size="medium"
                    iconRight={(() => {
                      const iconName = currentItem.buttonIcon || "ic:baseline-arrow-forward";
                      const IconComponent = getIcon(iconName);
                      return <IconComponent className="text-xl" />;
                    })()}
                  >
                    {currentItem.buttonText}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Tabs horizontales al lado derecho de la card (mismo nivel inferior) */}
          <div className="relative -mt-14 ml-[493px]">
            <Tabs
              variant="accordion"
              items={sortedItems.map((it) => ({ id: it.id, label: it.label }))}
              activeId={sortedItems[currentIndex]?.id}
              onChange={(id) => {
                const idx = sortedItems.findIndex((it) => it.id === id);
                if (idx !== -1) goToSlide(idx);
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
