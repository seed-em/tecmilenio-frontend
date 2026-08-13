"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SearchIcon from "@mui/icons-material/Search";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { Button, DatePicker, MultiSelect } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { getGeneralSearchConfig, type GeneralSearchConfigResponse } from "@/services/generalSearch/search";
import { getDownloadsTypeOptions } from "@/helpers/generalSearchConfig";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { trackSearch } from "@/lib/analytics";

type Option = { value: string; label: string };

export default function PressRedirectSearchForm({
  lang: propLang,
  title,
  descriptionHtml,
  datePlaceholder,
  contentTypePlaceholder,
  keywordPlaceholder,
  searchButtonText,
  searchButtonIconName,
  searchButtonHref,
  clearText,
  clearAriaLabel,
  clearIconName,
  className = "",
}: {
  lang?: "es" | "en";
  className?: string;
  title?: string;
  descriptionHtml?: string;
  datePlaceholder?: string;
  contentTypePlaceholder?: string;
  keywordPlaceholder?: string;
  searchButtonText?: string;
  searchButtonIconName?: string;
  searchButtonHref?: string;
  clearText?: string;
  clearAriaLabel?: string;
  clearIconName?: string;
}) {
  const { locale } = useGeoLocale();
  const lang = propLang || (locale === "en" ? "en" : "es");
  const router = useRouter();

  const [loadingCfg, setLoadingCfg] = useState(false);
  const [downloadsTypes, setDownloadsTypes] = useState<Option[]>([]);

  const [dateValue, setDateValue] = useState<string>("");

  const [contentTypeIds, setContentTypeIds] = useState<string[]>([]);
  const [keyword, setKeyword] = useState<string>("");

  const ActionIcon = useMemo(() => {
    return searchButtonIconName ? getIcon(searchButtonIconName, ArrowForwardIcon) : ArrowForwardIcon;
  }, [searchButtonIconName]);

  const ClearIcon = useMemo(() => {
    return clearIconName ? getIcon(clearIconName, DeleteOutlineIcon) : DeleteOutlineIcon;
  }, [clearIconName]);

  useEffect(() => {
    let alive = true;
    setLoadingCfg(true);
    getGeneralSearchConfig(lang)
      .then((cfg: GeneralSearchConfigResponse) => {
        if (!alive) return;
        setDownloadsTypes(getDownloadsTypeOptions(cfg));
      })
      .catch((e) => {
        console.error("Error loading general search config for press redirect:", e);
        if (!alive) return;
        setDownloadsTypes([]);
      })
      .finally(() => {
        if (!alive) return;
        setLoadingCfg(false);
      });

    return () => {
      alive = false;
    };
  }, [lang]);

  const selectBaseClass =
    "w-full bg-blanco rounded-[8px] h-12 px-4 flex items-center justify-between text-verde-master-dark-500 border-2 border-transparent hover:border-verde-master-bright-500 focus:outline-none focus:ring-2 focus:ring-verde-master-medium-500";

  const finalTitle = title || (lang === "en" ? "Press room" : "Sala de prensa");
  const phDate = datePlaceholder || (lang === "en" ? "Search by date" : "Buscar por fecha");
  const phType = contentTypePlaceholder || (lang === "en" ? "Choose content type" : "Elige tipo de contenido");
  const phKeyword = keywordPlaceholder || (lang === "en" ? "Search keywords" : "Busca palabras clave");
  const btnText = searchButtonText || (lang === "en" ? "Search" : "Buscar");
  const clearLabel = clearAriaLabel || clearText || (lang === "en" ? "Clear fields" : "Limpiar campos");
  const clearBtnText = clearText || (lang === "en" ? "Clear fields" : "Limpiar campos");

  const isSearchDisabled = !keyword.trim() && !dateValue && contentTypeIds.length === 0;

  const onClear = () => {
    setDateValue("");
    setContentTypeIds([]);
    setKeyword("");
  };

  const onSearch = () => {
    if (isSearchDisabled) return;
    trackSearch({
      search_term: keyword.trim(),
      search_scope: "press",
      filters: {
        date: dateValue,
        descargable_type: contentTypeIds,
      },
    });
    const href = searchButtonHref || "/resultados-de-busqueda";
    const url = new URL(href, typeof window !== "undefined" ? window.location.origin : "http://localhost");
    const sp = new URLSearchParams(url.search);

    if (keyword.trim()) sp.set("q", keyword.trim());
    if (dateValue) sp.set("dateValue", dateValue);
    sp.set("resultGroupId", "downloads");
    sp.delete("descargable_type");
    contentTypeIds.forEach((id) => sp.append("descargable_type", id));

    const final = `${url.pathname}?${sp.toString()}`;
    router.push(final);
  };

  return (
    <section className={`w-full ${className}`.trim()}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="relative">
          <div className="absolute left-0 top-0 z-20 inline-flex bg-white rounded-br-[32px] lg:rounded-br-[56px] pl-4 lg:pl-10 pr-8 lg:pr-12 py-4 lg:py-6">
            <h4 className="text-verde-master-dark-500 font-extrabold leading-[0.95]">{finalTitle}</h4>
          </div>
          <div className="pt-[10px] lg:pt-10">
            <div className="bg-verde-master-dark-500 rounded-tr-[32px] lg:rounded-tr-[56px] rounded-bl-[32px] lg:rounded-bl-[56px] pt-[56px] lg:pt-16">
              <div className="px-6 lg:px-[56px] py-6 lg:py-8 pb-8">
                {descriptionHtml ? (
                  <div
                    className="text-blanco text-base lg:text-lg mb-6 lg:6 max-w-[1088px]"
                    style={{ fontFamily: "var(--font-mulish)" }}
                    dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                  />
                ) : null}

                <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-stretch lg:items-center justify-center">
                  <div className="relative w-full max-w-[340px]">
                    <DatePicker
                      value={dateValue}
                      onChange={setDateValue}
                      lang={lang}
                      placeholder={phDate}
                      className="max-w-[340px]"
                      fromYear={2010}
                      toYear={new Date().getFullYear() + 1}
                    />
                  </div>

                  <div className="w-full max-w-[340px]">
                    <MultiSelect
                      options={downloadsTypes}
                      value={contentTypeIds}
                      onChange={setContentTypeIds}
                      placeholder={phType}
                      disabled={loadingCfg}
                      className="!h-12 !max-w-none lg:!max-w-none"
                      buttonClassName="rounded-[8px] h-12"
                    />
                  </div>

                  <div className="relative w-full max-w-[340px]">
                    <input
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder={phKeyword}
                      className={`${selectBaseClass} pr-12`}
                      style={{ fontFamily: "var(--font-mulish)" }}
                      aria-label={phKeyword}
                      title={phKeyword}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-verde-master-dark-500 pointer-events-none">
                      <SearchIcon />
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-12">
                  <button
                    type="button"
                    className="flex items-center gap-2 text-blanco font-bold"
                    style={{ fontFamily: "var(--font-mulish)" }}
                    onClick={onClear}
                    aria-label={clearLabel}
                  >
                    <span>{clearBtnText}</span>
                    <ClearIcon style={{ fontSize: 20 }} />
                  </button>

                  <div className="w-full lg:hidden">
                    <Button
                      variant="primary"
                      size="medium"
                      segment="default"
                      fullWidth
                      disabled={isSearchDisabled}
                      onClick={onSearch}
                      iconRight={<ActionIcon style={{ fontSize: 22 }} />}
                    >
                      {btnText}
                    </Button>
                  </div>

                  <div className="hidden lg:block">
                    <Button
                      variant="primary"
                      size="medium"
                      segment="default"
                      disabled={isSearchDisabled}
                      onClick={onSearch}
                      iconRight={<ActionIcon style={{ fontSize: 22 }} />}
                    >
                      {btnText}
                    </Button>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
