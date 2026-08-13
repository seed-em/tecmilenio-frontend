"use client";

import Link from "next/link";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ArrowRightIcon  from "@mui/icons-material/ArrowRight";

export interface CalendarItem {
  label: string;
  sublabel?: string;
  href?: string;
  iconName?: string;
}

export interface CalendarProps {
  items: CalendarItem[];
  className?: string; // por si se necesita ajustar márgenes desde el padre
  bgColor?: string;
}

export default function Calendar({ items, className, bgColor }: CalendarProps) {
  if (!items || items.length === 0) return null;
  const isExternalHref = (href: string): boolean => {
    return /^(https?:\/\/|\/\/|mailto:|tel:)/i.test(href);
  };
  return (
    <div className={className}>
      <div className="flex justify-end">
        <div
          className="w-full m-0 px-4 lg:px-10 py-2 pl-4 min-h-[60px] h-auto bg-verde-master-medium-500 text-blanco rounded-bl-[32px] lg:max-w-fit"
          style={bgColor ? { backgroundColor: bgColor } : undefined}
        >
          {/* Desktop: fila, Mobile: scroll-x */}
          <div className="flex gap-8 items-center overflow-x-auto lg:overflow-visible scrollbar-hide snap-x snap-mandatory">
            {items.map((item, idx) => {
              const isCalendar = /calendario/i.test(item.label) || /calendar/i.test(item.iconName || "") || /calendar/i.test(item.label);
              const showCalendarIcon = Boolean(item.iconName) || isCalendar;
              const labelClass = idx === 0 && !isCalendar ? "font-normal" : "font-bold";
              const Content = (
                <>
                  <div className="inline-flex items-center gap-2 h-[24px]">
                    {showCalendarIcon && (
                      (item.iconName ? <CalendarTodayOutlinedIcon style={{ fontSize: 24 }} /> : <CalendarMonthIcon style={{ fontSize: 24 }} />)
                    )}
                    <span className={`whitespace-nowrap text-sm lg:text-base ${labelClass}`}>{item.label}</span>
                    {idx === 0 && !isCalendar && (
                      <ArrowRightIcon className="text-blanco ml-2" style={{ fontSize: 20 }} />
                    )}
                  </div>
                  {item.sublabel && (
                    <span className="text-white whitespace-nowrap text-sm lg:text-base">{item.sublabel}</span>
                  )}
                </>
              );
              return (
                <div
                  key={idx}
                  className={`min-w-max snap-start ${isCalendar ? "lg:ml-auto h-[24px]" : ""}`}
                  style={{ fontFamily: 'var(--font-mulish)' }}
                >
                  {item.href ? (
                    isExternalHref(item.href) ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group flex flex-col items-center gap-0 leading-tight"
                      >
                        {Content}
                      </a>
                    ) : (
                      <Link href={item.href} className="group flex flex-col items-center gap-0 leading-tight">
                        {Content}
                      </Link>
                    )
                  ) : (
                    <div className="flex flex-col items-center gap-0 leading-tight w-full">
                      {Content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
