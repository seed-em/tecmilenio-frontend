"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { ColumnsScroller, type ColumnItem } from "@/components/ui";
import SafeHtml from "@/components/ui/SafeHtml";

export type CarouselItem = {
  id: string;
  imageSrc: string;
  imageAlt?: string;
  title?: string;
  descriptionHtml?: string;
  redirectUrl?: string;
};

export interface CarouselProps {
  title?: string;
  descriptionHtml?: string;
  items: CarouselItem[];
  className?: string;
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function isAbsoluteUrl(url: string) {
  return /^https?:\/\//i.test(url);
}

function getSiteHost(): string | null {
  if (typeof window !== "undefined" && window.location?.host) return window.location.host;
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (!env) return null;
  try {
    return new URL(env).host;
  } catch {
    return null;
  }
}

function getInternalHrefIfSameDomain(url: string): string | null {
  if (!isAbsoluteUrl(url)) return null;
  const siteHost = getSiteHost();
  if (!siteHost) return null;
  try {
    const u = new URL(url);
    if (u.host !== siteHost) return null;
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return null;
  }
}

const logoImgClass = "object-contain transition-[filter] duration-300 ease-in-out grayscale group-hover:grayscale-0";

function CarouselCard({ it, variant }: { it: CarouselItem; variant: "mobile" | "desktop" }) {
  const isMobile = variant === "mobile";
  const imageWidth = isMobile ? "w-[230px]" : "w-[284px]";
  const titleClassName = isMobile
    ? "mt-2 font-bold text-verde-master-dark-500"
    : "mt-2 text-verde-master-dark-500";
  const descClassName = isMobile
    ? "mt-2 text-verde-master-dark-500 [&_p]:m-0"
    : "mt-4 text-lg text-verde-master-dark-500 [&_p]:m-0";
  const hasLink = !!it.redirectUrl;

  const content = (
    <div className={`flex flex-col items-center text-center ${hasLink ? (isMobile ? "cursor-pointer" : "") : "group"}`.trim()}>
      <div className={`relative ${imageWidth} h-[100px]`}>
        <Image src={it.imageSrc} alt={it.imageAlt || ""} fill className={logoImgClass} />
      </div>
      {it.title ? (
        <h6 className={titleClassName} style={{ fontFamily: "var(--font-mulish)" }}>
          {it.title}
        </h6>
      ) : null}
      {it.descriptionHtml ? (
        <SafeHtml
          as="div"
          className={descClassName}
          style={{ fontFamily: "var(--font-mulish)" }}
          html={it.descriptionHtml}
        />
      ) : null}
    </div>
  );

  if (!it.redirectUrl) return content;

  if (isAbsoluteUrl(it.redirectUrl)) {
    const internalHref = getInternalHrefIfSameDomain(it.redirectUrl);
    return internalHref ? (
      <Link href={internalHref} className="block group">
        {content}
      </Link>
    ) : (
      <a
        href={it.redirectUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block group"
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={it.redirectUrl} className="block group">
      {content}
    </Link>
  );
}

export default function Carousel({ title, descriptionHtml, items, className }: CarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);

  const updateButtons = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setIsScrollable(max > 2);
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft < max - 2);
  };

  useEffect(() => {
    updateButtons();
    const el = scrollerRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);

    return () => {
      el.removeEventListener("scroll", updateButtons);
      window.removeEventListener("resize", updateButtons);
    };
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => updateButtons());
    return () => window.cancelAnimationFrame(raf);
  }, [items]);

  const scrollByOneCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const first = el.querySelector<HTMLElement>("[data-carousel-card]");
    const cardWidth = first?.offsetWidth ?? 320;
    const gap = 32;
    el.scrollBy({ left: dir * (cardWidth + gap), behavior: "smooth" });
  };

  const mobileColumns: ColumnItem[] = useMemo(
    () =>
      items.map((it) => ({
        react: <CarouselCard it={it} variant="mobile" />,
      })),
    [items]
  );

  if (!items || items.length === 0) return null;

  return (
    <section className={classNames("w-full", className)} id="carousel">
      <div className="w-full max-w-content mx-auto lg:px-10">
        <div className="flex flex-col">
          {title ? (
            <h2 className="max-w-[690px] w-full font-extrabold leading-[1.05] px-4 lg:px-8 py-6 text-verde-master-dark-500">
              {title}
            </h2>
          ) : null}

          {descriptionHtml ? (
            <SafeHtml
              as="div"
              className="prose max-w-[690px] w-full text-base lg:text-lg text-verde-master-dark-500 font-normal [&_p]:m-0 px-4 lg:px-8 py-4"
              style={{ fontFamily: "var(--font-mulish)" }}
              html={descriptionHtml}
            />
          ) : null}

          <div className="relative">
            <div className="hidden lg:block">
              <div className="relative">
                <div
                  ref={scrollerRef}
                  className="overflow-x-auto scrollbar-hide scroll-smooth mx-20"
                  style={{ scrollSnapType: "x mandatory" }}
                >
                  <div className="flex gap-6 pr-8">
                    {items.map((it) => (
                      <div
                        key={it.id}
                        data-carousel-card
                        className={classNames("flex-none w-[300px] p-2", it.redirectUrl ? "cursor-pointer" : undefined)}
                        style={{ scrollSnapAlign: "start" }}
                      >
                        <CarouselCard it={it} variant="desktop" />
                      </div>
                    ))}
                  </div>
                </div>

                {isScrollable ? (
                  <>
                    <button
                      type="button"
                      onClick={() => scrollByOneCard(-1)}
                      disabled={!canPrev}
                      aria-label="Anterior"
                      className={classNames(
                        "absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all",
                        canPrev
                          ? "border-verde-master-dark-500 text-verde-master-dark-500 hover:bg-verde-master-dark-500 hover:text-blanco"
                          : "border-tono-grises-100 text-tono-grises-100 cursor-not-allowed"
                      )}
                    >
                      <ArrowBackIcon className="text-xl" />
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollByOneCard(1)}
                      disabled={!canNext}
                      aria-label="Siguiente"
                      className={classNames(
                        "absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center transition-all",
                        canNext
                          ? "bg-verde-master-medium-500 text-blanco hover:bg-verde-master-medium-500"
                          : "bg-tono-grises-100 text-tono-grises-200 cursor-not-allowed"
                      )}
                    >
                      <ArrowForwardIcon className="text-xl" />
                    </button>
                  </>
                ) : null}
              </div>
            </div>

            <div className="lg:hidden">
              <ColumnsScroller
                columns={mobileColumns}
                mobileScrollMinColumns={1}
                scrollerGapClassName="gap-4"
                scrollerItemMinWidthClassName="min-w-[246px] p-2"
                styleComponent="pl-4"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
