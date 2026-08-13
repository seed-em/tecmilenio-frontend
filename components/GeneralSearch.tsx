"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { Button, Paginator } from "@/components/ui";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import GeneralSearchSkeleton from "@/components/skeleton/GeneralSearchSkeleton";
import {
  getGeneralSearch,
  getGeneralSearchConfig,
  type GeneralSearchConfigResponse,
  type GeneralSearchResponse,
} from "@/services/generalSearch/search";
import {
  buildGeneralSearchFiltersConfig,
  deriveDateValueFromDateFrom,
} from "@/helpers/generalSearchConfig";
import GeneralSearchFilters from "@/components/GeneralSearchFilters";
import type {
  GeneralSearchFiltersConfig,
  GeneralSearchFiltersResultGroup,
  GeneralSearchFiltersValue,
} from "@/components/GeneralSearchFilters";
import { ApiError } from "@/services/apiUrl";
import { getIcon } from "@/utils/icons";
import { trackSearch } from "@/lib/analytics";

export interface GeneralSearchProps {
  lang?: "es" | "en";
  className?: string;
  hiddenH1Text?: string;
  title?: string;
  placeholder?: string;
  offerTypePlaceholder?: string;
  programTypePlaceholder?: string;
  estadoPlaceholder?: string;
  campusPlaceholder?: string;
  resultTypePlaceholder?: string;
  contentTypePlaceholder?: string;
  datePlaceholder?: string;
  clearFiltersText?: string;
  clearFiltersAriaLabel?: string;
  clearFiltersIconName?: string;
  searchButtonText?: string;
  searchButtonIconName?: string;
  newSearchText?: string;
  noResultsText?: string;
  foundNumberMessage?: string;
  noFiltersMessage?: string;
  filterTitle?: string;
  pageText?: string;
  ofText?: string;
}

const getDefaultCopy = (lang: "es" | "en") => {
  if (lang === "en") {
    return {
      title: "Search",
      placeholder: "Search",
      searchButtonText: "Search",
      newSearchText: "New search",
      noResultsText: "No results found.",
      publishedText: "Published on",
      pageText: "Page",
      ofText: "of",
    };
  }

  return {
    title: "Búsqueda",
    placeholder: "Buscar",
    searchButtonText: "Buscar",
    newSearchText: "Nueva búsqueda",
    noResultsText: "No encontramos resultados para tu búsqueda. Por favor, intenta de nuevo.",
    publishedText: "Publicado",
    pageText: "Página",
    ofText: "de",
  };
};

const getTagBadgeClassName = (tag: string): string => {
  const t = (tag || "").trim().toLowerCase();
  if (t.includes("prepa")) return "bg-naranja-preparatoria-100";
  if (t.includes("posgrado") || t.includes("maestr")) return "bg-verde-posgrados-100";
  if (t.includes("skilling")) return "bg-azul-skilling-center-100";
  if (t.includes("profesional") || t.includes("lic")) return "bg-verde-profesional-100";
  return "bg-tono-grises-50";
};

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const stripMarkTags = (s: string): string => {
  return (s || "").replace(/<\/?mark\b[^>]*>/gi, "");
};

const highlightMatches = (text: string, q: string, stopwords?: string[]) => {
  const raw = q.trim();
  if (!raw) return text;

  const terms = raw
    .split(/\s+/g)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);
  if (!terms.length) return text;

  const stopwordSet = new Set((stopwords ?? []).map((s) => s.toLowerCase().trim()));

  // Significant terms are those not in the stopwords list
  const significantTerms = terms.filter((t) => !stopwordSet.has(t.toLowerCase()));

  // Build regex: first the full phrase, then individual significant terms
  const escapedPhrase = escapeRegExp(raw);
  const escapedSignificant = significantTerms.map(escapeRegExp);
  const alternatives = [escapedPhrase, ...escapedSignificant].filter(Boolean);

  if (!alternatives.length) return text;

  const re = new RegExp(`(${alternatives.join("|")})`, "gi");
  const parts = text.split(re);
  if (parts.length <= 1) return text;

  return parts.map((part, i) => {
    if (i % 2 === 1) return <strong key={`hl-${i}`}>{part}</strong>;
    return <span key={`hl-${i}`}>{part}</span>;
  });
};

type SearchResult = NonNullable<GeneralSearchResponse["results"]>[number];

type ResultsView = "skeleton" | "no-filters" | "error" | "no-results" | "results" | "none";

