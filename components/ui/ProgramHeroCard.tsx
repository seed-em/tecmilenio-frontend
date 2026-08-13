"use client";

import Image from "next/image";

export interface ProgramHeroCardProps {
  logoSrc?: string;
  logoAlt?: string;
  titleMain?: string; // e.g., "Ingeniería"
  titleRest?: string; // e.g., "en Desarrollo de Software"
  description?: string;
  // Optional color overrides coming from backend
  logoBgColor?: string;
  panelBgColor?: string;
  accentColor?: string; // color for titleMain
  descriptionBgColor?: string;
  descriptionTextColor?: string;
}

export default function ProgramHeroCard({
  logoSrc,
  logoAlt = "Tecmilenio",
  titleMain,
  titleRest,
  description,
  logoBgColor,
  panelBgColor,
  accentColor,
  descriptionBgColor,
  descriptionTextColor,
}: ProgramHeroCardProps) {
  const hasLogo = !!logoSrc;
  const hasTitle = !!(titleMain || titleRest);

  if (!hasLogo && !hasTitle && !description) return null;

  return (
    <div className="relative w-full lg:max-w-[638px] text-white">
      {/* Logo */}
      {hasLogo && (
        <div className="flex justify-end">
          <Image
            src={logoSrc}
            alt={logoAlt}
            width={227}
            height={64}
            className="bg-white px-[33px] py-4 rounded-tr-[32px]"
            style={logoBgColor ? { backgroundColor: logoBgColor } : undefined}
          />
        </div>
      )}
      <div className="overflow-hidden">
        {/* Panel principal oscuro */}
        {hasTitle && (
          <div
            className={`bg-verde-master-dark-500 p-4 md:p-7 rounded-tl-[32px] lg:rounded-tl-[56px]`}
            style={panelBgColor ? { backgroundColor: panelBgColor } : undefined}
          >
            <h3 className="!text-2xl md:!text-5xl">
              {titleMain ? <span style={accentColor ? { color: accentColor } : undefined}>{titleMain} </span> : null}
              {titleRest}
            </h3>
          </div>
        )}
        {/* Franja inferior clara con descripción */}
        {description && (
          <div 
          className="bg-verde-profesional-500 text-verde-master-dark-500 py-6 px-4 md:p-6 text-base lg:text-lg font-medium rounded-br-[32px] lg:rounded-br-[56px]"
          style={{ fontFamily: 'var(--font-mulish)', ...(descriptionBgColor ? { backgroundColor: descriptionBgColor } : {}), ...(descriptionTextColor ? { color: descriptionTextColor } : {}) }}
          >
            {description}
          </div>
        )}
      </div>
    </div>
  );
}
