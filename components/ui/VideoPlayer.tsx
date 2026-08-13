"use client";

import Image from "next/image";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import { useEffect, useRef } from "react";
import { getYouTubeId } from "@/components/hero/utils";

// Utilidades para YouTube
function toYouTubeEmbedUrl(url: string, showControls: boolean = false): string {
  const id = getYouTubeId(url);
  if (!id) return url;

  const base = `https://www.youtube.com/embed/${id}`;
  const params = new URLSearchParams();

  if (showControls) {
    // Con controles nativos
    params.set("controls", "1");
    params.set("modestbranding", "1");
    params.set("rel", "0");
  } else {
    // Sin controles (modo automático)
    params.set("autoplay", "1");
    params.set("mute", "1");
    params.set("controls", "0");
    params.set("modestbranding", "1");
    params.set("rel", "0");
    params.set("loop", "1");
    params.set("playlist", id);
  }

  return `${base}?${params.toString()}`;
}

function isYouTubeUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be");
  } catch {
    return false;
  }
}

function useNativeVideoControl(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  isPlaying: boolean,
  isYouTube: boolean
) {
  useEffect(() => {
    if (isYouTube) return;

    const v = videoRef.current;
    if (!v) return;

    if (isPlaying) {
      v.play().catch(() => {});
      return;
    }

    v.pause();
    v.currentTime = 0;
  }, [isPlaying, isYouTube, videoRef]);
}

function getButtonPositionClass(controlsPosition: VideoPlayerProps["controlsPosition"], buttonVariant: VideoPlayerProps["buttonVariant"]): string {
  if (controlsPosition === "center") return "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2";
  if (buttonVariant === "slider") return "left-6 bottom-6 lg:left-8 lg:bottom-8";
  return "right-4 bottom-4 lg:right-10 lg:bottom-10";
}

function getButtonStyleClass(buttonVariant: VideoPlayerProps["buttonVariant"]): string {
  return buttonVariant === "slider"
    ? "group bg-verde-master-bright-500 hover:bg-white hover:text-verde-master-dark-500 text-verde-master-dark-900 w-12 h-12"
    : "group bg-blanco hover:bg-verde-master-medium-500 text-verde-master-dark-900 w-12 h-12";
}

interface PlayControlIconProps {
  buttonVariant: VideoPlayerProps["buttonVariant"];
  isPlaying: boolean;
}

function PlayControlIcon({ buttonVariant, isPlaying }: PlayControlIconProps) {
  if (buttonVariant === "slider") {
    return (
      <span className="border-[2px] border-verde-master-dark-900 rounded-full p-1 flex items-center justify-center">
        {isPlaying ? (
          <StopIcon className="text-2xl lg:text-3xl" />
        ) : (
          <PlayArrowIcon className="text-2xl lg:text-3xl" />
        )}
      </span>
    );
  }

  return (
    <span className="border-2 border-verde-master-medium-500 group-hover:border-verde-master-bright-500 rounded-full p-1 flex items-center justify-center transition-colors">
      {isPlaying ? (
        <StopIcon className="text-xl" />
      ) : (
        <PlayArrowIcon className="text-xl" />
      )}
    </span>
  );
}

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  isPlaying: boolean;
  onToggle: () => void;
  className?: string;
  controlsPosition?: "bottom-right" | "center";
  objectFit?: "cover" | "contain";
  buttonVariant?: "default" | "slider"; // Nueva variante para sliders
  showNativeControls?: boolean; // Mostrar controles nativos en lugar del botón personalizado
}

export default function VideoPlayer({
  src,
  poster,
  isPlaying,
  onToggle,
  className = "",
  controlsPosition = "bottom-right",
  objectFit = "cover",
  buttonVariant = "default",
  showNativeControls = false,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isYouTube = isYouTubeUrl(src);
  const youtubeId = isYouTube ? getYouTubeId(src) : null;
  const youtubeThumbnail = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : undefined;

  useNativeVideoControl(videoRef, isPlaying, isYouTube);

  const buttonPositionClass = getButtonPositionClass(controlsPosition, buttonVariant);
  const buttonStyles = getButtonStyleClass(buttonVariant);

  return (
    <div className={`w-full h-full relative ${className}`}>
      {/* Poster/Thumbnail: solo si NO hay controles nativos y NO está reproduciendo */}
      {!showNativeControls && !isPlaying && (
        <>
          {poster ? (
            <Image
              src={poster}
              alt="Video poster"
              fill
              priority
              fetchPriority="high"
              className={`object-${objectFit}`}
              sizes="(max-width: 920px) 100vw, 1440px"
              quality={90}
            />
          ) : (
            youtubeThumbnail && (
              <Image
                src={youtubeThumbnail}
                alt="YouTube thumbnail"
                fill
                priority
                fetchPriority="high"
                className={`object-${objectFit}`}
                sizes="(max-width: 920px) 100vw, 1440px"
              />
            )
          )}
        </>
      )}
      
      {/* YouTube iframe o Video nativo */}
      {(showNativeControls || isPlaying) && (
        <>
          {isYouTube ? (
            <iframe
              className="absolute lg:rounded-bl-[56px] rounded-bl-[32px] inset-0 w-full h-full"
              src={toYouTubeEmbedUrl(src, showNativeControls)}
              title="YouTube video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video
              ref={videoRef}
              src={src}
              className={`absolute lg:rounded-bl-[56px] rounded-bl-[32px] inset-0 w-full h-full object-${objectFit} opacity-100 z-[1]`}
              playsInline
              muted={!showNativeControls}
              loop={!showNativeControls}
              controls={showNativeControls}
              autoPlay={!showNativeControls}
            />
          )}
        </>
      )}
      
      {/* Botón de control: solo si NO hay controles nativos */}
      {!showNativeControls && (
        <button
          type="button"
          aria-label={isPlaying ? "Detener video" : "Reproducir video"}
          onClick={onToggle}
          className={`cursor-pointer absolute ${buttonPositionClass} z-10 ${buttonStyles} rounded-full flex items-center justify-center shadow-lg transition-all`}
        >
          <PlayControlIcon buttonVariant={buttonVariant} isPlaying={isPlaying} />
        </button>
      )}
    </div>
  );
}
