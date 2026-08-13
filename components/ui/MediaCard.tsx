"use client";

import Image from "next/image";

export type Corner = "tl" | "tr" | "bl" | "br" | null;

export interface MediaCardProps {
  title: string;
  imageUrl: string;
  alt?: string;
  /** Esquina única a redondear */
  roundedCorner?: Corner;
  /** Altura responsive: mobile 200px, desktop 300px */
  className?: string;
  unoptimized?: boolean;
}

export default function MediaCard({
  title,
  imageUrl,
  alt,
  roundedCorner = null,
  className = "",
}: MediaCardProps) {
  const cornerClass = roundedCorner
    ? roundedCorner === "tl"
      ? "rounded-tl-[32px] lg:rounded-tl-[56px]"
      : roundedCorner === "tr"
      ? "rounded-tr-[32px] lg:rounded-tr-[56px]"
      : roundedCorner === "bl"
      ? "lg:rounded-bl-[56px]"
      : "rounded-bl-[32px] lg:rounded-br-[56px] lg:rounded-bl-[0px]"
    : "rounded-none";

  return (
    <div className={`relative w-full h-[200px] lg:h-[300px] overflow-hidden ${cornerClass} ${className}`}>
      <Image
        src={imageUrl}
        alt={alt || title}
        fill
        className="object-cover"
        sizes="(min-width:1024px) 588px, 100vw"
      />
      <div className="absolute top-2 right-6 flex items-center lg:h-[58px]">
        <span className="text-white font-bold leading-none text-[32px] md:text-5xl">
          {title}
        </span>
      </div>
    </div>
  );
}
