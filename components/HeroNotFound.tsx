"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Button, SafeHtml } from "./ui";
import { getIcon } from "@/utils/icons";

export interface HeroNotFoundProps {
  backText?: string;
  backAriaLabel?: string;
  backIconName?: string;
  title?: string;
  descriptionHtml?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  primaryCtaIconName?: string;
  imageSrc?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
}

export default function HeroNotFound({
  backText,
  backAriaLabel,
  backIconName,
  title,
  descriptionHtml,
  primaryCtaText,
  primaryCtaHref,
  primaryCtaIconName,
  imageSrc,
  imageAlt,
  imageWidth,
  imageHeight,
}: HeroNotFoundProps) {
  const router = useRouter();
  const pathname = usePathname();
  const BackIcon = getIcon(backIconName || "arrow-back");
  const ForwardIcon = getIcon(primaryCtaIconName || "arrow-forward");
  const resolvedTitle = (title || "Error 404").trim() || "Error 404";
  const resolvedBackText = (backText || "Regresar").trim() || "Regresar";
  const resolvedBackAriaLabel = (backAriaLabel || resolvedBackText).trim() || resolvedBackText;
  const resolvedCtaText = (primaryCtaText || "Ir a Inicio").trim() || "Ir a Inicio";
  const resolvedCtaHref = (primaryCtaHref || "/").trim() || "/";
  const resolvedImageSrc = (imageSrc || "/imagotipos/tecmilenio/tecmilenio2.svg").trim() || "/imagotipos/tecmilenio/tecmilenio2.svg";
  const resolvedImageAlt = (imageAlt || "Ilustración").trim() || "Ilustración";
  const resolvedImageWidth = typeof imageWidth === "number" && Number.isFinite(imageWidth) ? imageWidth : 420;
  const resolvedImageHeight = typeof imageHeight === "number" && Number.isFinite(imageHeight) ? imageHeight : 360;

  const handleBack = () => {
    const seg = (pathname?.split("/")[1] || "").toLowerCase();
    const homePath = seg === "en" ? "/en" : "/es";

    const storedPrevPath = (() => {
      try {
        const v = sessionStorage.getItem("tm-prev-path");
        return typeof v === "string" && v.trim().length > 0 ? v : null;
      } catch {
        return null;
      }
    })();

    const hasHistory = (() => {
      try {
        const idx = (window.history.state as { idx?: number } | null)?.idx;
        return typeof idx === "number" && idx > 0;
      } catch {
        return false;
      }
    })();

    const referrerIsInternal = (() => {
      try {
        const ref = document.referrer;
        if (!ref) return null;
        const refOrigin = new URL(ref).origin;
        return refOrigin === window.location.origin;
      } catch {
        return null;
      }
    })();

    if (referrerIsInternal === false) {
      router.push(homePath);
      return;
    }

    if (storedPrevPath) {
      router.push(storedPrevPath);
      return;
    }

    if (hasHistory) {
      router.back();
      return;
    }

    router.push(homePath);
  };
  return (
    <main>
      {/* Section 1: encabezado 404 */}
      <section className="w-full">
        <div className="w-full max-w-content mx-auto px-4 lg:px-10 py-4 lg:py-6 mb-6">
          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="flex-1 w-full lg:w-1/2 gap-6 flex flex-col items-start">
              <Button
                variant="secondary"
                focus="secondary-b"
                segment="error"
                size="small"
                onClick={handleBack}
                aria-label={resolvedBackAriaLabel}
                iconRight={<BackIcon style={{ fontSize: 24 }} />}
                textClassName="!text-base px-5 py-3 !shadow-none"
                iconCircleClassName="w-8 h-8 border border-verde-master-medium-500 border-2 p-5.5"
              >
                {resolvedBackText}
              </Button>

              <h1 className="text-verde-master-medium-500 font-extrabold leading-tight">
                {resolvedTitle}
              </h1>
              {descriptionHtml ? (
                <SafeHtml
                  as="div"
                  className="text-verde-master-medium-500 text-[32px] md:text-[48px] font-bold leading-tight"
                  html={descriptionHtml}
                />
              ) : (
                <p className="text-verde-master-medium-500 text-[32px] md:text-[48px] mb-6 leading-tight">
                  Lo sentimos. No encontramos la página que buscas.
                </p>
              )}

              <div className="flex items-center gap-4">
                <Button segment="postgraduates" variant="primary" href={resolvedCtaHref} iconRight={<ForwardIcon style={{ fontSize: 18 }} />}>
                  {resolvedCtaText}
                </Button>
              </div>
            </div>

            <div className="flex-1 w-full lg:w-1/2 flex items-center justify-center">
              <Image
                src={resolvedImageSrc}
                alt={resolvedImageAlt}
                width={resolvedImageWidth}
                height={resolvedImageHeight}
                className="w-full h-auto max-w-[588px] max-h-[402px] object-contain"
                priority
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
