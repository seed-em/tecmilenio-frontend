"use client";

export default function FooterSkeleton() {
  return (
    <footer className="w-full bg-verde-master-medium-500 text-blanco">
      <div className="w-full max-w-content mx-auto px-4 md:px-10 py-8 md:py-12 relative">
        {/* Logo */}
        <div className="hidden lg:block mb-12">
          <div className="h-10 w-[203px] skeleton-shimmer rounded" />
        </div>

        {/* Desktop layout */}
        <div className="hidden lg:flex gap-12">
          <div className="flex flex-col gap-6 flex-1">
            <div className="flex items-center gap-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-6 w-6 skeleton-shimmer rounded-full" />
              ))}
            </div>
            <div className="space-y-4">
              <div className="h-4 w-48 skeleton-shimmer rounded" />
              <div className="h-5 w-44 skeleton-shimmer rounded" />
              <div className="h-4 w-40 skeleton-shimmer rounded" />
              <div className="space-y-2 pt-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-4 w-56 skeleton-shimmer rounded" />
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-12 flex-1 border-l border-verde-master-bright-600 pl-12">
            {[0,1].map((col) => (
              <div key={col}>
                <div className="h-5 w-40 skeleton-shimmer rounded mb-6" />
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-4 w-48 skeleton-shimmer rounded" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile layout */}
        <div className="lg:hidden space-y-8">
          <div className="h-8 w-40 skeleton-shimmer rounded" />
          <div className="flex items-center gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-6 w-6 skeleton-shimmer rounded-full" />
            ))}
          </div>
          <div className="space-y-2 pt-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-4 w-56 skeleton-shimmer rounded" />
            ))}
          </div>
          <div className="border-t border-verde-master-bright-600 pt-3">
            {[0,1].map((col) => (
              <div key={col} className="mb-4">
                <div className="h-5 w-40 skeleton-shimmer rounded mb-3" />
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-4 w-56 skeleton-shimmer rounded" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
