"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import MediaCard from "./ui/MediaCard";

export interface TyrCard {
  title: string;
  imageUrl: string;
  alt?: string;
  href?: string;
}

export interface TraceYourRouteProps {
  heading: string;
  description?: string;
  topRight: TyrCard;
  bottomRight: TyrCard;
  bottomLeft: TyrCard;
  className?: string;
  unoptimizedImages?: boolean;
}

export default function TraceYourRoute({
  heading,
  description,
  topRight,
  bottomRight,
  bottomLeft,
  className,
  unoptimizedImages = true,
}: TraceYourRouteProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const isExternalHref = (href: string): boolean => {
    return /^(https?:\/\/|\/\/|mailto:|tel:)/i.test(href);
  };

  const renderCard = (card: TyrCard, roundedCorner: "tr" | "br" | "bl") => {
    const node = (
      <MediaCard
        title={card.title}
        imageUrl={card.imageUrl}
        alt={card.alt}
        roundedCorner={roundedCorner}
        unoptimized={unoptimizedImages}
      />
    );
    if (!card.href) return node;
    return isExternalHref(card.href) ? (
      <a href={card.href} target="_blank" rel="noreferrer noopener" className="block">
        {node}
      </a>
    ) : (
      <Link href={card.href} className="block">
        {node}
      </Link>
    );
  };

  return (
    <section className={className} ref={sectionRef}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {/* Desktop grid: 2 filas x 2 columnas desiguales. Mobile: stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch overflow-hidden">
          {/* Columna izquierda arriba: texto */}
          <div className="lg:col-span-6 flex flex-col justify-center px-4 lg:px-8 lg:py-6">
            <div
              className={`transition-all duration-1200 ease-out ${inView ? "opacity-100" : "opacity-0"}`}
              style={{
                transitionDelay: "0ms",
                transform: inView ? "translate3d(0,0,0)" : "translate3d(-120%,0,0)",
              }}
            >
              <h2 className="!text-4xl md:!text-[56px] !font-bold text-verde-master-dark-500 leading-tight">
                {heading}
              </h2>
              {description && (
                <p className="mt-4 text-verde-master-dark-500 text-base lg:text-[20px] max-w-prose font-bold">
                  {description}
                </p>
              )}
            </div>
          </div>

          {/* Arriba derecha: tarjeta (esquina superior derecha redondeada) */}
          <div className="lg:col-span-6">
            <div
              className={`transition-all duration-1200 ease-out ${inView ? "opacity-100" : "opacity-0"}`}
              style={{
                transitionDelay: "540ms",
                transform: inView ? "translate3d(0,0,0)" : "translate3d(120%,0,0)",
              }}
            >
              {renderCard(topRight, "tr")}
            </div>
          </div>

          {/* Abajo izquierda: tarjeta (esquina inferior izquierda) */}
          <div className="lg:col-span-6">
            <div
              className={`transition-all duration-1200 ease-out ${inView ? "opacity-100" : "opacity-0"}`}
              style={{
                transitionDelay: "360ms",
                transform: inView ? "translate3d(0,0,0)" : "translate3d(0,80%,0)",
              }}
            >
              {renderCard(bottomLeft, "bl")}
            </div>
          </div>

          {/* Abajo derecha: tarjeta (esquina inferior derecha) */}
          <div className="lg:col-span-6">
            <div
              className={`transition-all duration-1200 ease-out ${inView ? "opacity-100" : "opacity-0"}`}
              style={{
                transitionDelay: "180ms",
                transform: inView ? "translate3d(0,0,0)" : "translate3d(150%,0,0)",
              }}
            >
              {renderCard(bottomRight, "br")}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
