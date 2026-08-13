"use client";

import React from "react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SkipPreviousIcon from "@mui/icons-material/SkipPrevious";
import SkipNextIcon from "@mui/icons-material/SkipNext";

export interface PaginatorProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  showMoreIndicator?: boolean; // Mostrar "..." arriba cuando hay más resultados
  tone?: "dark" | "light";
}

export default function Paginator({
  currentPage,
  totalPages,
  onPageChange,
  className = "",
  showMoreIndicator = false,
  tone = "dark",
}: PaginatorProps) {
  // Generar array de números de página a mostrar (máximo 4 números visibles)
  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    const maxVisible = 4; // Máximo de números visibles

    if (totalPages <= maxVisible) {
      // Mostrar todas las páginas si son 4 o menos
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Mostrar página actual y vecinos (total 4 números)
      // Calcular rango centrado en la página actual
      let start = Math.max(1, currentPage - 1);
      const end = Math.min(totalPages, start + maxVisible - 1);
      
      // Ajustar si estamos cerca del final
      if (end - start < maxVisible - 1) {
        start = Math.max(1, end - maxVisible + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();
  
  // Calcular posición central para los "..." cuando showMoreIndicator es true
  const middleIndex = Math.floor(pageNumbers.length / 2);

  const iconButtonClass =
    tone === "light"
      ? "w-8 h-8 flex items-center justify-center text-blanco hover:text-blanco disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      : "w-8 h-8 flex items-center justify-center text-verde-master-dark-500 hover:text-verde-master-medium-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors";

  const ellipsisClass = tone === "light"
    ? "w-8 h-8 flex items-center justify-center text-blanco"
    : "w-8 h-8 flex items-center justify-center text-verde-master-dark-500";

  const activePageClass = "bg-verde-master-bright-600 text-verde-master-dark-500";
  const inactivePageClass = tone === "light"
    ? "text-blanco hover:bg-blanco/20 hover:text-blanco"
    : "text-verde-master-dark-500 hover:bg-verde-master-bright-500 hover:text-verde-master-dark-500";

  return (
    <nav
      aria-label="Paginación"
      className={`flex items-center justify-center gap-1 ${className}`}
    >
      {/* Botón: Primera página */}
      <button
        type="button"
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
        aria-label="Primera página"
        className={`cursor-pointer ${iconButtonClass}`}
      >
        <SkipPreviousIcon className="text-xl" />
      </button>

      {/* Botón: Página anterior */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Página anterior"
        className={`cursor-pointer ${iconButtonClass}`}
      >
        <ChevronLeftIcon className="text-xl" />
      </button>

      {/* Números de página con indicador "..." en el medio si showMoreIndicator */}
      {pageNumbers.map((page, index) => {
        // Insertar "..." ANTES de este elemento si es la posición central Y hay 5 o más páginas
        const shouldShowIndicatorBefore = showMoreIndicator && totalPages >= 5 && index === middleIndex;
        
        if (page === "...") {
          return (
            <span
              key={`ellipsis-${index}`}
              className={ellipsisClass}
            >
              ...
            </span>
          );
        }

        const pageNum = page as number;
        const isActive = pageNum === currentPage;

        return (
          <React.Fragment key={`page-fragment-${pageNum}`}>
            {shouldShowIndicatorBefore && (
              <span className={ellipsisClass} style={{ fontFamily: 'var(--font-mulish)' }}>
                ...
              </span>
            )}
            <button
              type="button"
              onClick={() => onPageChange(pageNum)}
              aria-label={`Página ${pageNum}`}
              aria-current={isActive ? "page" : undefined}
              className={`
                cursor-pointer w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-all
                ${
                  isActive
                    ? activePageClass
                    : inactivePageClass
                }
              `}
            >
              {pageNum}
            </button>
          </React.Fragment>
        );
      })}

      {/* Botón: Página siguiente */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Página siguiente"
        className={`cursor-pointer ${iconButtonClass}`}
      >
        <ChevronRightIcon className="text-xl" />
      </button>

      {/* Botón: Última página */}
      <button
        type="button"
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
        aria-label="Última página"
        className={`cursor-pointer ${iconButtonClass}`}
      >
        <SkipNextIcon className="text-xl" />
      </button>
    </nav>
  );
}
