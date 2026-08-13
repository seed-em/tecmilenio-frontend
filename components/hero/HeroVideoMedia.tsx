"use client";

import Image from "next/image";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import { useEffect, useRef, useState } from "react";

export function NativeVideo({ src, poster, isPlaying, onToggle }: { src: string; poster?: string; isPlaying: boolean; onToggle: () => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (isPlaying) {
      setHasStarted(true);
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [isPlaying]);
  return (
    <div className="w-full h-full relative">
      {poster && !hasStarted ? (
        <Image src={poster} alt="Video poster" fill priority fetchPriority="high" className="object-cover" sizes="(max-width: 920px) 100vw, 1440px" quality={90} />
      ) : null}
      <video ref={videoRef} src={src} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
      <button type="button" aria-label={isPlaying ? "Pausar video" : "Reproducir video"} onClick={onToggle} className="group absolute right-4 bottom-4 lg:right-10 lg:bottom-10 z-10 bg-blanco hover:bg-verde-master-medium-500 text-verde-master-dark-900 rounded-full w-12 h-12 flex items-center justify-center shadow-lg transition-all">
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
    </div>
  );
}
