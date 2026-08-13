"use client";

import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import Image from "next/image";
import { toYouTubeEmbedUrl, getYouTubeId } from "./utils";
import { useEffect, useMemo, useRef, useState } from "react";

function getTargetOriginFromUrl(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return "https://www.youtube.com";
  }
}

export default function HeroYouTubeMedia({
  url,
  h1Text,
  isPlaying,
  onToggle,
}: {
  url: string;
  poster?: string;
  h1Text?: string;
  isPlaying: boolean;
  onToggle: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Siempre iniciar muteado
  
  const youtubeId = getYouTubeId(url);
  const thumbnail = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : undefined;
  const embedUrl = useMemo(() => {
    const base = toYouTubeEmbedUrl(url);
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const joiner = base.includes("?") ? "&" : "?";
    const qs = new URLSearchParams({ 
      enablejsapi: "1",
      autoplay: "1",
      mute: "1", // Requerido para autoplay en Chrome/Firefox
      playsinline: "1",
      rel: "0",
      loop: "1",
      controls: "0",
      modestbranding: "1",
      disablekb: "1",
      iv_load_policy: "3",
    });
    // YouTube requires playlist=VIDEO_ID for loop to work on embeds
    if (youtubeId) qs.set("playlist", youtubeId);
    if (origin) qs.set("origin", origin);
    return `${base}${joiner}${qs.toString()}`;
  }, [url, youtubeId]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Marcar que el video ha iniciado cuando isPlaying es true
  useEffect(() => {
    if (isPlaying) {
      setHasStarted(true);
    }
  }, [isPlaying]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow || !mounted) return;

    const targetOrigin = getTargetOriginFromUrl(iframe.src || embedUrl);

    const command = isPlaying ? "playVideo" : "pauseVideo";
    
    const message = JSON.stringify({
      event: "command",
      func: command,
      args: [],
    });
    
    iframe.contentWindow.postMessage(message, targetOrigin);
    setTimeout(() => {
      if (iframe.contentWindow) iframe.contentWindow.postMessage(message, targetOrigin);
    }, 150);
  }, [embedUrl, isPlaying, mounted]);

  // Manejar cambios de mute/unmute
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow || !mounted) return;

    const targetOrigin = getTargetOriginFromUrl(iframe.src || embedUrl);
    
    const message = JSON.stringify({
      event: "command",
      func: isMuted ? "mute" : "unMute",
      args: [],
    });
    iframe.contentWindow.postMessage(message, targetOrigin);
    
    // Guardar estado en localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('hero-video-muted', String(isMuted));
    }
  }, [embedUrl, isMuted, mounted]);

  // Detectar si es mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
  const shouldShowIframe = mounted && (!isMobile || hasStarted);
  const shouldShowThumbnail = thumbnail && (!isPlaying || (isMobile && !hasStarted));

  return (
    <div className="w-full h-full relative">
      {h1Text ? <h1 className="sr-only">{h1Text}</h1> : null}
      {/* Thumbnail - mostrar cuando el video no está reproduciendo */}
      {mounted && shouldShowThumbnail && (
        <Image
          src={thumbnail}
          alt="Video thumbnail"
          fill
          priority
          className="object-cover"
          sizes="100vw"
          fetchPriority="high"
        />
      )}

      {/* Iframe - desktop siempre, mobile solo después de iniciar */}
      {shouldShowIframe && (
        <iframe
          ref={iframeRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          src={embedUrl}
          title="YouTube video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      )}
      
      {/* Controls container - left side */}
      {mounted && (
        <div className="absolute left-4 bottom-4 lg:left-10 lg:bottom-10 z-10 flex gap-3">
        {/* Play/Pause button */}
        <button
          type="button"
          aria-label={isPlaying ? "Pausar video" : "Reproducir video"}
          onClick={onToggle}
          className="group cursor-pointer bg-blanco hover:bg-verde-master-medium-500 text-verde-master-medium-500 hover:text-verde-master-bright-500 rounded-full w-12 h-12 flex items-center justify-center shadow-lg transition-all"
        >
          {isPlaying ? (
            <span className="border-2 border-verde-master-medium-500 group-hover:border-verde-master-bright-500 rounded-full p-1 flex items-center justify-center transition-colors">
              <PauseIcon className="text-xl" />
            </span>
          ) : (
            <span className="border-2 border-verde-master-medium-500 group-hover:border-verde-master-bright-500 rounded-full p-1 flex items-center justify-center transition-colors">
              <PlayArrowIcon className="text-xl" />
            </span>
          )}
        </button>
        
        {/* Mute/Unmute button */}
        <button
          type="button"
          aria-label={isMuted ? "Activar sonido" : "Silenciar"}
          onClick={() => setIsMuted(!isMuted)}
          className="group cursor-pointer bg-blanco hover:bg-verde-master-medium-500 text-verde-master-medium-500 hover:text-verde-master-bright-500 rounded-full w-12 h-12 flex items-center justify-center shadow-lg transition-all"
        >
          <span className="border-2 border-verde-master-medium-500 group-hover:border-verde-master-bright-500 rounded-full p-1 flex items-center justify-center transition-colors">
            {isMuted ? <VolumeOffIcon className="text-xl" /> : <VolumeUpIcon className="text-xl" />}
          </span>
        </button>
        </div>
      )}
    </div>
  );
}
