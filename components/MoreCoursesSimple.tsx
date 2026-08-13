"use client";

import React from "react";
import { isRecord, UnknownRecord } from "@/helpers/cmsRecords";
import { MoreCoursesContent } from "./MoreCourses";

export default function MoreCoursesSimple({ className = "", payload }: { className?: string; payload?: unknown }) {
  const payloadObj = isRecord(payload) ? (payload as UnknownRecord) : undefined;
  const data = payloadObj && isRecord(payloadObj.data) ? (payloadObj.data as UnknownRecord) : undefined;

  return <MoreCoursesContent className={className} data={data} simple />;
}
