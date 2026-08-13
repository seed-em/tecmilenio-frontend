"use client";

import Image from "next/image";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import React, { useEffect, useRef, useState } from "react";
import { Button, SafeHtml } from "./ui";
import ShareButton from "./ui/ShareButton";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export interface BannerProps {
  payload: CMSPayload;
}

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value as string;
  }
  return undefined;
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export default function Banner({ payload }: BannerProps) {
  const data = payload?.data || {};
  const titleHtml = getFirstValue(data.field_title) || "";
  const descHtml = getFirstValue(data.field_description) || "";
  const color1 = getFirstValue(data.field_bg_color_1) || "#00e284";
  const color2 = getFirstValue(data.field_bg_color_2) || "#00657c";

  const bgImageData = data.field_bg_image?.data;
  const firstKey = bgImageData ? Object.keys(bgImageData)[0] : undefined;
  const file = firstKey ? bgImageData[firstKey]?.file : undefined;
  const imageSrc = toAbsoluteUrl(file?.uri);
  const imageAlt = file?.alt || "Banner";

  // Process all links from field_banner_link in the order they come
  const linkDataArray = data.field_banner_link?.data || [];

  // Animation triggers
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const imageRootRef = useRef<HTMLDivElement | null>(null);
  const [imageInView, setImageInView] = useState(false);
  useEffect(() => {
    if (!rootRef.current || typeof window === 'undefined') return;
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
    if (!imageRootRef.current || typeof window === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setImageInView(true);
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(imageRootRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="w-full h-[890px] lg:h-[620px] px-0 lg:px-10 flex items-end max-w-content mx-auto">
      <div className="w-full max-w-content mx-auto">
        <div
          ref={rootRef}
          className={`relative h-[825px] lg:h-[514px] w-full rounded-tr-[32px] rounded-bl-[32px] lg:rounded-bl-[0px] transition-[opacity,transform] duration-[900ms] ease-out will-change-[opacity,transform] ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
          style={{ background: `linear-gradient(180deg, ${color1} 0%, ${color2} 100%)` }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 h-full gap-8">
            {/* Left content */}
            <div className="relative flex flex-col h-full px-4 pt-[113px] lg:p-8">
              {titleHtml && (
                <div className={`absolute left-0 top-0 -translate-y-1/2 bg-white rounded-br-[56px] pl-[32px] pr-[40px] py-3 lg:py-6 max-w-[95%] lg:max-w-[480px] transition-all duration-700 ease-out ${inView ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-20'}`}>
                  <SafeHtml
                    as="h4"
                    html={titleHtml}
                    className="text-3xl lg:text-5xl font-extrabold text-[#002320] leading-tight"
                    style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                  />
                </div>
              )}
              <div className="mt-auto lg:pt-6">
                {descHtml && (
                  <div className="inline-block rounded-md max-w-[422px]">
                    <SafeHtml
                      html={descHtml}
                      className="text-verde-master-dark-500 lg:text-white text-base lg:text-lg"
                      style={{ fontFamily: 'var(--font-mulish)', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                    />
                  </div>
                )}
              </div>
              {linkDataArray.length > 0 && (
                <div className="mt-6 flex flex-col flex-wrap items-center lg:items-start gap-6 lg:max-w-fit">
                  {linkDataArray.map((linkData: CMSPayload, index: number) => {
                    const isShareButton = linkData?.display_mode === 'link_compartir';
                    
                    if (isShareButton) {
                      const shareLabel = getFirstValue(linkData?.data?.field_label) || 'Compartir';
                      const shareLinks = linkData?.data?.field_child_link?.data?.map((link: CMSPayload) => ({
                        url: getFirstValue(link.data?.field_url) || '#',
                        network: getFirstValue(link.data?.field_icono) || ''
                      })) || [];
                      
                      return (
                        <ShareButton 
                          key={index}
                          label={shareLabel}
                          segment="banner"
                          size="medium"
                          networks={shareLinks}
                        />
                      );
                    }
                    
                    // Regular button
                    const btnText = getFirstValue(linkData?.data?.field_texto_de_link);
                    const btnHref = getFirstValue(linkData?.data?.field_url);
                    
                    if (!btnText) return null;
                    
                    return (
                      <Button
                        key={index}
                        variant="primary"
                        segment="banner"
                        href={btnHref}
                        iconRight={<ArrowForwardIcon style={{ fontSize: 18 }} />}
                      >
                        {btnText}
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>
            {/* Right image */}
            <div ref={imageRootRef} className="relative h-full overflow-hidden">
              {imageSrc && (
                <>
                  {/* Mobile: centered image with fixed height 520px */}
                  <div className="block lg:hidden lg:relative h-[520px]">
                    <Image
                      src={imageSrc}
                      alt={imageAlt}
                      fill
                      className={`object-center transition-transform duration-[1200ms] ease-out ${imageInView ? 'scale-104' : 'scale-[1.5]'}`}
                      sizes="100vw"
                    />
                  </div>
                  {/* Desktop: insets top/bottom 4.5px and right 102px */}
                  <div className="hidden lg:block absolute left-0" style={{ top: '4.5px', bottom: '0px', right: '102px' }}>
                    <Image
                      src={imageSrc}
                      alt={imageAlt}
                      fill
                      className={`object-contain object-right transition-transform duration-[1200ms] ease-out ${imageInView ? 'scale-100' : 'scale-[1.2]'}`}
                      sizes="(min-width:1024px) 50vw, 100vw"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
