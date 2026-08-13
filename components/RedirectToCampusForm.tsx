"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Button, MultiSelect, type MultiSelectOption } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { getCampusSearchFiltersConfig, type CampusEstadoFilterOption } from "@/services/campusSearch/campus";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { useStoredUserLocationCoords } from "@/hooks/useUserLocation";
import { useAutoSelectFromLocation } from "@/hooks/useAutoSelectFromLocation";
import { toQueryValue } from "@/helpers/stringUtils";

function useActionIcon(iconName?: string) {
  return useMemo(() => (iconName ? getIcon(iconName, ArrowForwardIcon) : ArrowForwardIcon), [iconName]);
}

interface CampusMultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  disabled?: boolean;
}

function CampusMultiSelect({ options, value, onChange, placeholder, disabled }: CampusMultiSelectProps) {
  return (
    <div className="w-full lg:max-w-[320px]">
      <MultiSelect
        options={options}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="!max-w-none lg:!max-w-none"
        buttonClassName="rounded-[8px] h-12"
      />
    </div>
  );
}

export default function RedirectToCampusForm({
  lang: propLang,
  className = "",
  title,
  descriptionHtml,
  regionPlaceholder,
  estadoPlaceholder,
  searchButtonText,
  searchButtonIconName,
  searchButtonHref,
  viewAllText,
  viewAllIconName,
  viewAllHref,
}: {
  lang?: "es" | "en";
  className?: string;
  title?: string;
  descriptionHtml?: string;
  regionPlaceholder?: string;
  estadoPlaceholder?: string;
  searchButtonText?: string;
  searchButtonIconName?: string;
  searchButtonHref?: string;
  viewAllText?: string;
  viewAllIconName?: string;
  viewAllHref?: string;
}) {
  const { locale } = useGeoLocale();
  const lang = propLang || (locale === "en" ? "en" : "es");
  const router = useRouter();
  const userCoords = useStoredUserLocationCoords();

  const [regionOptions, setRegionOptions] = useState<MultiSelectOption[]>([]);
  const [estadoOptions, setEstadoOptions] = useState<MultiSelectOption[]>([]);
  const [estadoConfig, setEstadoConfig] = useState<CampusEstadoFilterOption[]>([]);
  const [regionIdToName, setRegionIdToName] = useState<Record<string, string>>({});

  const [didAutoSelectFromLocation, setDidAutoSelectFromLocation] = useState(false);

  const [selectedRegion, setSelectedRegion] = useState<string[]>([]);
  const [selectedEstado, setSelectedEstado] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    getCampusSearchFiltersConfig(lang)
      .then((config) => {
        if (!alive) return;
        setRegionOptions(config.filters.region.map((r) => ({ value: r.id, label: r.name })));
        setEstadoConfig(config.filters.estado);
        setRegionIdToName(
          config.filters.region.reduce<Record<string, string>>((acc, r) => {
            acc[r.id] = r.name;
            return acc;
          }, {})
        );
      })
      .catch((e) => {
        console.error("Error loading campus filters config for redirect form:", e);
        if (!alive) return;
        setRegionOptions([]);
        setEstadoConfig([]);
        setRegionIdToName({});
      });

    return () => {
      alive = false;
    };
  }, [lang]);

  const handleAutoSelect = useCallback((regionId: string, estadoId: string) => {
    setDidAutoSelectFromLocation(true);
    setSelectedRegion([regionId]);
    setSelectedEstado([estadoId]);
  }, []);

  useAutoSelectFromLocation(
    !didAutoSelectFromLocation,
    userCoords,
    regionOptions,
    estadoConfig,
    lang,
    selectedRegion,
    selectedEstado,
    handleAutoSelect
  );

  useEffect(() => {
    if (selectedRegion.length === 0) {
      setEstadoOptions([]);
      setSelectedEstado([]);
      return;
    }

    const filteredEstados = estadoConfig.filter((e) => {
      const regionId = e.region?.id;
      return typeof regionId === "string" && selectedRegion.includes(regionId);
    });
    setEstadoOptions(filteredEstados.map((e) => ({ value: e.id, label: e.name })));
    setSelectedEstado((prev) => {
      const allowed = new Set(filteredEstados.map((e) => String(e.id)));
      return prev.filter((id) => allowed.has(String(id)));
    });
  }, [selectedRegion, estadoConfig]);

  const SearchIcon = useActionIcon(searchButtonIconName);
  const ViewAllIcon = useActionIcon(viewAllIconName);

  const finalTitle = title || (lang === "en" ? "Find your Campus" : "Encuentra tu Campus");
  const phRegion = regionPlaceholder || (lang === "en" ? "Choose a region" : "Elige una región");
  const phEstado = estadoPlaceholder || (lang === "en" ? "Choose a state" : "Elige un estado");
  const btnText = searchButtonText || (lang === "en" ? "Search campus" : "Buscar campus");

  const isSearchDisabled = selectedRegion.length === 0;

  const onSearch = () => {
    if (isSearchDisabled) return;
    const href = searchButtonHref || "/campus";
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost";
    const url = new URL(href, origin);
    const sp = new URLSearchParams(url.search);

    const appendParam = (key: string, ids: string[], getName: (id: string) => string | undefined) => {
      sp.delete(key);
      ids
        .map((id) => getName(id))
        .filter((name): name is string => Boolean(name))
        .forEach((name) => sp.append(key, toQueryValue(name)));
    };

    appendParam("region", selectedRegion, (id) => regionIdToName[id]);
    appendParam("estado", selectedEstado, (id) => estadoConfig.find((e) => e.id === id)?.name);

    const final = `${url.pathname}?${sp.toString()}`;
    router.push(final);
  };

  const onViewAll = () => {
    const href = viewAllHref || searchButtonHref || "/campus";
    router.push(href);
  };

  return (
    <section className={`w-full ${className}`.trim()}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="relative">
          <div className="absolute left-0 top-0 z-20 inline-flex bg-white rounded-br-[32px] lg:rounded-br-[56px] pl-4 lg:pl-10 pr-8 lg:pr-12 py-4 lg:py-6">
            <h4 className="text-verde-master-dark-500 font-extrabold leading-[0.95]">{finalTitle}</h4>
          </div>

          <div className="pt-[34px] lg:pt-10">
            <div className="bg-verde-master-dark-500 rounded-tr-[32px] lg:rounded-tr-[56px] rounded-bl-[32px] lg:rounded-bl-[56px] pt-[56px] lg:pt-16">
              <div className="px-6 lg:px-[56px] py-6 lg:py-8 pb-8">
                {descriptionHtml ? (
                  <div
                    className="text-blanco text-base lg:text-lg mb-6 max-w-[1088px]"
                    style={{ fontFamily: "var(--font-mulish)" }}
                    dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                  />
                ) : null}

                <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-stretch lg:items-center justify-center">
                  <CampusMultiSelect options={regionOptions} value={selectedRegion} onChange={setSelectedRegion} placeholder={phRegion} />

                  <CampusMultiSelect
                    options={estadoOptions}
                    value={selectedEstado}
                    onChange={setSelectedEstado}
                    placeholder={phEstado}
                    disabled={selectedRegion.length === 0 || estadoOptions.length === 0}
                  />

                  <div className="w-full lg:max-w-[320px]">
                    <Button
                      variant="primary"
                      size="medium"
                      segment="default"
                      focus="primary-a-dark"
                      disabled={isSearchDisabled}
                      onClick={onSearch}
                      iconRight={<SearchIcon style={{ fontSize: 24 }} />}
                      iconCircleClassName="w-12 h-12"
                      className="lg:w-fit lg:min-w-[234px] p-1"
                      fullWidth
                    >
                      {btnText}
                    </Button>
                  </div>
                </div>

                <div className="mt-6 flex justify-center">
                  <Button
                    variant="secondary"
                    size="medium"
                    segment="form"
                    focus="secondary-a-dark"
                    onClick={onViewAll}
                    iconRight={<ViewAllIcon style={{ fontSize: 24 }} />}
                    className="!shadow-none p-1"
                    iconCircleClassName="border-3 w-12 h-12"
                  >
                    {viewAllText || (lang === "en" ? "View all campuses" : "Ver todos los campus")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
