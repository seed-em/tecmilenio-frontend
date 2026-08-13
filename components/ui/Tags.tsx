"use client";

import React from "react";
import type { ButtonSegment } from "./Button";

export interface TagsProps {
  items: string[];
  segment?: ButtonSegment;
  className?: string;
  itemClassName?: string;
  size?: "sm" | "md"; // simple sizing for now
}

export default function Tags({ items, segment = "default", className    , itemClassName, size = "md" }: TagsProps) {
  if (!items || items.length === 0) return null;

  const sizeClasses = size === "sm"
    ? "px-4 py-1.5 text-sm"
    : "px-4 py-2.5 text-base";

  // For now, fixed style per design: white pill with dark green text
  const baseItem = [
    "inline-flex items-center rounded-[20px]",
    "bg-white text-verde-master-medium-500",
    "font-medium",
    sizeClasses,
    itemClassName,
  ].filter(Boolean).join(" ");

  return (
    <div className={["flex flex-wrap gap-4", className].filter(Boolean).join(" ")}> 
      {items.map((label, i) => (
        <span key={i} data-segment={segment} className={baseItem} style={{ fontFamily: 'var(--font-mulish)' }}>{label}</span>
      ))}
    </div>
  );
}
