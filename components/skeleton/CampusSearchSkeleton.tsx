"use client";

export default function CampusSearchSkeleton() {
  return (
    <div className="mb-8">
      <div className="lg:hidden flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={`skeleton-mobile-${index}`} className="bg-white rounded-tr-[56px] overflow-hidden max-w-[384px]">
            <div className="h-[201px] w-full skeleton-shimmer" />
            <div className="p-4 flex flex-col h-[364px]">
              <div className="flex-1 overflow-hidden">
                <div className="h-6 w-full skeleton-shimmer rounded-[8px] mb-4" />
                <div className="h-6 w-4/5 skeleton-shimmer rounded" />
                <div className="mt-4 space-y-2">
                  <div className="h-5 w-5/6 skeleton-shimmer rounded" />
                  <div className="h-5 w-full skeleton-shimmer rounded" />
                </div>
              </div>
              <div className="pt-6 flex justify-end">
                <div className="flex items-center gap-0">
                  <div className="h-12 w-[220px] skeleton-shimmer rounded-full" />
                  <div className="h-12 w-12 skeleton-shimmer rounded-full" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden lg:flex flex-col gap-6">
        {Array.from({ length: 2 }).map((_, rowIndex) => (
          <div key={`skeleton-row-${rowIndex}`} className="grid grid-cols-3 gap-6 max-w-max mx-auto">
            {Array.from({ length: 3 }).map((_, colIndex) => (
              <div key={`skeleton-desktop-${rowIndex}-${colIndex}`} className="bg-white rounded-tr-[56px] overflow-hidden max-w-[384px]">
                <div className="h-[216px] w-full skeleton-shimmer" />
                <div className="p-8 flex flex-col h-[364px]">
                  <div className="flex-1 overflow-hidden">
                    <div className="h-6 w-full skeleton-shimmer rounded-[8px] mb-4" />
                    <div className="h-6 w-4/5 skeleton-shimmer rounded" />
                    <div className="mt-4 space-y-2">
                      <div className="h-5 w-5/6 skeleton-shimmer rounded" />
                      <div className="h-5 w-full skeleton-shimmer rounded" />
                    </div>
                  </div>
                  <div className="pt-6 flex justify-end">
                    <div className="flex items-center gap-0">
                      <div className="h-12 w-[220px] skeleton-shimmer rounded-full" />
                      <div className="h-12 w-12 skeleton-shimmer rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
