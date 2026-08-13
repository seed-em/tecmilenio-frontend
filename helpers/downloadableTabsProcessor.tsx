import React from "react";
import CardModuleInfoDownloadableTabs, {
  DownloadableTab,
  DownloadableTabLink,
} from "@/components/CardModuleInfo/CardModuleInfoDownloadableTabs";
import { getFirstValue } from "@/helpers/cmsRecords";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

const getFirstEntityFile = (field: CMSPayload): { uri?: string; fileName?: string } | undefined => {
  const data = field?.data;
  if (!data || typeof data !== "object") return undefined;
  const firstKey = Object.keys(data)[0];
  const file = firstKey ? (data as Record<string, CMSPayload>)[firstKey]?.file : undefined;
  if (!file || typeof file !== "object") return undefined;
  return {
    uri: typeof file.uri === "string" ? file.uri : undefined,
    fileName: typeof file.file_name === "string" ? file.file_name : undefined,
  };
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export function renderDownloadableTabs(entry: CMSPayload, idx: number): React.ReactNode | null {
  if (!entry) return null;

  const f = entry.data || {};
  const title = getFirstValue(f.field_title_section);
  const iconName = getFirstValue(f.field_icono);

  const viewResult = Array.isArray(entry.view_result) ? entry.view_result : [];

  // Group items by field_descargable_type (tid) preserving insertion order
  const tabOrder: string[] = [];
  const tabLabels: Record<string, string> = {};
  const tabLinks: Record<string, DownloadableTabLink[]> = {};

  viewResult.forEach((item: CMSPayload, i: number) => {
    const d = item?.data || {};
    const text = getFirstValue(d.title);
    if (!text) return;

    const fileInfo = getFirstEntityFile(d.field_download_file);
    const absoluteHref = toAbsoluteUrl(fileInfo?.uri);
    if (!absoluteHref) return;
    const nameQuery = fileInfo?.fileName ? `&name=${encodeURIComponent(fileInfo.fileName)}` : "";
    const href = `/api/download?url=${encodeURIComponent(absoluteHref)}${nameQuery}`;

    const typeArr = Array.isArray(d.field_descargable_type?.data) ? d.field_descargable_type.data : [];
    const typeEntry = typeArr[0] || {};
    const tid = typeof typeEntry.tid === "string" || typeof typeEntry.tid === "number"
      ? String(typeEntry.tid)
      : `untagged-${i}`;
    const name = typeof typeEntry.name === "string" ? typeEntry.name : "";

    if (!tabOrder.includes(tid)) {
      tabOrder.push(tid);
      tabLabels[tid] = name || "Descargas";
      tabLinks[tid] = [];
    }

    tabLinks[tid].push({
      key: `${tid}-${i}`,
      text,
      href,
      fileName: fileInfo?.fileName,
    });
  });

  const tabs: DownloadableTab[] = tabOrder.map((tid) => ({
    id: tid,
    label: tabLabels[tid],
    links: tabLinks[tid],
  }));

  if (!tabs.length) return null;

  return (
    <CardModuleInfoDownloadableTabs
      key={entry.id ?? `downloadable-tabs-${idx}`}
      title={title}
      iconName={iconName}
      tabs={tabs}
    />
  );
}
