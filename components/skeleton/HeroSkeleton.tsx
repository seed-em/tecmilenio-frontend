"use client";

export default function HeroSkeleton() {
  return (
    <section className="relative w-full lg:-mt-[72px]">
      <div className="w-full max-w-content mx-auto">
        <div className="relative w-full overflow-hidden h-[585px] lg:h-[672px]">
          <div className="absolute inset-0 skeleton-shimmer" />
          <div className="absolute inset-0 flex items-center justify-center">
          </div>
        </div>
      </div>
    </section>
  );
}
