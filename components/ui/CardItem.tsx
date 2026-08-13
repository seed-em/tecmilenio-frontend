"use client";

import React from "react";
import Image from "next/image";
import SafeHtml from "@/components/ui/SafeHtml";

export interface CardItemProps {
  imageSrc?: string;
  imageAlt?: string;
  title?: string;
  descriptionHtml?: string;
  color1?: string;
  color2?: string;
  index: number;
  size?: "big" | "medium" | "small";
}

const sizeConfig = {
  big: {
    cardClasses: "max-w-[280px] lg:max-w-[383px] w-full",
    imageClasses: "h-[200px] lg:h-[366px]",
  },
  medium: {
    cardClasses: "max-w-[280px] lg:max-w-[383px] w-full",
    imageClasses: "h-[200px] lg:h-[252px]",
  },
  small: {
    cardClasses: "max-w-[280px] lg:max-w-[383px] w-full",
    imageClasses: "h-[200px] lg:h-[216px]",
  },
};

export default function CardItem({
  imageSrc,
  imageAlt,
  title,
  descriptionHtml,
  color1,
  color2,
  index,
  size = "medium",
}: CardItemProps) {
  // Alternate pattern: even indices have image on top, odd have image on bottom
  const isEven = index % 2 === 0;
  const imageOnTop = isEven;

  // Color sólido alternado: color1 para pares, color2 para impares
  const backgroundColor = isEven 
    ? (color1 || "#e3f7d9")
    : (color2 || color1 || "#e3f7d9");

  // Border radius pattern: even cards rounded top-left & bottom-left, odd cards rounded top-right & bottom-right
  const borderRadius = isEven ? "56px 0 56px 0" : "0 56px 0 56px";

  // Ensure size is valid, fallback to "medium" if undefined or invalid
  const validSize = size && (size === "small" || size === "medium" || size === "big") ? size : "medium";
  const config = sizeConfig[validSize];

  const imageSection = imageSrc ? (
    <div className={`relative w-full ${config.imageClasses}`}>
      <Image
        src={imageSrc}
        alt={imageAlt || title || "Card image"}
        fill
        className={`${config.imageClasses} object-cover`}
        sizes="(max-width: 1023px) 280px, 383px"
      />
    </div>
  ) : null;

  // Content alignment: even cards use flex-start (top), odd cards use flex-end (bottom)
  const contentAlignment = descriptionHtml ? "justify-start" : "justify-end";
  
  // Size-specific styles
  const paddingClasses = size === "small" 
    ? "p-4 lg:p-6" 
    : "p-6 lg:px-6 lg:py-7";
  
  const titleClasses = size === "small"
    ? "text-lg lg:text-xl font-bold text-verde-master-dark-500 mb-3 lg:mb-4"
    : isEven 
      ? "text-xl lg:text-2xl font-bold text-verde-master-dark-500 mb-4 lg:mb-12"
      : "text-xl lg:text-2xl font-bold text-verde-master-dark-500 mb-4 lg:mb-[32px]";
  
  const descriptionClasses = size === "small"
    ? "prose max-w-none text-base lg:text-lg text-verde-master-dark-500 leading-relaxed"
    : "prose max-w-none text-base lg:text-lg text-verde-master-dark-500 leading-relaxed";

  const contentSection = (
    <div className={`${paddingClasses} flex flex-col flex-grow ${contentAlignment}`}>
      {title && (
        <h6 className={titleClasses}>
          {title}
        </h6>
      )}
      {descriptionHtml && (
        <SafeHtml
          as="div"
          className={descriptionClasses}
          style={{ fontFamily: "var(--font-mulish)" }}
          html={descriptionHtml}
        />
      )}
    </div>
  );

  return (
    <div
      className={`overflow-hidden flex flex-col ${config.cardClasses}`}
      style={{
        backgroundColor,
        borderRadius,
      }}
    >
      {imageOnTop ? (
        <>
          {imageSection}
          {contentSection}
        </>
      ) : (
        <>
          {contentSection}
          {imageSection}
        </>
      )}
    </div>
  );
}
