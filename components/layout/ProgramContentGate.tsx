"use client";

import { ReactNode } from "react";

export interface ProgramContentGateProps {
  title: string;
  lang?: "en" | "es";
  children?: ReactNode;
}

export default function ProgramContentGate({ children }: ProgramContentGateProps) {
  return <>{children}</>;
}
