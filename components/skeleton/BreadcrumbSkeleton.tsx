"use client";

export default function BreadcrumbSkeleton({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`w-full ${className}`.trim()}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10 py-4 lg:py-6">
        <div className="overflow-x-auto lg:overflow-x-visible scrollbar-hide">
          <div className="flex items-center gap-2 flex-nowrap min-w-max">
            <div className="h-4 w-16 rounded skeleton-shimmer" />
            <div className="h-5 w-5 rounded-full skeleton-shimmer" />
            <div className="h-4 w-28 rounded skeleton-shimmer" />
            <div className="h-5 w-5 rounded-full skeleton-shimmer" />
            <div className="h-4 w-32 rounded skeleton-shimmer" />
          </div>
        </div>
      </div>
    </nav>
  );
}
