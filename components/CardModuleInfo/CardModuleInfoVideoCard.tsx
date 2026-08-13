"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export interface CardModuleInfoVideoCardProps {
  payload: CMSPayload;
}

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value as string;
  }
  return undefined;
};

export default function CardModuleInfoVideoCard({ payload }: CardModuleInfoVideoCardProps) {
  const data = useMemo(() => payload?.data || {}, [payload]);

  const titleText = getFirstValue(data.field_title_card) || "";

  const videoUrl: string | undefined = useMemo(() => {
    const raw = data.field_video?.data;
    if (!raw || typeof raw !== "object") return undefined;
    const firstKey = Object.keys(raw)[0];
    if (!firstKey) return undefined;
    const first = raw[firstKey];
    const url = typeof first?.video_url === "string" ? first.video_url : undefined;
    return url;
  }, [data]);

  const youtubeId = useMemo(() => {
    if (!videoUrl) return null;
    try {
      const u = new URL(videoUrl);
      if (u.hostname.includes("youtu.be")) return u.pathname.slice(1) || null;
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const parts = u.pathname.split("/");
      const idx = parts.indexOf("embed");
      if (idx !== -1 && parts[idx + 1]) return parts[idx + 1];
      return null;
    } catch {
      return null;
    }
  }, [videoUrl]);

  const thumbnailSrc = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : undefined;

  const embedUrl = useMemo(() => {
    if (!youtubeId) return undefined;
    const base = `https://www.youtube.com/embed/${youtubeId}`;
    const params = new URLSearchParams({
      autoplay: "1",
      controls: "1",
      rel: "0",
      modestbranding: "1",
      playsinline: "1",
      loop: "1",
      playlist: youtubeId,
    });
    return `${base}?${params.toString()}`;
  }, [youtubeId]);

  const [hasStarted, setHasStarted] = useState(false);

  if (!titleText && !videoUrl) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {titleText ? (
          <h2 className="px-0 lg:px-8 py-4 lg:py-6 font-extrabold text-verde-master-dark-500 max-w-[996px] w-full">{titleText}</h2>
        ) : null}

        {videoUrl ? (
          <div>
            <div className="relative w-full h-[194px] lg:h-[600px] overflow-hidden rounded-bl-[56px]">
              {!hasStarted && thumbnailSrc ? (
                <Image
                  src={thumbnailSrc}
                  alt={titleText || "Video thumbnail"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 1200px"
                />
              ) : null}

              {hasStarted && embedUrl ? (
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={embedUrl}
                  title={titleText || "Video"}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : null}

              {!hasStarted ? (
                <button
                  type="button"
                  aria-label="Reproducir video"
                  onClick={() => setHasStarted(true)}
                  className="cursor-pointer absolute left-6 bottom-6 lg:left-8 lg:bottom-8 z-10 bg-white hover:bg-white hover:text-verde-master-dark-500 text-verde-master-dark-900 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all"
                >
                  <span className="border-[2px] border-verde-master-medium-500 rounded-full flex items-center justify-center">
                    <PlayArrowIcon className="text-2xl lg:text-3xl" />
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
