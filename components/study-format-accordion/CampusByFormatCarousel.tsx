"use client";

import Image from "next/image";
import { useMemo } from "react";
import ColumnsScroller, { type ColumnItem } from "@/components/ui/ColumnsScroller";
import { Button } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { distanceKm, useStoredUserLocationCoords, type LatLng } from "@/hooks/useUserLocation";
import { asFiniteNumber, asRecord, asString, getFirstValue } from "@/helpers/cmsRecords";

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return base ? `${base}${path}` : path;
};

export type CampusCarouselRow = {
  data?: {
    title?: { data?: Array<{ value?: string }> };
    field_campus_image?: { data?: Record<string, unknown> };
  };
  full_url?: string;
  field_location?: { field_lat?: number; field_lng?: number };
};

const getRowTitle = (row: CampusCarouselRow): string =>
  getFirstValue(asRecord(asRecord(row)?.data)?.title) || "";

const getRowHref = (row: CampusCarouselRow): string => asString(asRecord(row)?.full_url) ?? "";

const getRowCoords = (row: CampusCarouselRow): LatLng | null => {
  const loc = asRecord(asRecord(row)?.field_location);
  const latitude = asFiniteNumber(loc?.field_lat);
  const longitude = asFiniteNumber(loc?.field_lng);
  if (latitude === undefined || longitude === undefined) return null;
  return { latitude, longitude };
};

const getRowImage = (row: CampusCarouselRow): { src?: string; alt: string } => {
  const imgData = asRecord(asRecord(asRecord(asRecord(row)?.data)?.field_campus_image)?.data);
  const firstKey = imgData ? Object.keys(imgData)[0] : undefined;
  const file = asRecord(asRecord(firstKey ? imgData?.[firstKey] : undefined)?.file);
  return {
    src: toAbsoluteUrl(asString(file?.uri)),
    alt: asString(file?.alt) ?? "",
  };
};

const byTitle = (a: { title: string }, b: { title: string }) =>
  a.title.localeCompare(b.title, "es", { sensitivity: "base" });

const sortRowsByProximity = (
  rows: CampusCarouselRow[],
  userCoords: LatLng | null
): CampusCarouselRow[] => {
  if (!userCoords) return rows.slice();

  const withCoords: Array<{ row: CampusCarouselRow; d: number; title: string }> = [];
  const withoutCoords: Array<{ row: CampusCarouselRow; title: string }> = [];

  rows.forEach((row) => {
    const title = getRowTitle(row);
    const coords = getRowCoords(row);
    if (!coords) {
      withoutCoords.push({ row, title });
      return;
    }
    withCoords.push({ row, title, d: distanceKm(userCoords, coords) });
  });

  withCoords.sort((a, b) => (a.d !== b.d ? a.d - b.d : byTitle(a, b)));
  withoutCoords.sort(byTitle);

  return [...withCoords, ...withoutCoords].map((x) => x.row);
};

function CampusCard({
  title,
  href,
  image,
  ctaText,
  Icon,
}: {
  title: string;
  href: string;
  image: { src?: string; alt: string };
  ctaText: string;
  Icon: React.ElementType | null;
}) {
  return (
    <div className="w-full max-w-[282px] flex flex-col min-h-[320px]">
      {image.src ? (
        <div className="relative w-full h-[158px] rounded-tr-[56px] overflow-hidden">
          <Image
            src={image.src}
            alt={image.alt || title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 280px, 320px"
          />
        </div>
      ) : null}

      <div className="m-6 flex flex-col flex-1">
        <h6 className="text-verde-master-dark-500 font-bold line-clamp-2 min-h-[50px] lg:min-h-[60px]">
          {title}
        </h6>
        {href && ctaText ? (
          <div className="mt-auto pt-4 flex justify-end">
            <Button
              href={href}
              segment="professional"
              variant="primary"
              size="small"
              iconRight={Icon ? <Icon style={{ fontSize: 24 }} /> : undefined}
              className="!px-0 !py-0"
              textClassName="!px-5 !py-3 whitespace-nowrap !text-base"
              iconCircleClassName="w-12 h-12"
            >
              {ctaText}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function CampusByFormatCarousel({
  viewResult,
  cta,
}: {
  viewResult: CampusCarouselRow[];
  cta?: { text?: string; iconName?: string };
}) {
  const userCoords = useStoredUserLocationCoords();

  const columns = useMemo<ColumnItem[]>(() => {
    const ctaText = (cta?.text || "").trim();
    const Icon = cta?.iconName ? getIcon(cta.iconName) : null;

    const rawRows = Array.isArray(viewResult) ? viewResult : [];

    return sortRowsByProximity(rawRows, userCoords)
      .map((row) => ({ row, title: getRowTitle(row) }))
      .filter(({ title }) => Boolean(title))
      .map(
        ({ row, title }) =>
          ({
            react: (
              <CampusCard
                title={title}
                href={getRowHref(row)}
                image={getRowImage(row)}
                ctaText={ctaText}
                Icon={Icon}
              />
            ),
          }) as ColumnItem
      );
  }, [cta?.iconName, cta?.text, userCoords, viewResult]);

  if (!columns.length) return null;

  return (
    <div className="w-full">
      <ColumnsScroller
        columns={columns}
        mobileScrollMinColumns={2}
        scrollerItemMinWidthClassName="min-w-[282px]"
        scrollerItemMinWidthSmClassName="sm:min-w-[282px]"
        scrollerItemDesktopWidthClassName="lg:w-[282px] lg:flex-none"
        scrollerGapClassName="gap-6"
        className="!pl-0"
      />
    </div>
  );
}