const BADGE_TEXT_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-mulish)",
  WebkitBoxDecorationBreak: "clone",
  boxDecorationBreak: "clone",
};

export const hasActiveFilters = (v: GeneralSearchFiltersValue): boolean => {
  if (v.offerTypeIds?.length) return true;
  if (v.programTypeIds?.length) return true;
  if (v.estadoIds?.length) return true;
  if (v.campusIds?.length) return true;
  if (v.resultGroupId) return true;
  if (v.contentTypeId) return true;
  if (v.contentTypeIds?.length) return true;
  if (v.dateValue) return true;
  return false;
};

const getTypeForFilters = (
  filtersSnapshot: GeneralSearchFiltersValue,
  filtersConfig: GeneralSearchFiltersConfig | null,
): string[] | undefined => {
  if (!filtersSnapshot.resultGroupId) return undefined;
  if (filtersSnapshot.resultGroupId === "downloads") return ["descargables"];

  if (filtersSnapshot.resultGroupId === "pages") {
    if (filtersSnapshot.contentTypeId) return [filtersSnapshot.contentTypeId];
    const pagesGroup = filtersConfig?.resultGroups?.find((g) => g.id === "pages");
    const all = (pagesGroup?.types ?? []).map((t) => t.id).filter(Boolean);
    return all.length ? all : undefined;
  }

  return undefined;
};

const buildSearchRequest = (args: {
  lang: "es" | "en";
  q: string;
  page1: number;
  limit: number;
  filtersSnapshot: GeneralSearchFiltersValue;
  type?: string[];
}) => {
  const { lang, q, page1, limit, filtersSnapshot, type } = args;
  return {
    lang,
    q,
    page: page1 - 1,
    limit,
    offer_type: filtersSnapshot.offerTypeIds,
    program_type: filtersSnapshot.programTypeIds,
    estado: filtersSnapshot.estadoIds,
    campus: filtersSnapshot.campusIds,
    type,
    descargable_type:
      filtersSnapshot.resultGroupId === "downloads"
        ? (filtersSnapshot.contentTypeIds?.length ? filtersSnapshot.contentTypeIds : filtersSnapshot.contentTypeId)
        : undefined,
    date_from: filtersSnapshot.dateValue ? filtersSnapshot.dateValue.replaceAll("-", "") : undefined,
  };
};

const isAbortError = (e: unknown): boolean => (e as { name?: string } | undefined)?.name === "AbortError";

const getSearchErrorMessage = (e: unknown): string => {
  const fallback = "Ocurrió un error al realizar la búsqueda.";
  if (!(e instanceof ApiError) || !e.body || typeof e.body !== "object") return fallback;
  const body = e.body as Record<string, unknown>;
  const msg = typeof body.message === "string" ? body.message : undefined;
  const err = typeof body.error === "string" ? body.error : undefined;
  const errMsg = typeof body.error_message === "string" ? body.error_message : undefined;
  return errMsg || msg || err || fallback;
};

const getResultsView = (s: {
  loading: boolean;
  showSkeleton: boolean;
  isInitialEmptyState: boolean;
  errorMessage: string | null;
  hasLoaded: boolean;
  resultsCount: number;
  hasResponse: boolean;
  hasSearchedByUser: boolean;
}): ResultsView => {
  if (s.loading && s.showSkeleton) return "skeleton";
  if (s.isInitialEmptyState) return "no-filters";
  if (s.errorMessage) return "error";
  if (s.hasLoaded && s.resultsCount === 0 && s.hasResponse && s.hasSearchedByUser) return "no-results";
  if (s.resultsCount > 0) return "results";
  return "none";
};

