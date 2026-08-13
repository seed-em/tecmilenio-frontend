"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Paginator, Button, MultiSelect, type MultiSelectOption } from "./ui";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ProgramSearchSkeleton from "./skeleton/ProgramSearchSkeleton";
import { getCampus, type Campus } from "@/services/programSearch/campus";
import { getProgramas, type ProgramsResponse } from "@/services/programSearch/programas";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { distanceKm, useStoredUserLocationCoords } from "@/hooks/useUserLocation";

export interface ProgramSearchProps {
  lang?: "es" | "en";
  className?: string;
  title?: string;
  campusPlaceholder?: string;
  schoolPlaceholder?: string;
  schoolDisabledText?: string;
  searchButtonText?: string;
  searchingText?: string;
  noResultsText?: string;
  pageText?: string;
  ofText?: string;
}

const getDefaultCopy = (lang: "es" | "en") => {
  if (lang === "en") {
    return {
      title: "Filter by Campus, School and Career",
      campusPlaceholder: "Choose campus",
      schoolPlaceholder: "All schools",
      schoolDisabled: "Select a campus first",
      searchButton: "Search program",
      searching: "Searching...",
      noResults: "No programs found.",
      page: "Page",
      of: "of",
    };
  }

  return {
    title: "Filtro por Campus, Escuela y Carrera",
    campusPlaceholder: "Elige campus",
    schoolPlaceholder: "Todas las escuelas",
    schoolDisabled: "Selecciona un campus primero",
    searchButton: "Buscar programa",
    searching: "Buscando...",
    noResults: "No encontramos resultados para tu búsqueda. Por favor, intenta de nuevo.",
    page: "Página",
    of: "de",
  };
};

// Función para extraer texto plano de HTML
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

// Función para convertir título a slug
function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Eliminar acentos
    .replace(/[^a-z0-9\s-]/g, '') // Eliminar caracteres especiales
    .trim()
    .replace(/\s+/g, '-') // Reemplazar espacios con guiones
    .replace(/-+/g, '-'); // Eliminar guiones múltiples
}

// Mapeo de URLs a program_type
const urlToProgramType: Record<string, string> = {
  "carreras-semestrales": "Semestrales",
  "carreras-bimestrales": "Bimestrales",
  "maestrias": "Maestrías",
  "especialidades": "Especialidades",
  "on-site-undergraduate-programs": "Semestrales",
  "remote-undergraduate-programs": "Bimestrales",
  "master-s-degree-programs": "Maestrías",
};

const getProgramTypeValueFromPath = (pathname: string): string => {
  const seg = (pathname.split("/").pop() || "").trim().toLowerCase();
  if (!seg) return "";

  const direct = urlToProgramType[seg];
  if (direct) return direct;

  if (/(remote-undergraduate|bimestr|bimonth|bimester)/i.test(seg)) return "Bimestrales";
  if (/(master|maestr)/i.test(seg)) return "Maestrías";
  if (/(special|especia)/i.test(seg)) return "Especialidades";
  if (/(on-site-undergraduate|undergraduate|semester|semestr)/i.test(seg)) return "Semestrales";

  return "";
};

