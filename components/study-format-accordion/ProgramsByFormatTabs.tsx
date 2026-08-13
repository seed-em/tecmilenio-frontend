"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowForward } from "@mui/icons-material";
import Tabs from "@/components/ui/Tabs";
import { distanceKm, useStoredUserLocationCoords, type LatLng } from "@/hooks/useUserLocation";
import {
  asFiniteNumber,
  asNonEmptyString,
  asRecord,
  asString,
  getFieldData,
  getFirstValue,
  parseWeight,
} from "@/helpers/cmsRecords";
import { getSegmentBgColor500 } from "@/helpers/segmentColors";

export type ProgramsByFormatRow = {
  data?: {
    title?: { data?: Array<{ value?: string }> };
    field_offer_type?: { data?: Array<{ name?: string; tid?: string | number; field_weight?: string | number }> };
  };
  full_url?: string;
  field_location?: Array<{ field_lat?: number; field_lng?: number }>;
};

type OfferTab = {
  id: string;
  label: string;
  inactiveBg?: string;
  items: Array<{ title: string; href: string; d?: number | null }>;
};

type TabItem = { title: string; href: string; d: number | null };

type TabGroup = {
  id: string;
  label: string;
  colorKey: string | undefined;
  weight: number;
  items: TabItem[];
};

const getNearestDistance = (userCoords: LatLng | null, locationsRaw: unknown): number | null => {
  if (!userCoords) return null;
  const locations = Array.isArray(locationsRaw) ? locationsRaw : [];
  if (locations.length === 0) return null;

  let best = Number.POSITIVE_INFINITY;
  locations.forEach((loc) => {
    const rec = asRecord(loc);
    const lat = asFiniteNumber(rec?.field_lat);
    const lng = asFiniteNumber(rec?.field_lng);
    if (lat === undefined || lng === undefined) return;
    best = Math.min(best, distanceKm(userCoords, { latitude: lat, longitude: lng }));
  });

  return Number.isFinite(best) ? best : null;
};

const byTitle = (a: TabItem, b: TabItem) =>
  a.title.localeCompare(b.title, "es", { sensitivity: "base" });

const hasDistance = (item: TabItem): boolean => asFiniteNumber(item.d) !== undefined;

const sortTabItems = (items: TabItem[], userCoords: LatLng | null): TabItem[] => {
  const list = items.slice();
  if (!userCoords) return list.sort((a, b) => a.title.localeCompare(b.title));

  const withCoords = list.filter(hasDistance);
  const withoutCoords = list.filter((x) => !hasDistance(x));

  withCoords.sort((a, b) => {
    const ad = a.d as number;
    const bd = b.d as number;
    return ad !== bd ? ad - bd : byTitle(a, b);
  });
  withoutCoords.sort(byTitle);

  return [...withCoords, ...withoutCoords];
};

const addRowToGroups = (
  groups: Map<string, TabGroup>,
  row: ProgramsByFormatRow,
  userCoords: LatLng | null
): void => {
  const rowRec = asRecord(row);
  const rowData = asRecord(rowRec?.data);

  const title = getFirstValue(rowData?.title) || "";
  const href = asNonEmptyString(rowRec?.full_url) ?? "";
  if (!title || !href) return;

  const programType0 = asRecord(getFieldData(rowData, "field_program_type")[0]);
  const programTypeLabel = asNonEmptyString(programType0?.name);
  if (!programTypeLabel) return;

  const tid = programType0?.tid;
  const programTypeId =
    typeof tid === "string" || typeof tid === "number" ? String(tid) : programTypeLabel;

  const offer0 = asRecord(getFieldData(rowData, "field_offer_type")[0]);
  const offerLabel = asString(offer0?.name);
  const offerWeight = parseWeight(offer0?.field_weight);

  const group: TabGroup = groups.get(programTypeId) ?? {
    id: programTypeId,
    label: programTypeLabel,
    colorKey: offerLabel,
    weight: offerWeight,
    items: [],
  };

  group.items.push({ title, href, d: getNearestDistance(userCoords, rowRec?.field_location) });
  group.weight = Math.min(group.weight, offerWeight);
  group.colorKey ??= offerLabel;
  groups.set(programTypeId, group);
};

const FALLBACK_TAB: OfferTab = {
  id: "programas",
  label: "Programas",
  inactiveBg: undefined,
  items: [],
};

const buildOfferTabs = (
  viewResult: ProgramsByFormatRow[] | undefined,
  userCoords: LatLng | null
): OfferTab[] => {
  const groups = new Map<string, TabGroup>();
  (viewResult || []).forEach((row) => addRowToGroups(groups, row, userCoords));

  const list: OfferTab[] = Array.from(groups.values())
    .sort((a, b) => (a.weight !== b.weight ? a.weight - b.weight : a.label.localeCompare(b.label)))
    .map((g) => ({
      id: g.id,
      label: g.label,
      inactiveBg: getSegmentBgColor500(g.colorKey),
      items: sortTabItems(g.items, userCoords),
    }));

  return list.length === 0 ? [FALLBACK_TAB] : list;
};

export default function ProgramsByFormatTabs({
  viewResult,
}: {
  viewResult: ProgramsByFormatRow[];
}) {
  const userCoords = useStoredUserLocationCoords();

  const tabs = useMemo<OfferTab[]>(
    () => buildOfferTabs(viewResult, userCoords),
    [userCoords, viewResult]
  );

  const [activeId, setActiveId] = useState<string>(tabs[0]?.id || "");

  const activeItems = useMemo(() => {
    return tabs.find((t) => t.id === activeId)?.items ?? tabs[0]?.items ?? [];
  }, [tabs, activeId]);

  const dedupedActiveItems = useMemo(() => {
    const seen = new Set<string>();
    const out: typeof activeItems = [];
    activeItems.forEach((it) => {
      const href = String(it.href || "").trim();
      if (!href) return;
      if (seen.has(href)) return;
      seen.add(href);
      out.push(it);
    });
    return out;
  }, [activeItems]);

  if (!tabs.length) return null;

  return (
    <div className="w-full">
      <Tabs
        variant="accordion"
        items={tabs.map((t) => ({ id: t.id, label: t.label }))}
        activeId={activeId}
        onChange={setActiveId}
        getItemInactiveBackgroundColor={(item) => tabs.find((t) => t.id === item.id)?.inactiveBg}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-6 mt-6">
        {dedupedActiveItems.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className="inline-flex items-center gap-2 text-verde-master-dark-500 font-bold hover:text-verde-master-medium-500"
          >
            {it.title}
            <ArrowForward fontSize="small" />
          </Link>
        ))}
      </div>
    </div>
  );
}