const formatPublishedDate = (raw: string | undefined, lang: "es" | "en"): string | null => {
  const s = (raw || "").trim();
  if (!s) return null;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  try {
    const localeKey = lang === "en" ? "en-US" : "es-MX";
    return new Intl.DateTimeFormat(localeKey, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return null;
  }
};

const getLastPathSegment = (url: string): string => {
  const clean = url.split("?")[0].split("#")[0];
  return clean.split("/").pop() || "";
};

const getFileNameFromUrl = (downloadUrl?: string): string | undefined => {
  if (!downloadUrl) return undefined;
  const last = getLastPathSegment(downloadUrl);
  if (!last) return undefined;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};

const getFileExtFromUrl = (downloadUrl?: string): string | undefined => {
  if (!downloadUrl) return undefined;
  const last = getLastPathSegment(downloadUrl);
  const dot = last.lastIndexOf(".");
  if (dot <= 0 || dot === last.length - 1) return undefined;
  return last.slice(dot + 1).toUpperCase();
};

const normalizeText = (s?: string): string => (s || "").replace(/\s+/g, " ").trim().toLowerCase();

const getResultDescription = (r: SearchResult): string => {
  const textResult = stripMarkTags((r.text_result_clean || "").trim());
  const heroDesc = stripMarkTags(r.hero_description_clean || "");
  const descBase = textResult || heroDesc;
  const descNorm = normalizeText(descBase);
  return descNorm && descNorm === normalizeText(r.title) ? heroDesc : descBase;
};

type ResultMeta = {
  href: string;
  isDownload: boolean;
  tags: string[];
  titleBadge?: string;
  fileFormat?: string;
  publishedAt: string | null;
  fileSizeFormatted?: string;
  desc: string;
  displayTitle?: string;
  stopwords?: string[];
};

const deriveResultMeta = (r: SearchResult, lang: "es" | "en"): ResultMeta => {
  const isDescargable = r.bundle === "descargables";
  const downloadFile = isDescargable ? r.field_download_file?.[0] : undefined;
  const downloadUrl = downloadFile?.download_url;
  const isDownload = Boolean(downloadUrl);
  const descargableTypeName = isDescargable ? r.field_descargable_type?.[0]?.name : undefined;
  const fileFormatRaw = (downloadFile?.file_format || "").trim();
  const fileName = getFileNameFromUrl(downloadUrl);

  return {
    href: downloadUrl || r.full_url || r.path || r.url || "#",
    isDownload,
    tags: Array.isArray(r.tags) ? r.tags.map((x) => String(x || "").trim()).filter(Boolean) : [],
    titleBadge: isDownload ? descargableTypeName || undefined : undefined,
    fileFormat: fileFormatRaw ? fileFormatRaw.toUpperCase() : getFileExtFromUrl(downloadUrl),
    publishedAt: isDescargable ? formatPublishedDate(r.updated || r.created, lang) : null,
    fileSizeFormatted: downloadFile?.file_size_formatted,
    desc: getResultDescription(r),
    displayTitle: isDownload ? (r.title || "").trim() || fileName || descargableTypeName : r.title,
    stopwords: r.config?.stopwords,
  };
};

const CenteredMessage = ({ text, textClassName }: { text: string; textClassName: string }) => (
  <div className="flex items-center justify-center min-h-[360px] lg:min-h-[520px]">
    <div className="text-center py-12 max-w-[792px] mx-auto w-full">
      <p className={textClassName}>{text}</p>
    </div>
  </div>
);

const ResultBadges = ({ meta, resultId }: { meta: ResultMeta; resultId: string | number }) => (
  <div className="flex flex-wrap gap-4">
    {!meta.isDownload
      ? meta.tags.map((tag) => (
          <div
            key={`tag-${resultId}-${tag}`}
            className={`inline-block px-2 py-1 rounded-[8px] text-sm text-verde-master-dark-500 whitespace-normal break-words ${getTagBadgeClassName(tag)}`}
            style={BADGE_TEXT_STYLE}
          >
            {tag}
          </div>
        ))
      : null}
    {meta.titleBadge ? (
      <div
        className="inline-block bg-verde-master-medium-50 text-verde-master-dark-500 px-2 py-1 rounded-[8px] text-sm whitespace-normal break-words"
        style={BADGE_TEXT_STYLE}
      >
        {meta.titleBadge}
      </div>
    ) : null}
    {meta.fileFormat ? (
      <div
        className="inline-flex items-center gap-2 bg-verde-master-medium-50 text-verde-master-dark-500 px-2 py-1 rounded-[8px] text-sm whitespace-normal break-words"
        style={BADGE_TEXT_STYLE}
      >
        <FileDownloadOutlinedIcon style={{ fontSize: 18 }} />
        {meta.fileFormat}
      </div>
    ) : null}
  </div>
);

const SearchResultRow = ({
  result,
  lang,
  query,
  publishedText,
}: {
  result: SearchResult;
  lang: "es" | "en";
  query: string;
  publishedText: string;
}) => {
  const meta = deriveResultMeta(result, lang);
  const hasBadges = Boolean(meta.titleBadge || meta.fileFormat || meta.tags.length);
  const showDownloadInfo = meta.isDownload && Boolean(meta.publishedAt || meta.fileSizeFormatted);

  return (
    <a
      href={meta.href}
      target={meta.isDownload ? "_blank" : undefined}
      rel={meta.isDownload ? "noopener noreferrer" : undefined}
      className="block p-4 hover:opacity-90 transition-opacity flex flex-col gap-4"
    >
      {hasBadges ? <ResultBadges meta={meta} resultId={result.id} /> : null}

      {meta.displayTitle ? (
        <h6 className="text-xl lg:text-2xl font-bold text-verde-master-dark-500">{meta.displayTitle}</h6>
      ) : null}

      {showDownloadInfo ? (
        <p className="text-verde-master-dark-500 text-base" style={{ fontFamily: "var(--font-mulish)" }}>
          {meta.publishedAt ? `${publishedText} ${meta.publishedAt}` : null}
          {meta.publishedAt && meta.fileSizeFormatted ? ", " : null}
          {meta.fileSizeFormatted ? meta.fileSizeFormatted : null}
        </p>
      ) : null}

      {meta.desc ? (
        <p
          className="text-base text-verde-master-dark-500 leading-relaxed"
          style={{
            fontFamily: "var(--font-mulish)",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {highlightMatches(meta.desc, query, meta.stopwords)}
        </p>
      ) : null}
    </a>
  );
};

export default function GeneralSearch({
  lang: propLang,
  className = "",
  hiddenH1Text,
  title,
  placeholder,
  offerTypePlaceholder,
  programTypePlaceholder,
  estadoPlaceholder,
  campusPlaceholder,
  resultTypePlaceholder,
  contentTypePlaceholder,
  datePlaceholder,
  clearFiltersText,
  clearFiltersAriaLabel,
  clearFiltersIconName,
  searchButtonText,
  searchButtonIconName,
  newSearchText,
  noResultsText,
  foundNumberMessage,
  noFiltersMessage,
  filterTitle,
  pageText,
  ofText,
}: GeneralSearchProps) {
  const { locale } = useGeoLocale();
  const lang = propLang || (locale === "en" ? "en" : "es");
  const tBase = getDefaultCopy(lang);
  const t = {
    ...tBase,
    title: title ?? tBase.title,
    placeholder: placeholder ?? tBase.placeholder,
    searchButtonText: searchButtonText ?? tBase.searchButtonText,
    newSearchText: newSearchText ?? tBase.newSearchText,
    noResultsText: noResultsText ?? tBase.noResultsText,
    foundNumberMessage: foundNumberMessage ?? '',
    publishedText: tBase.publishedText,
    pageText: pageText ?? tBase.pageText,
    ofText: ofText ?? tBase.ofText,
  };

  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [response, setResponse] = useState<GeneralSearchResponse | null>(null);
  const [filtersConfig, setFiltersConfig] = useState<GeneralSearchFiltersConfig | null>(null);
  const [filters, setFilters] = useState<GeneralSearchFiltersValue>({});
  const [enableDateForPages, setEnableDateForPages] = useState(false);
  const hasFetchedInitialRef = useRef(false);
  const initialFromUrlRef = useRef<{ q: string; filters: GeneralSearchFiltersValue; enableDateForPages: boolean } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [hasSearchedByUser, setHasSearchedByUser] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const searchAbortRef = useRef<AbortController | null>(null);
  const searchSeqRef = useRef(0);

  useEffect(() => {
    const updateLimit = () => {
      const next = window.innerWidth < 1024 ? 5 : 10;
      setLimit(next);
    };
    updateLimit();
    window.addEventListener("resize", updateLimit);
    return () => window.removeEventListener("resize", updateLimit);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.documentElement;
    el.dataset.generalSearch = "1";
    window.dispatchEvent(new Event("general-search-presence"));
    return () => {
      delete el.dataset.generalSearch;
      window.dispatchEvent(new Event("general-search-presence"));
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (initialFromUrlRef.current) return;

    const sp = new URLSearchParams(window.location.search);
    const q = (sp.get("q") || "").trim();
    const resultGroupIdRaw = (sp.get("resultGroupId") || "").trim();
    const resultGroupId = resultGroupIdRaw === "pages" || resultGroupIdRaw === "downloads" ? (resultGroupIdRaw as GeneralSearchFiltersResultGroup) : undefined;
    const contentTypeId = (sp.get("contentTypeId") || "").trim() || undefined;
    const offerTypeIds = sp.getAll("offer_type").map((v) => v.trim()).filter(Boolean);
    const programTypeIds = sp.getAll("program_type").map((v) => v.trim()).filter(Boolean);
    const estadoIds = sp.getAll("estado").map((v) => v.trim()).filter(Boolean);
    const campusIds = sp.getAll("campus").map((v) => v.trim()).filter(Boolean);
    const descargableTypes = sp.getAll("descargable_type").map((v) => v.trim()).filter(Boolean);
    const dateFromRaw = (sp.get("date_from") || "").trim();
    const dateValue = (sp.get("dateValue") || "").trim() || undefined;
    const enableDate = sp.get("enableDateForPages") === "1" || sp.get("enableDateForPages") === "true";

    const dateValueFromDateFrom = deriveDateValueFromDateFrom(dateFromRaw);

    const nextFilters: GeneralSearchFiltersValue = {
      ...filters,
      ...(resultGroupId ? { resultGroupId } : null),
      ...(contentTypeId ? { contentTypeId } : null),
      ...(offerTypeIds.length ? { offerTypeIds } : null),
      ...(programTypeIds.length ? { programTypeIds } : null),
      ...(estadoIds.length ? { estadoIds } : null),
      ...(campusIds.length ? { campusIds } : null),
      ...(descargableTypes.length ? { contentTypeIds: descargableTypes, contentTypeId: undefined } : null),
      ...((dateValueFromDateFrom || dateValue) ? { dateValue: dateValueFromDateFrom || dateValue } : null),
    };

    initialFromUrlRef.current = { q, filters: nextFilters, enableDateForPages: enableDate };
    setEnableDateForPages(enableDate);
    if (q) setQuery(q);
    if (
      resultGroupId ||
      contentTypeId ||
      offerTypeIds.length ||
      programTypeIds.length ||
      estadoIds.length ||
      campusIds.length ||
      descargableTypes.length ||
      dateValue
    )
      setFilters(nextFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let alive = true;
    getGeneralSearchConfig(lang)
      .then((cfg: GeneralSearchConfigResponse) => {
        if (!alive) return;
        setFiltersConfig(buildGeneralSearchFiltersConfig(cfg));
      })
      .catch((e) => {
        console.error("Error loading general search config:", e);
        if (!alive) return;
        setFiltersConfig(null);
      });
    return () => {
      alive = false;
    };
  }, [lang]);

  const totalPages = response?.total_pages || 1;
  const totalRaw = response?.total;
  const total = useMemo(() => {
    if (typeof totalRaw === "number") return totalRaw;
    const n = Number(totalRaw);
    return Number.isFinite(n) ? n : 0;
  }, [totalRaw]);

  const results = response?.results || [];

  const resolvedFilterTitle = (filterTitle || "").trim() || "Filtros";
  const resolvedNoFiltersMessage = (noFiltersMessage || "").trim() || t.noResultsText;

  const hasQuery = Boolean(query.trim());
  const isInitialEmptyState = hasLoaded && !loading && !errorMessage && !hasQuery && !hasActiveFilters(filters);

  const fetchPage = async (
    page1: number,
    filtersSnapshot: GeneralSearchFiltersValue = filters,
    qOverride?: string,
    allowEmptyQuery = false,
    triggeredByUser = true,
    showSkeletonWhileLoading = triggeredByUser
  ) => {
    const reqSeq = ++searchSeqRef.current;
    searchAbortRef.current?.abort();
    const abort = new AbortController();
    searchAbortRef.current = abort;

    const qRaw = qOverride ?? query;
    const q = qRaw.trim();
    if (!q && !allowEmptyQuery) return;

    const typeForSnapshot = getTypeForFilters(filtersSnapshot, filtersConfig);

    setShowSkeleton(showSkeletonWhileLoading);
    if (triggeredByUser) setHasSearchedByUser(true);
    setLoading(true);
    setHasLoaded(false);
    setCurrentPage(page1);
    setErrorMessage(null);

    try {
      const data = await getGeneralSearch(
        buildSearchRequest({ lang, q, page1, limit, filtersSnapshot, type: typeForSnapshot }),
        { signal: abort.signal },
      );

      if (abort.signal.aborted || reqSeq !== searchSeqRef.current) return;
      if (data?.error_message) {
        setErrorMessage(data.error_message);
        setResponse(null);
      } else {
        setResponse(data);
      }
    } catch (e) {
      if (isAbortError(e)) return;

      console.error("Error searching:", e);
      setErrorMessage(getSearchErrorMessage(e));
      setResponse(null);
    } finally {
      if (reqSeq !== searchSeqRef.current) return;
      setLoading(false);
      setShowSkeleton(false);
      setHasLoaded(true);
    }
  };

  const onSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const term = query.trim();
    if (term) {
      trackSearch({ search_term: term, search_scope: "general" });
    }
    fetchPage(1, filters, undefined, false, true);
  };

  const onNewSearch = () => {
    fetchPage(1, filters, undefined, false, true);
  };

  useEffect(() => {
    if (hasFetchedInitialRef.current) return;
    if (loading) return;
    hasFetchedInitialRef.current = true;

    const snap = initialFromUrlRef.current;
    const q0 = snap?.q ?? "";
    const f0 = snap?.filters ?? filters;

    const hasQuery0 = Boolean(q0.trim());
    const hasFilters0 = hasActiveFilters(f0);
    if (!hasQuery0 && !hasFilters0) {
      setErrorMessage(null);
      setResponse(null);
      setHasLoaded(true);
      return;
    }

    setHasSearchedByUser(true);
    fetchPage(1, f0, q0, true, false, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, limit]);

  const onFiltersChange = (next: GeneralSearchFiltersValue) => {
    setFilters(next);
    const hasQueryNow = Boolean(query.trim());
    if (hasQueryNow) fetchPage(1, next, undefined, false, true);
    else if (hasActiveFilters(next)) fetchPage(1, next, "", true, true);
  };

  const onClearFilters = () => {
    setFilters({});
    setQuery("");
    setCurrentPage(1);
    setErrorMessage(null);
    setResponse(null);
    setHasLoaded(true);
    setHasSearchedByUser(false);
  };

  const rowsForSkeleton = limit;

  const filtersPlaceholders = useMemo(
    () => ({
      offerType: offerTypePlaceholder,
      programType: programTypePlaceholder,
      estado: estadoPlaceholder,
      campus: campusPlaceholder,
      resultType: resultTypePlaceholder,
      contentType: contentTypePlaceholder,
      date: datePlaceholder,
      clearText: clearFiltersText,
      clearAriaLabel: clearFiltersAriaLabel,
      clearIconName: clearFiltersIconName,
    }),
    [
      offerTypePlaceholder,
      programTypePlaceholder,
      estadoPlaceholder,
      campusPlaceholder,
      resultTypePlaceholder,
      contentTypePlaceholder,
      datePlaceholder,
      clearFiltersText,
      clearFiltersAriaLabel,
      clearFiltersIconName,
    ]
  );

  const ActionIcon = useMemo(() => {
    return searchButtonIconName ? getIcon(searchButtonIconName, ArrowForwardIcon) : ArrowForwardIcon;
  }, [searchButtonIconName]);

  const resultsView = getResultsView({
    loading,
    showSkeleton,
    isInitialEmptyState,
    errorMessage,
    hasLoaded,
    resultsCount: results.length,
    hasResponse: Boolean(response),
    hasSearchedByUser,
  });

  return (
    <section className={`w-full ${className}`.trim()}>
      {hiddenH1Text ? <h1 className="sr-only">{hiddenH1Text}</h1> : null}
      <div className="w-full lg:max-w-content mx-auto">
        <div className="w-full">
          <div
            className={`bg-verde-master-dark-500 px-4 lg:px-10 py-6 lg:py-12 lg:static sticky top-0 z-30 ${
              mobileFiltersOpen ? "rounded-br-0 lg:rounded-br-[56px]" : "rounded-br-[32px]"
            }`}
          >
            <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 lg:items-center lg:justify-start">
              <form onSubmit={onSubmit} className="flex-1 w-full lg:max-w-[792px]">
                <div className="relative w-full">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.placeholder}
                    className="w-full bg-blanco rounded-full h-12 pl-5 pr-12 text-verde-master-dark-500"
                    style={{ fontFamily: "var(--font-mulish)" }}
                  />
                  <Button
                    type="submit"
                    aria-label={t.searchButtonText}
                    variant="primary"
                    segment="view-more"
                    size="small"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-verde-master-dark-500"
                    textClassName="!px-0 !py-0 !bg-transparent !shadow-none"
                    iconCircleClassName="!hidden"
                    disabled={loading || query.trim().length < 3}
                  >
                    <SearchIcon />
                  </Button>
                </div>
              </form>

              <div
                className={`flex items-center gap-3 lg:gap-6 shrink-0 transition-all duration-300 ease-in-out w-full lg:w-auto ${
                  mobileFiltersOpen ? "justify-start" : "justify-end"
                }`}
              >
                <Button
                  variant="primary"
                  segment="default"
                  size="medium"
                  focus="primary-a-dark"
                  onClick={onNewSearch}
                  disabled={loading || query.trim().length < 3}
                  iconRight={<ActionIcon style={{ fontSize: 24 }} />}
                  fullWidth={!mobileFiltersOpen}
                >
                  {t.searchButtonText}
                </Button>
              </div>
            </div>

            <button
              type="button"
              className="cursor-pointer lg:hidden w-full mt-6 flex items-center justify-between text-blanco font-extrabold text-xl"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              aria-expanded={mobileFiltersOpen}
            >
              <span>{resolvedFilterTitle}</span>
              <KeyboardArrowDownIcon
                className={`transition-transform duration-300 ease-in-out ${mobileFiltersOpen ? "rotate-180" : "rotate-0"}`}
              />
            </button>
          </div>
        </div>

        <div>
          <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-6 lg:gap-10 items-start">
            <div className="hidden lg:block">
              <GeneralSearchFilters
                config={filtersConfig}
                title={resolvedFilterTitle}
                placeholders={filtersPlaceholders}
                value={filters}
                enableDateForPages={enableDateForPages}
                onChange={onFiltersChange}
                onClear={onClearFilters}
              />
            </div>

            <div>
              <div
                className={`lg:hidden overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                  mobileFiltersOpen ? "opacity-100 max-h-[1200px] mb-6" : "opacity-0 max-h-0"
                }`}
                aria-hidden={!mobileFiltersOpen}
              >
                <div className="lg:pt-6">
                  <GeneralSearchFilters
                    config={filtersConfig}
                    title={resolvedFilterTitle}
                    placeholders={filtersPlaceholders}
                    value={filters}
                    enableDateForPages={enableDateForPages}
                    hideTitle
                    onChange={onFiltersChange}
                    onClear={onClearFilters}
                  />
                </div>
              </div>

              {resultsView === "skeleton" ? (
                <GeneralSearchSkeleton rows={rowsForSkeleton} includeFilters={false} />
              ) : null}

              {resultsView === "no-filters" ? (
                <CenteredMessage
                  text={resolvedNoFiltersMessage}
                  textClassName="text-tono-grises-500 text-[20px] font-bold lg:text-[24px]"
                />
              ) : null}

              {resultsView === "error" && errorMessage ? (
                <CenteredMessage
                  text={errorMessage}
                  textClassName="text-tono-grises-500 text-[20px] font-bold lg:text-[24px]"
                />
              ) : null}

              {resultsView === "no-results" ? (
                <CenteredMessage
                  text={t.noResultsText}
                  textClassName="text-tono-grises-500 text-[28px] font-bold lg:text-[40px]"
                />
              ) : null}

              {resultsView === "results" ? (
                <>
                  <p className="text-verde-master-dark-500 my-6 lg:text-[20px] px-4 lg:px-0">
                    <strong>{total}</strong> {t.foundNumberMessage}
                  </p>

                  <div className="flex flex-col gap-4">
                    {results.map((r) => (
                      <SearchResultRow
                        key={`${r.type || "result"}-${r.id}`}
                        result={r}
                        lang={lang}
                        query={query}
                        publishedText={t.publishedText}
                      />
                    ))}
                  </div>

                  <div className="flex flex-col items-center gap-2 mb-12 mt-6">
                    <p className="text-sm text-verde-master-dark-500" style={{ fontFamily: "var(--font-mulish)" }}>
                      <strong>
                        {t.pageText} {currentPage}
                      </strong>{" "}
                      {t.ofText} {totalPages}
                    </p>
                    <Paginator
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={(p) => {
                        const hasQueryNow = Boolean(query.trim());
                        const allowEmpty = !hasQueryNow && hasActiveFilters(filters);
                        fetchPage(p, filters, undefined, allowEmpty, true);
                      }}
                      showMoreIndicator={results.length > (limit / 2)}
                    />
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
