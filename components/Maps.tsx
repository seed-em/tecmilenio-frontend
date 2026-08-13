"use client";

import { useEffect, useRef, useState } from "react";
import { getIcon } from "@/utils/icons";

export interface MapsProps {
  className?: string;

  sectionTitle?: string;
  sectionTitleClassName?: string;

  principalButtonText?: string;
  principalButtonHref?: string;
  principalButtonIcon?: string;

  locationTitle: string;
  locationMetadata?: string;

  lat: number;
  lng: number;
  zoom?: number;
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function buildEmbedUrl({ lat, lng, zoom }: { lat: number; lng: number; zoom: number }) {
  const q = encodeURIComponent(`${lat},${lng}`);
  return `https://www.google.com/maps?q=${q}&z=${encodeURIComponent(String(zoom))}&output=embed`;
}

function buildMapsHref({ lat, lng, zoom }: { lat: number; lng: number; zoom: number }) {
  const q = encodeURIComponent(`${lat},${lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}&zoom=${encodeURIComponent(String(zoom))}`;
}

export default function Maps({
  className,
  sectionTitle,
  sectionTitleClassName,
  principalButtonText,
  principalButtonHref,
  principalButtonIcon,
  locationTitle,
  locationMetadata,
  lat,
  lng,
  zoom = 16,
}: MapsProps) {
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const computedHref = principalButtonHref || buildMapsHref({ lat, lng, zoom });
  const embedUrl = buildEmbedUrl({ lat, lng, zoom });
  const ctaText = principalButtonText || "Ver en mapa";
  const ctaIcon = principalButtonIcon || "arrow-top-right";
  const CtaIcon = getIcon(ctaIcon);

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

  return (
    <section ref={rootRef} className={classNames("w-full relative", className)}>
      <div className="w-full max-w-content mx-auto px-0 lg:px-10">
        <div className="block lg:hidden p-4 lg:p-0">
          {sectionTitle && (
            <div className="">
              <div
                className={classNames(
                  "bg-blanco text-negro px-6 py-5 rounded-br-[40px] inline-block transition-all duration-1000 ease-out",
                  inView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-24"
                )}
              >
                <h2 className={classNames("text-2xl font-bold", sectionTitleClassName)}>
                  {sectionTitle}
                </h2>
                <div className="mt-3">
                  <a
                    href={computedHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-3 font-bold text-verde-master-dark-500"
                    aria-label={ctaText}
                  >
                    <span className="text-sm">{ctaText}</span>
                    <span className="w-11 h-11 rounded-full border-3 border-verde-master-dark-500 flex items-center justify-center">
                      <CtaIcon style={{ fontSize: 24, transform: "rotate(-45deg)" }} />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="relative w-full h-[520px] sm:h-[300px] rounded-tl-[40px] overflow-hidden">
            <iframe
              title="Google Maps"
              src={embedUrl}
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div
            className={classNames(
              "bg-verde-master-dark-500 text-blanco p-6 rounded-br-[32px] lg:rounded-br-[56px] transition-all duration-1000 ease-out",
              inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-24"
            )}
          >
            <h3 className="text-2xl font-bold mb-3">{locationTitle}</h3>
            {locationMetadata && (
              <p
                className="text-base mb-4 opacity-90 whitespace-pre-line text-[#FCFCFC]"
                style={{ fontFamily: "var(--font-mulish)" }}
              >
                {locationMetadata}
              </p>
            )}
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="relative w-full h-[600px] rounded-tl-[56px] overflow-hidden">
            <iframe
              title="Google Maps"
              src={embedUrl}
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />

            {sectionTitle && (
              <div className="absolute top-0 right-0 z-10 max-w-[408px]">
                <div
                  className={classNames(
                    "bg-blanco text-negro px-8 py-6 rounded-bl-[56px] max-w-2xl transition-all duration-1000 ease-out",
                    inView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-24"
                  )}
                >
                  <h2 className={classNames("text-5xl font-bold mb-6", sectionTitleClassName)}>
                    {sectionTitle}
                  </h2>
                  <a
                    href={computedHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-4 font-bold text-verde-master-dark-500"
                    aria-label={ctaText}
                  >
                    <span className="text-sm">{ctaText}</span>
                    <span className="w-12 h-12 rounded-full border-3 border-verde-master-dark-500 flex items-center justify-center">
                      <CtaIcon style={{ fontSize: 24 }} />
                    </span>
                  </a>
                </div>
              </div>
            )}

            <div className="absolute bottom-0 left-0">
              <div
                className={classNames(
                  "bg-verde-master-dark-500 text-blanco px-8 py-6 rounded-tr-[56px] w-[493px] transition-all duration-1000 ease-out",
                  inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-24"
                )}
              >
                <h3 className="text-4xl font-bold mb-4">{locationTitle}</h3>
                {locationMetadata && (
                  <p
                    className="text-lg mb-4 opacity-90 whitespace-pre-line text-[#FCFCFC]"
                    style={{ fontFamily: "var(--font-mulish)" }}
                  >
                    {locationMetadata}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
