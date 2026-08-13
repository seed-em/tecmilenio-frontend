"use client";

export default function AnchorMenuSkeleton() {
  return (
    <section className="w-full">
      {/* Tabs sticky placeholder */}
      <div className="sticky top-[72px] z-40 mb-12">
        <div className="w-full max-w-content mx-auto">
          <div className="w-fit max-w-full lg:rounded-br-[32px] bg-[#E6E7E8] lg:px-10 h-16">
            <div className="relative flex items-stretch gap-2 overflow-x-auto scrollbar-hide px-4 py-0 lg:px-0">
              {/* Active-like tab */}
              <div className="cursor-default snap-start w-fit px-[26px] py-4 bg-white border-b-4 border-verde-master-dark-500 rounded-none">
                <div className="h-5 w-[220px] skeleton-shimmer rounded" />
              </div>
              {/* Other tabs */}
              <div className="cursor-default snap-start w-fit px-[26px] py-4 bg-[#E6E7E8] border-b-4 border-transparent rounded-none">
                <div className="h-5 w-[200px] skeleton-shimmer rounded" />
              </div>
              <div className="cursor-default snap-start w-fit px-[26px] py-4 bg-[#E6E7E8] border-b-4 border-transparent rounded-none">
                <div className="h-5 w-[240px] skeleton-shimmer rounded" />
              </div>
              <div className="cursor-default snap-start w-fit px-[26px] py-4 bg-[#E6E7E8] border-b-4 border-transparent rounded-none">
                <div className="h-5 w-[180px] skeleton-shimmer rounded" />
              </div>
              <div className="cursor-default snap-start w-fit px-[26px] py-4 bg-[#E6E7E8] border-b-4 border-transparent rounded-none">
                <div className="h-5 w-[260px] skeleton-shimmer rounded" />
              </div>
            </div>
            <div className="hidden lg:block" />
          </div>
        </div>
      </div>

      {/* Sections placeholder */}
      <div className="w-full max-w-content mx-auto py-0 mb-[64px] overflow-hidden">
        <div className="px-0 lg:px-10">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="mb-12 last:mb-0">
              {/* Accordion items skeleton */}
              <div className="mt-6 divide-y divide-tono-grises-50 border border-tono-grises-50 rounded">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="p-4 lg:p-6">
                    <div className="h-5 w-72 rounded skeleton-shimmer mb-3" />
                    <div className="space-y-2">
                      <div className="h-4 w-full rounded skeleton-shimmer" />
                      <div className="h-4 w-5/6 rounded skeleton-shimmer" />
                      <div className="h-4 w-2/3 rounded skeleton-shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
