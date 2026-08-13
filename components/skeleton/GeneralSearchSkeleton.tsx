"use client";

export default function GeneralSearchSkeleton({
  rows = 6,
  includeFilters = false,
}: {
  rows?: number;
  includeFilters?: boolean;
}) {
  return (
    <div className={includeFilters ? "grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-6 lg:gap-10 items-start" : "flex flex-col"}>
      {includeFilters ? (
        <div className="hidden lg:block">
          <div className="bg-verde-master-dark-500 rounded-br-[32px] lg:rounded-br-[56px] px-4 lg:px-10 py-6 lg:py-12 pt-0">
            <div className="h-6 w-24 skeleton-shimmer rounded mb-6" />
            <div className="flex flex-col gap-4 w-full max-w-full lg:max-w-[360px]">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div key={`general-search-filters-skeleton-${idx}`} className="h-12 w-full skeleton-shimmer rounded-[8px]" />
              ))}
            </div>
            <div className="mt-6 h-5 w-40 skeleton-shimmer rounded" />
          </div>
        </div>
      ) : null}

      <div className="flex flex-col">
        <div className="h-6 w-56 skeleton-shimmer rounded my-6" />
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={`general-search-skeleton-${idx}`} className="py-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <div className="h-5 w-24 skeleton-shimmer rounded-full" />
              <div className="h-5 w-16 skeleton-shimmer rounded-full" />
            </div>
            <div className="h-7 w-3/4 skeleton-shimmer rounded mb-3" />
            <div className="space-y-2">
              <div className="h-4 w-full skeleton-shimmer rounded" />
              <div className="h-4 w-5/6 skeleton-shimmer rounded" />
              <div className="h-4 w-4/6 skeleton-shimmer rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
