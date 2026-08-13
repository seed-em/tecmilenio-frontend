"use client";

export default function HeaderBarSkeleton() {
  return (
    <header className="w-full sticky top-0 z-50">
      <div className="hidden lg:block bg-verde-master-dark-500">
        <div className="w-full max-w-content mx-auto h-14 flex items-center justify-between px-4 lg:px-10">
          <div className="flex gap-4">
            <div className="h-3 w-24 skeleton-shimmer rounded" />
            <div className="h-3 w-20 skeleton-shimmer rounded" />
            <div className="h-3 w-28 skeleton-shimmer rounded" />
          </div>
          <div className="h-6 w-40 skeleton-shimmer rounded" />
        </div>
      </div>
      <div className="bg-verde-master-dark-500 lg:bg-[rgba(0,35,32,0.5)] lg:backdrop-blur-[12px]">
        <div className="w-full max-w-content mx-auto h-[72px] flex items-center justify-between gap-4 px-4 lg:px-10">
          <div className="h-8 w-[203px] skeleton-shimmer rounded" />
          <div className="hidden lg:flex items-center gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-6 w-20 skeleton-shimmer rounded" />
            ))}
          </div>
          <div className="hidden lg:flex items-center gap-3">
            <div className="h-9 w-28 bg-verde-master-bright-500/50 rounded" />
          </div>
        </div>
      </div>
    </header>
  );
}
