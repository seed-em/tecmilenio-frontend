"use client";

import { useCallback, useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Paginator, Button, MultiSelect, type MultiSelectOption } from "./ui";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CampusSearchSkeleton from "./skeleton/CampusSearchSkeleton";
import { getCampusSearch, getCampusSearchFiltersConfig, type CampusResponse, type CampusEstadoFilterOption } from "@/services/campusSearch/campus";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { distanceKm, useStoredUserLocationCoords } from "@/hooks/useUserLocation";
import { useAutoSelectFromLocation } from "@/hooks/useAutoSelectFromLocation";
import { toQueryValue } from "@/helpers/stringUtils";
import Image from "next/image";

export interface CampusSearchProps {
  lang?: "es" | "en";
  className?: string;
  title?: string;
  regionPlaceholder?: string;
  estadoPlaceholder?: string;
  estadoDisabledText?: string;
  espacioPlaceholder?: string;
  searchButtonText?: string;
  searchingText?: string;
  noResultsText?: string;
  pageText?: string;
  ofText?: string;
}

const isConnectSpace = (name?: string): boolean => {
  return (name || "").toLowerCase().includes("connect");
};

const getDefaultCopy = (lang: "es" | "en") => {
  if (lang === "en") {
    return {
      title: "Filter by Region, State and Space Type",
      regionPlaceholder: "Choose a region",
      estadoPlaceholder: "Choose a state",
      estadoDisabled: "Select a region first",
      espacioPlaceholder: "Choose space type",
      searchButton: "Search campus",
      searching: "Searching...",
      noResults: "No campus found.",
      page: "Page",
      of: "of",
    };
  }

  return {
    title: "Filtro por Región, Estado y Tipo de Espacio",
    regionPlaceholder: "Elija una región",
    estadoPlaceholder: "Elija un estado",
    estadoDisabled: "Selecciona una región primero",
    espacioPlaceholder: "Elige tipo de espacio",
    searchButton: "Buscar campus",
    searching: "Buscando...",
    noResults: "No encontramos resultados para tu búsqueda. Por favor, intenta de nuevo.",
    page: "Página",
    of: "de",
  };
};

