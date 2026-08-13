"use client";

import { ReactNode } from "react";

interface VerticalStackProps {
  children: ReactNode;
  className?: string;
}

// Aplica separación vertical de 48px (12) solo en desktop
export default function VerticalStack({ children, className = "" }: VerticalStackProps) {
  return <section className={`flex flex-col space-y-12 pb-12 ${className}`}>{children}</section>;
}
