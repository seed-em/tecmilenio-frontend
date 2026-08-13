"use client";

import { useEffect, useRef } from "react";
import CloseIcon from "@mui/icons-material/Close";

function getTargetOriginFromUrl(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return "https://www.youtube.com";
  }
}

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
}

export default function VideoModal({ isOpen, onClose, videoUrl }: VideoModalProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen && iframeRef.current) {
      const iframe = iframeRef.current;
      if (iframe.contentWindow) {
        const targetOrigin = getTargetOriginFromUrl(iframe.src);
        iframe.contentWindow.postMessage(
          JSON.stringify({
            event: "command",
            func: "pauseVideo",
            args: [],
          }),
          targetOrigin
        );
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const embedUrl = (() => {
    const isYouTube = videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be");
    if (!isYouTube) return videoUrl;

    const id = getYouTubeId(videoUrl);
    if (!id) return videoUrl;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const qs = new URLSearchParams({
      autoplay: "1",
      enablejsapi: "1",
      rel: "0",
      modestbranding: "1",
      playsinline: "1",
      loop: "1",
    });
    if (id) qs.set("playlist", id);
    if (origin) qs.set("origin", origin);
    return `https://www.youtube.com/embed/${id}?${qs.toString()}`;
  })();

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-0 lg:p-4"
      style={{ background: "rgba(0, 0, 0, 0.80)" }}
      onClick={onClose}
    >
      {/* Close button - top right corner of screen */}
      <button
        type="button"
        aria-label="Cerrar modal"
        onClick={onClose}
        className="cursor-pointer fixed top-4 right-4 z-[60] bg-blanco hover:bg-verde-master-medium-500 text-verde-master-medium-500 hover:text-blanco rounded-full w-10 h-10 flex items-center justify-center shadow-lg transition-all"
      >
        <CloseIcon className="text-2xl" />
      </button>

      <div
        className="relative w-full max-w-[1024px] bg-negro rounded-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >

        <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
          <iframe
            ref={iframeRef}
            className="absolute inset-0 w-full h-full"
            src={embedUrl}
            title="Video testimonial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

function getYouTubeId(url: string): string {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : "";
}