function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function CampusSearch({
  lang: propLang,
  className = "",
  title,
  regionPlaceholder,
  estadoPlaceholder,
  estadoDisabledText,
  espacioPlaceholder,
  searchButtonText,
  searchingText,
  noResultsText,
  pageText,
  ofText,
}: CampusSearchProps) {
  const { locale } = useGeoLocale();
  const lang = propLang || (locale === "en" ? "en" : "es");
  const searchParams = useSearchParams();
  const userCoords = useStoredUserLocationCoords();
  const tBase = getDefaultCopy(lang);
  const t = {
    ...tBase,
    title: title ?? tBase.title,
    regionPlaceholder: regionPlaceholder ?? tBase.regionPlaceholder,
    estadoPlaceholder: estadoPlaceholder ?? tBase.estadoPlaceholder,
    estadoDisabled: estadoDisabledText ?? tBase.estadoDisabled,
    espacioPlaceholder: espacioPlaceholder ?? tBase.espacioPlaceholder,
    searchButton: searchButtonText ?? tBase.searchButton,
    searching: searchingText ?? tBase.searching,
    noResults: noResultsText ?? tBase.noResults,
    page: pageText ?? tBase.page,
    of: ofText ?? tBase.of,
  };

  const [regionOptions, setRegionOptions] = useState<MultiSelectOption[]>([]);
  const [estadoOptions, setEstadoOptions] = useState<MultiSelectOption[]>([]);
  const [espacioOptions, setEspacioOptions] = useState<MultiSelectOption[]>([]);
  const [estadoConfig, setEstadoConfig] = useState<CampusEstadoFilterOption[]>([]);
  const [regionIdToName, setRegionIdToName] = useState<Record<string, string>>({});
  const [espacioIdToName, setEspacioIdToName] = useState<Record<string, string>>({});
  const [campusData, setCampusData] = useState<CampusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  
  const [selectedRegion, setSelectedRegion] = useState<string[]>([]);
  const [selectedEstado, setSelectedEstado] = useState<string[]>([]);
  const [selectedEspacio, setSelectedEspacio] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [isMounted, setIsMounted] = useState(false);
  const [didInitFromUrl, setDidInitFromUrl] = useState(false);
  const [didAutoSelectFromLocation, setDidAutoSelectFromLocation] = useState(false);
  const [didAutoSearchFromLocation, setDidAutoSearchFromLocation] = useState(false);

  useEffect(() => {
    const updateItemsPerPage = () => {
      const newItemsPerPage = window.innerWidth < 1024 ? 5 : 9;
      setItemsPerPage(newItemsPerPage);
      setIsMounted(true);
    };
    updateItemsPerPage();
    window.addEventListener("resize", updateItemsPerPage);
    return () => window.removeEventListener("resize", updateItemsPerPage);
  }, []);

  useEffect(() => {
    if (selectedRegion.length === 0) {
      setEstadoOptions([]);
      setSelectedEstado([]);
      return;
    }

    const filteredEstados = estadoConfig.filter((e) => {
      const regionId = e.region?.id;
      return typeof regionId === 'string' && selectedRegion.includes(regionId);
    });
    setEstadoOptions(filteredEstados.map((e) => ({ value: e.id, label: e.name })));
    setSelectedEstado((prev) => {
      const allowed = new Set(filteredEstados.map((e) => String(e.id)));
      const next = prev.filter((id) => allowed.has(String(id)));
      return next;
    });
  }, [selectedRegion, estadoConfig]);

  useEffect(() => {
    if (!isMounted) return;
    if (didInitFromUrl) return;
    if (!searchParams) return;
    if (!regionOptions.length && !estadoConfig.length && !espacioOptions.length) return;

    const toList = (key: string): string[] => {
      const v = searchParams.getAll(key);
      return (v || []).map((s) => String(s || "").trim()).filter(Boolean);
    };

    const regionFromUrl = toList("region");
    const estadoFromUrl = toList("estado");
    const espacioFromUrl = toList("espacio");

    const matchByName = (opts: Array<{ id: string; name: string }>, raw: string[]): string[] => {
      if (!raw.length) return [];
      const wanted = new Set(raw.map(toQueryValue));
      return opts
        .filter((o) => wanted.has(toQueryValue(o.name)))
        .map((o) => String(o.id));
    };

    const regionIds = matchByName(
      Object.entries(regionIdToName).map(([id, name]) => ({ id, name })),
      regionFromUrl
    );
    const estadoIds = matchByName(
      (estadoConfig || []).map((e) => ({ id: String(e.id), name: e.name })),
      estadoFromUrl
    );
    const espacioIds = matchByName(
      Object.entries(espacioIdToName).map(([id, name]) => ({ id, name })),
      espacioFromUrl
    );

    if (regionIds.length) setSelectedRegion(regionIds);
    if (estadoIds.length) setSelectedEstado(estadoIds);
    if (espacioIds.length) setSelectedEspacio(espacioIds);
    setDidInitFromUrl(true);
  }, [didInitFromUrl, estadoConfig, espacioIdToName, espacioOptions.length, isMounted, regionIdToName, regionOptions.length, searchParams]);

  useEffect(() => {
    if (!isMounted) return;
    if (!didInitFromUrl) return;
    if (!searchParams) return;
    if (!searchParams.toString()) return;
    handleSearch(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [didInitFromUrl, isMounted]);

  const handleAutoSelect = useCallback((regionId: string, estadoId: string) => {
    setDidAutoSelectFromLocation(true);
    setSelectedRegion([regionId]);
    setSelectedEstado([estadoId]);
  }, []);

  useAutoSelectFromLocation(
    isMounted && didInitFromUrl && !didAutoSelectFromLocation && !(searchParams && searchParams.toString()),
    userCoords,
    regionOptions,
    estadoConfig,
    lang,
    selectedRegion,
    selectedEstado,
    handleAutoSelect
  );

  useEffect(() => {
    if (!isMounted) return;
    if (!didAutoSelectFromLocation) return;
    if (didAutoSearchFromLocation) return;
    if (!selectedRegion.length) return;
    setDidAutoSearchFromLocation(true);
    handleSearch(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [didAutoSearchFromLocation, didAutoSelectFromLocation, isMounted, selectedRegion.join("|"), selectedEstado.join("|")]);

  useEffect(() => {
    if (!isMounted) return;
    
    async function loadInitialCampus() {
      setLoading(true);
      setHasLoaded(false);
      try {
        const config = await getCampusSearchFiltersConfig(lang);
        setRegionOptions(config.filters.region.map((r) => ({ value: r.id, label: r.name })));
        setEspacioOptions(config.filters.espacio.map((e) => ({ value: e.id, label: e.name })));
        setEstadoConfig(config.filters.estado);

        setRegionIdToName(
          config.filters.region.reduce<Record<string, string>>((acc, r) => {
            acc[r.id] = r.name;
            return acc;
          }, {})
        );

        setEspacioIdToName(
          config.filters.espacio.reduce<Record<string, string>>((acc, e) => {
            acc[e.id] = e.name;
            return acc;
          }, {})
        );

        const filters: Record<string, string | string[] | number> = { 
          lang, 
          page: 1,
          items_per_page: itemsPerPage
        };
        const data = await getCampusSearch(filters);
        setCampusData(data);
      } catch (error) {
        console.error("Error loading campus:", error);
      } finally {
        setLoading(false);
        setHasLoaded(true);
      }
    };
    loadInitialCampus();
  }, [lang, itemsPerPage, isMounted]);

  const handleSearch = async (page: number = 1) => {
    if (!isMounted) return;
    
    setLoading(true);
    setCurrentPage(page);
    try {
      const filters: Record<string, string | string[] | number> = { 
        lang, 
        page,
        items_per_page: itemsPerPage
      };
      
      if (selectedRegion.length > 0) {
        const names = selectedRegion
          .map((id) => regionIdToName[id])
          .filter((n): n is string => typeof n === 'string')
          .map(toQueryValue);
        filters.region = names.length === 1 ? names[0] : names;
      }
      if (selectedEstado.length > 0) {
        const names = selectedEstado
          .map((id) => estadoConfig.find((e) => e.id === id)?.name)
          .filter((n): n is string => typeof n === 'string')
          .map(toQueryValue);
        filters.estado = names.length === 1 ? names[0] : names;
      }
      if (selectedEspacio.length > 0) {
        const names = selectedEspacio
          .map((id) => espacioIdToName[id])
          .filter((n): n is string => typeof n === 'string')
          .map(toQueryValue);
        filters.espacio = names.length === 1 ? names[0] : names;
      }
      
      const data = await getCampusSearch(filters);
      setCampusData(data);
    } catch (error) {
      console.error("Error searching campus:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = campusData?.total_pages || 1;

  const sortedCampus = useMemo(() => {
    const campus = campusData?.campus ?? [];
    if (!userCoords) return campus;

    const withCoords: Array<{ c: (typeof campus)[number]; d: number }> = [];
    const withoutCoords: Array<(typeof campus)[number]> = [];

    campus.forEach((c) => {
      const loc = c.field_location;
      const lat = loc?.field_lat;
      const lng = loc?.field_lng;

      if (typeof lat !== "number" || !Number.isFinite(lat) || typeof lng !== "number" || !Number.isFinite(lng)) {
        withoutCoords.push(c);
        return;
      }

      withCoords.push({ c, d: distanceKm(userCoords, { latitude: lat, longitude: lng }) });
    });

    withCoords.sort((a, b) => {
      if (a.d !== b.d) return a.d - b.d;
      return (a.c.title || "").localeCompare(b.c.title || "", undefined, { sensitivity: "base" });
    });

    withoutCoords.sort((a, b) => {
      return (a.title || "").localeCompare(b.title || "", undefined, { sensitivity: "base" });
    });

    return [...withCoords.map((x) => x.c), ...withoutCoords];
  }, [campusData, userCoords]);

  const isSearchDisabled = loading || selectedRegion.length === 0;

  return (
    <section className={`w-full ${className}`}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="h-[340px] lg:h-[256px] relative flex flex-col justify-end mb-12">
            <div className="flex flex-col lg:flex-row gap-4 items-center lg:items-end justify-end bg-verde-master-dark-500 rounded-tr-[56px] rounded-bl-[56px] py-8 px-6 lg:px-14 h-auto lg:h-[168px]">
              <div className="flex flex-col lg:flex-row justify-center gap-4 lg:gap-6 w-full">
                <MultiSelect
                  options={regionOptions}
                  value={selectedRegion}
                  onChange={setSelectedRegion}
                  placeholder={t.regionPlaceholder}
                />

                <MultiSelect
                  options={estadoOptions}
                  value={selectedEstado}
                  onChange={setSelectedEstado}
                  placeholder={selectedRegion.length > 0 ? t.estadoPlaceholder : t.estadoDisabled}
                  disabled={selectedRegion.length === 0 || estadoOptions.length === 0}
                />

                <MultiSelect
                  options={espacioOptions}
                  value={selectedEspacio}
                  onChange={setSelectedEspacio}
                  placeholder={t.espacioPlaceholder}
                />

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

        {loading || !hasLoaded ? (
          <CampusSearchSkeleton />
        ) : sortedCampus.length === 0 ? (
          <div className="text-center py-12 max-w-[792px] mx-auto w-full">
            <p className="text-tono-grises-500 text-[28px] font-bold lg:text-[40px]">{t.noResults}</p>
          </div>
        ) : (
          <>
            <div className="lg:hidden flex flex-col gap-4">
              {sortedCampus.map((campusItem) => {
                const campusSlug = titleToSlug(campusItem.title);
                const connectBadge = isConnectSpace(campusItem.espacio?.name) ? (lang === 'en' ? 'Connect Space' : 'Espacio Connect') : null;
                const ctaText = campusItem.search_link_text || (lang === 'en' ? 'See more' : 'Ver más');
                return (
                  <div
                    key={campusItem.id}
                  >
                    <div className="bg-white rounded-tr-[56px] overflow-hidden max-w-[384px]">
                      <div className="relative">
                        {campusItem.campus_image?.url ? (
                          <Image
                            src={campusItem.campus_image.url}
                            alt={campusItem.campus_image.alt || campusItem.title}
                            width={384}
                            height={201}
                            className="w-full h-[201px] object-cover"
                            sizes="384px"
                          />
                        ) : (
                          <div className="w-full h-[170px] bg-gray-200" />
                        )}
                        {connectBadge ? (
                          <div
                            className="absolute bottom-3 left-3 z-10 flex max-w-fit bg-verde-master-bright-500 text-verde-master-dark-500 px-2 py-1 rounded-[8px] text-sm"
                            style={{ fontFamily: 'var(--font-mulish)' }}
                          >
                            {connectBadge}
                          </div>
                        ) : null}
                      </div>

                      <div className="p-4 flex flex-col h-[364px]">
                        <div className="flex-1 overflow-hidden">
                          <h6 className="text-2xl font-bold text-verde-master-dark-500 truncate">
                            {campusItem.title}
                          </h6>

                          <ul
                            className="flex flex-col gap-2 mt-4 text-lg text-verde-master-dark-500"
                            style={{ fontFamily: 'var(--font-mulish)' }}
                          >
                            {campusItem.telefono ? (
                              <li className="flex gap-2">
                                <span className="text-verde-master-medium-500">•</span>
                                <span>{campusItem.telefono}</span>
                              </li>
                            ) : null}
                            {campusItem.direccion ? (
                              <li className="flex gap-2">
                                <span className="text-verde-master-medium-500">•</span>
                                <span
                                  className="overflow-hidden"
                                  style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}
                                >
                                  {campusItem.direccion}
                                </span>
                              </li>
                            ) : null}
                          </ul>
                        </div>

                        <div className="pt-6 flex justify-center">
                          <Button
                            variant="primary"
                            size="large"
                            segment="professional"
                            href={`/sobre-tecmilenio/campus/${campusSlug}`}
                            iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
                            textClassName="text-center !px-5 py-3 !text-base"
                            fullWidth
                          >
                            {ctaText}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop View */}
            <div className="hidden lg:flex flex-col gap-6">
              {sortedCampus.map((campusItem, index) => {
                const isNewRow = index % 3 === 0;
                
                if (!isNewRow) return null;
                
                return (
                  <div
                    key={`row-${index}`}
                    className="grid grid-cols-3 gap-6 max-w-max mx-auto"
                  >
                    {sortedCampus.slice(index, index + 3).map((rowCampus) => {
                      const rowCampusSlug = titleToSlug(rowCampus.title);
                      const connectBadge = isConnectSpace(rowCampus.espacio?.name) ? (lang === 'en' ? 'Connect Space' : 'Espacio Connect') : null;
                      const ctaText = rowCampus.search_link_text || (lang === 'en' ? 'See more' : 'Ver más');
                      return (
                        <div key={rowCampus.id} className="bg-white rounded-tr-[56px] overflow-hidden w-[384px]">
                          <div className="relative">
                            {rowCampus.campus_image?.url ? (
                              <Image
                                src={rowCampus.campus_image.url}
                                alt={rowCampus.campus_image.alt || rowCampus.title}
                                width={384}
                                height={216}
                                className="w-full h-[216px] object-cover"
                                sizes="384px"
                              />
                            ) : (
                              <div className="w-full h-[170px] bg-gray-200" />
                            )}
                            {connectBadge ? (
                              <div
                                className="absolute bottom-0 left-0 z-10 flex max-w-fit bg-verde-master-bright-500 text-verde-master-dark-500 px-2 py-1 rounded-tr-[12px] text-sm font-bold"
                                style={{ fontFamily: 'var(--font-mulish)' }}
                              >
                                {connectBadge}
                              </div>
                            ) : null}
                          </div>

                          <div className="p-8 flex flex-col h-[364px]">
                            <div className="flex-1 overflow-hidden">
                              <h6 className="text-2xl font-bold text-verde-master-dark-500 truncate">
                                {rowCampus.title}
                              </h6>

                              <ul className="flex flex-col gap-2 mt-4 text-lg text-verde-master-dark-500" style={{ fontFamily: 'var(--font-mulish)' }}>
                                {rowCampus.telefono ? (
                                  <li className="flex gap-2">
                                    <span className="text-verde-master-medium-500">•</span>
                                    <span>{rowCampus.telefono}</span>
                                  </li>
                                ) : null}
                                {rowCampus.direccion ? (
                                  <li className="flex gap-2">
                                    <span className="text-verde-master-medium-500">•</span>
                                    <span
                                      className="overflow-hidden"
                                      // style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}
                                    >
                                      {rowCampus.direccion}
                                    </span>
                                  </li>
                                ) : null}
                              </ul>
                            </div>

                            <div className="pt-6 flex justify-end">
                              <Button
                                variant="primary"
                                size="large"
                                segment="professional"
                                href={`/sobre-tecmilenio/campus/${rowCampusSlug}`}
                                iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
                                textClassName="text-center !px-5 py-3 !text-base"
                              >
                                {ctaText}
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {sortedCampus.length > 0 && (
          <div className="flex flex-col items-center gap-2 mb-12 mt-6">
            <p className="text-sm text-verde-master-dark-500" style={{  fontFamily: 'var(--font-mulish)'}}>
              <strong>{t.page} {currentPage}</strong> {t.of} {totalPages}
            </p>
            <Paginator
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => handleSearch(page)}
              showMoreIndicator={sortedCampus.length > 3}
            />
          </div>
        )}
      </div>
    </section>
  );
}
