"use client";

import React, { useRef, useState, useEffect } from "react";
import { Button, SafeHtml } from "@/components/ui";
import getIcon from "@/utils/icons";

export interface EmbeddedFormProps {
  title?: string;
  descriptionHtml?: string;
  buttonText?: string;
  buttonHref?: string;
  buttonIconName?: string;
  formUrl?: string;
  className?: string;
}

const DEFAULT_HEIGHT = 1000;

export default function EmbeddedForm({
  title,
  descriptionHtml,
  buttonText,
  buttonHref,
  buttonIconName,
  formUrl,
  className = "",
}: EmbeddedFormProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeHeight, setIframeHeight] = useState(DEFAULT_HEIGHT);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const d = event.data;
      const h =
        typeof d === "number" ? d
        : typeof d?.height === "number" ? d.height
        : typeof d?.frameHeight === "number" ? d.frameHeight
        : null;
      if (h && h > 100) setIframeHeight(h);
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const handleIframeLoad = () => {
    try {
      const doc =
        iframeRef.current?.contentDocument ??
        iframeRef.current?.contentWindow?.document;
      if (doc?.body?.scrollHeight) setIframeHeight(doc.body.scrollHeight);
    } catch {
      // cross-origin — rely on postMessage or DEFAULT_HEIGHT
    }
  };

  if (!formUrl && !title && !descriptionHtml) return null;

  const hasHeader = !!(title || descriptionHtml);
  const ButtonIcon = buttonIconName ? getIcon(buttonIconName) : null;

  return (
    <section className={`w-full ${className}`}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {hasHeader && (
          <div className="bg-verde-profesional-300 rounded-tl-[32px] lg:rounded-tl-[56px] px-4 py-6 lg:pb-12 lg:px-[102px]">
            {title && (
              <h3 className="text-verde-master-dark-500 py-4 lg:py-6">{title}</h3>
            )}
            {descriptionHtml && (
              <SafeHtml
                as="div"
                className="text-verde-master-dark-500 text-base lg:text-lg mb-4 lg:mb-8 [&_p]:m-0"
                style={{ fontFamily: "var(--font-mulish)" }}
                html={descriptionHtml}
              />
            )}
            {buttonText && buttonHref && (
              <Button
                href={buttonHref}
                variant="primary"
                segment="professional"
                size="medium"
                iconRight={ButtonIcon ? <ButtonIcon style={{ fontSize: 24 }} /> : undefined}
                iconCircleClassName="w-12 h-12"
              >
                {buttonText}
              </Button>
            )}
          </div>
        )}

        {formUrl && (
          <div className={`bg-verde-profesional-100 px-4 py-6 lg:px-[102px] ${!hasHeader ? "rounded-tr-[32px] lg:rounded-tr-[56px]" : ""}`}>
            <iframe
              ref={iframeRef}
              src={formUrl}
              className="w-full border-0 block"
              style={{ height: iframeHeight, overflow: "hidden" }}
              loading="lazy"
              title="Formulario de contacto"
              onLoad={handleIframeLoad}
              scrolling="no"
            />
          </div>
        )}
      </div>
    </section>
  );
}
