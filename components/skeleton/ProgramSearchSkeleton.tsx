"use client";

export default function ProgramSearchSkeleton() {
  return (
    <div className="mb-8">
      {/* 3 filas × 4 columnas */}
      {Array.from({ length: 3 }).map((_, rowIndex) => (
        <div
          key={`skeleton-row-${rowIndex}`}
          className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10 px-12 py-14 border-t-4 border-verde-master-dark-500"
        >
          {Array.from({ length: 4 }).map((_, colIndex) => (
            <div key={`skeleton-${rowIndex}-${colIndex}`}>
              {/* Título skeleton */}
              <div className="h-7 w-full skeleton-shimmer rounded mb-3" />
              {/* Descripción skeleton - 4 líneas */}
              <div className="space-y-2">
                <div className="h-4 w-full skeleton-shimmer rounded" />
                <div className="h-4 w-5/6 skeleton-shimmer rounded" />
                <div className="h-4 w-4/6 skeleton-shimmer rounded" />
                <div className="h-4 w-3/6 skeleton-shimmer rounded" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