export default function ProgramSearch({
  lang: propLang,
  className = "",
  title,
  campusPlaceholder,
  schoolPlaceholder,
  schoolDisabledText,
  searchButtonText,
  searchingText,
  noResultsText,
  pageText,
  ofText,
}: ProgramSearchProps) {
  const { locale } = useGeoLocale();
  const lang = propLang || (locale === "en" ? "en" : "es");
  const userCoords = useStoredUserLocationCoords();
  const tBase = getDefaultCopy(lang);
  const t = {
    ...tBase,
    title: title ?? tBase.title,
    campusPlaceholder: campusPlaceholder ?? tBase.campusPlaceholder,
    schoolPlaceholder: schoolPlaceholder ?? tBase.schoolPlaceholder,
    schoolDisabled: schoolDisabledText ?? tBase.schoolDisabled,
    searchButton: searchButtonText ?? tBase.searchButton,
    searching: searchingText ?? tBase.searching,
    noResults: noResultsText ?? tBase.noResults,
    page: pageText ?? tBase.page,
    of: ofText ?? tBase.of,
  };
  const pathname = usePathname();

  // Extraer program_type de la URL
  const programTypeValue = getProgramTypeValueFromPath(pathname);

  const [campusList, setCampusList] = useState<Campus[]>([]);
  const [escuelasList, setEscuelasList] = useState<Array<{ name: string; tid: string }>>([]);
  const [programsData, setProgramsData] = useState<ProgramsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const [selectedCampus, setSelectedCampus] = useState<string[]>([]);
  const [selectedEscuela, setSelectedEscuela] = useState<string[]>([]);
  const [didAutoSelectFromLocation, setDidAutoSelectFromLocation] = useState(false);
  const [didAutoSearchFromLocation, setDidAutoSearchFromLocation] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [isMounted, setIsMounted] = useState(false);

  // Detectar items por página según tamaño de pantalla
  useEffect(() => {
    const updateItemsPerPage = () => {
      const newItemsPerPage = window.innerWidth < 1024 ? 4 : 12;
      setItemsPerPage(newItemsPerPage);
      setIsMounted(true);
    };
    updateItemsPerPage();
    window.addEventListener("resize", updateItemsPerPage);
    return () => window.removeEventListener("resize", updateItemsPerPage);
  }, []);

  // Cargar campus al montar
  useEffect(() => {
    async function loadCampus() {
      try {
        const data = await getCampus(programTypeValue);
        data.sort((a, b) => a.node_title.localeCompare(b.node_title)); // Ordenar alfabéticamente
        setCampusList(data);
      } catch (error) {
        console.error("Error loading campus:", error);
      }
    }
    loadCampus();
  }, [programTypeValue]);

  // Auto-seleccionar campus más cercano si hay ubicación y el usuario aún no eligió un campus
  useEffect(() => {
    if (didAutoSelectFromLocation) return;
    if (!userCoords) return;
    if (selectedCampus.length) return;
    if (!campusList.length) return;

    let bestName: string | null = null;
    let bestD = Number.POSITIVE_INFINITY;

    campusList.forEach((campus) => {
      const own0 = campus.data?.field_own_campus?.data?.[0];
      const lat = own0?.field_location?.field_lat;
      const lng = own0?.field_location?.field_lng;
      if (typeof lat !== "number" || !Number.isFinite(lat)) return;
      if (typeof lng !== "number" || !Number.isFinite(lng)) return;

      const d = distanceKm(userCoords, { latitude: lat, longitude: lng });
      if (d < bestD) {
        bestD = d;
        bestName = campus.node_title;
      }
    });

    if (!bestName) return;
    setDidAutoSelectFromLocation(true);
    setSelectedCampus([bestName]);
  }, [campusList, didAutoSelectFromLocation, selectedCampus.length, userCoords]);

  useEffect(() => {
    if (!isMounted) return;
    if (!didAutoSelectFromLocation) return;
    if (didAutoSearchFromLocation) return;
    if (!selectedCampus.length) return;
    handleSearch(1);
    setDidAutoSearchFromLocation(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [didAutoSearchFromLocation, didAutoSelectFromLocation, isMounted, selectedCampus]);

  // Actualizar escuelas cuando cambia el campus
  useEffect(() => {
    if (selectedCampus.length === 0) {
      setEscuelasList([]);
      return;
    }

    // Obtener todas las escuelas de los campus seleccionados
    const allEscuelas: Array<{ name: string; tid: string }> = [];
    const escuelasSet = new Set<string>();

    selectedCampus.forEach(campusName => {
      const campus = campusList.find(c => c.node_title === campusName);
      if (campus?.data.field_escuelas?.data) {
        campus.data.field_escuelas.data.forEach(escuela => {
          if (!escuelasSet.has(escuela.tid)) {
            escuelasSet.add(escuela.tid);
            allEscuelas.push(escuela);
          }
        });
      }
    });

    setEscuelasList(allEscuelas);
    setSelectedEscuela([]); // Reset escuela cuando cambia campus
  }, [selectedCampus, campusList]);

  // Cargar todos los programas al inicio (solo cuando el componente esté montado)
  useEffect(() => {
    if (!isMounted) return; // Esperar a que se detecte el tamaño de pantalla

    async function loadInitialPrograms() {
      setLoading(true);
      setHasLoaded(false);
      try {
        const filters: Record<string, string | string[] | number> = {
          lang,
          page: 1,
          items_per_page: itemsPerPage
        };
        if (programTypeValue) filters.program_type = programTypeValue;
        const data = await getProgramas(filters);
        setProgramsData(data);
      } catch (error) {
        console.error("Error loading programs:", error);
      } finally {
        setLoading(false);
        setHasLoaded(true);
      }
    };
    loadInitialPrograms();
  }, [lang, programTypeValue, itemsPerPage, isMounted]);

  const handleSearch = async (page: number = 1) => {
    if (!isMounted) return; // No buscar si no se ha detectado el tamaño de pantalla

    setLoading(true);
    setCurrentPage(page);
    try {
      const filters: Record<string, string | string[] | number> = {
        lang,
        page,
        items_per_page: itemsPerPage
      };
      if (programTypeValue) filters.program_type = programTypeValue;
      // Enviar todos los campus y escuelas seleccionados
      if (selectedCampus.length > 0) {
        filters.campus = selectedCampus.length === 1 ? selectedCampus[0] : selectedCampus;
      }
      if (selectedEscuela.length > 0) {
        filters.escuela = selectedEscuela.length === 1 ? selectedEscuela[0] : selectedEscuela;
      }

      const data = await getProgramas(filters);
      setProgramsData(data);
    } catch (error) {
      console.error("Error searching programs:", error);
    } finally {
      setLoading(false);
    }
  };

  // Usar paginación del backend
  const programs = programsData?.programs || [];
  const totalPages = programsData?.total_pages || 1;

  // Convertir listas a opciones para MultiSelect
  const campusOptions: MultiSelectOption[] = (() => {
    if (!userCoords) {
      return campusList.map((campus) => ({
        value: campus.node_title,
        label: campus.campus_space ? campus.campus_space : campus.node_title,
      }));
    }

    const withMeta = campusList.map((campus, idx) => {
      const own0 = campus.data?.field_own_campus?.data?.[0];
      const lat = own0?.field_location?.field_lat;
      const lng = own0?.field_location?.field_lng;
      const hasCoords = typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng);
      const distKm = hasCoords ? distanceKm(userCoords, { latitude: lat!, longitude: lng! }) : null;
      return { campus, idx, hasCoords, distKm };
    });

    withMeta.sort((a, b) => {
      if (a.hasCoords && b.hasCoords) {
        const ad = a.distKm ?? Number.POSITIVE_INFINITY;
        const bd = b.distKm ?? Number.POSITIVE_INFINITY;
        if (ad !== bd) return ad - bd;
        return a.campus.node_title.localeCompare(b.campus.node_title, "es", { sensitivity: "base" });
      }
      if (a.hasCoords && !b.hasCoords) return -1;
      if (!a.hasCoords && b.hasCoords) return 1;
      const alpha = a.campus.node_title.localeCompare(b.campus.node_title, "es", { sensitivity: "base" });
      if (alpha !== 0) return alpha;
      return a.idx - b.idx;
    });

    return withMeta.map(({ campus }) => ({
      value: campus.node_title,
      label: campus.campus_space ? campus.campus_space : campus.node_title,
    }));
  })();

  const escuelaOptions: MultiSelectOption[] = escuelasList.map(escuela => ({
    value: escuela.name,
    label: escuela.name,
  }));

  // Botón deshabilitado si no hay campus seleccionado
  const isSearchDisabled = selectedCampus.length === 0 || loading;

  return (
    <section className={`w-full ${className}`}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {/* Título y Filtros */}
        <div className="h-[340px] lg:h-[256px] relative flex flex-col justify-end mb-12">
            {/* Título */}
            <div className="absolute top-0 left-0 max-w-[472px] bg-white rounded-br-[56px] py-4 px-4 lg:py-6 lg:px-8">
              <h5>
                {t.title}
              </h5>
            </div>

            {/* Filtros */}
            <div className="flex flex-col lg:flex-row gap-4 items-center lg:items-end justify-end bg-verde-master-dark-500 rounded-tr-[56px] rounded-bl-[56px] py-8 px-6 lg:px-14 h-[340px] lg:h-[168px]">
              {/* Selectores de filtros */}
              <div className="flex flex-col lg:flex-row justify-center gap-4 lg:gap-6 w-full">
                {/* Selector de Campus */}
                <MultiSelect
                  options={campusOptions}
                  value={selectedCampus}
                  onChange={setSelectedCampus}
                  placeholder={t.campusPlaceholder}
                />

              {/* Selector de Escuela */}
                <MultiSelect
                  options={escuelaOptions}
                  value={selectedEscuela}
                  onChange={setSelectedEscuela}
                  placeholder={selectedCampus.length > 0 ? t.schoolPlaceholder : t.schoolDisabled}
                  disabled={selectedCampus.length === 0 || escuelasList.length === 0}
                />

                {/* Botón de búsqueda */}
                <Button
                  variant="primary"
                  size="medium"
                  segment="default"
                  disabled={isSearchDisabled}
                  onClick={() => handleSearch(1)}
                  iconRight={<ArrowForwardIcon />}
                >
                  {loading ? t.searching : t.searchButton}
                </Button>
              </div>

            </div>

        </div>

        {/* Resultados - Máximo 3 filas × 4 columnas */}
        {loading || !hasLoaded ? (
          <ProgramSearchSkeleton />
        ) : programs.length === 0 ? (
          <div className="text-center py-12 max-w-[792px] mx-auto w-full">
            <p className="text-tono-grises-500 text-[28px] font-bold lg:text-[40px]">{t.noResults}</p>
          </div>
        ) : (
          <>
            {/* Mobile: Mostrar todos los programas en lista vertical */}
            <div className="lg:hidden">
              {programs.map((program) => {
                const programSlug = titleToSlug(program.title);
                return (
                  <div
                    key={program.id}
                    className="py-6 border-t-4 border-verde-master-dark-500"
                  >
                    <Link href={`/programas/${programSlug}`} className="block hover:opacity-80 transition-opacity">
                      <h6 className="text-xl font-bold text-verde-master-dark-500 mb-3">
                        {program.title}
                      </h6>
                    </Link>
                    <p
                      className="text-base text-verde-master-dark-500 leading-relaxed"
                      style={{
                        fontFamily: 'var(--font-mulish)',
                        display: '-webkit-box',
                        WebkitLineClamp: 4,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {stripHtml(program.hero_description)}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Desktop: Agrupar en filas de 4 programas */}
            <div className="hidden lg:block">
              {programs.map((program, index) => {
                const isNewRow = index % 4 === 0;

                if (!isNewRow) return null; // Solo renderizar en el primer elemento de cada fila

                return (
                  <div
                    key={`row-${index}`}
                    className="grid grid-cols-4 gap-10 mb-8 px-12 py-14 border-t-4 border-verde-master-dark-500"
                  >
                    {programs.slice(index, index + 4).map((rowProgram) => {
                      return (
                        <div key={rowProgram.id}>
                          <Link href={rowProgram.full_url} className="block transition-opacity hover:underline">
                            <h6 className="text-2xl font-bold text-verde-master-dark-500 mb-3">
                              {rowProgram.title}
                            </h6>
                          </Link>
                          <p
                            className="text-base text-verde-master-dark-500 leading-relaxed"
                            style={{
                              fontFamily: 'var(--font-mulish)',
                              display: '-webkit-box',
                              WebkitLineClamp: 4,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}
                          >
                            {stripHtml(rowProgram.hero_description)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Paginador - Siempre visible */}
        {programs.length > 0 && (
          <div className="flex flex-col items-center gap-2 mb-12 mt-6">
            <p className="text-sm text-verde-master-dark-500" style={{  fontFamily: 'var(--font-mulish)'}}>
              <strong>{t.page} {currentPage}</strong> {t.of} {totalPages}
            </p>
            <Paginator
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => handleSearch(page)}
              showMoreIndicator={programs.length > 4}
            />
          </div>
        )}
      </div>
    </section>
  );
}
