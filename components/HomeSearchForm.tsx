"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Button, MultiSelect, type MultiSelectOption } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { getGeneralSearchConfig, type GeneralSearchConfigResponse } from "@/services/generalSearch/search";
import { distanceKm, sortByDistanceWithCoords, useStoredUserLocationCoords } from "@/hooks/useUserLocation";
import { trackSearch } from "@/lib/analytics";

export default function HomeSearchForm({
  lang: propLang,
  title,
  placeholder1,
  placeholder2,
  placeholder3,
  buttonText,
  buttonHref,
  buttonIconName,
  className = "",
}: {
  lang?: "es" | "en";
  title?: string;
  placeholder1?: string;
  placeholder2?: string;
  placeholder3?: string;
  buttonText?: string;
  buttonHref?: string;
  buttonIconName?: string;
  className?: string;
}) {
  const { locale } = useGeoLocale();
  const pathname = usePathname();
  const langFromPath = ((pathname?.split("/")[1] || "") as string).toLowerCase() === "en" ? "en" : "es";
  const lang = propLang || langFromPath || (locale === "en" ? "en" : "es");
  const router = useRouter();

  const [config, setConfig] = useState<GeneralSearchConfigResponse | null>(null);
  const userCoords = useStoredUserLocationCoords();

  const [didAutoSelectFromLocation, setDidAutoSelectFromLocation] = useState(false);

  const [offerTypeIds, setOfferTypeIds] = useState<string[]>([]);
  const [estadoIds, setEstadoIds] = useState<string[]>([]);
  const [q, setQ] = useState<string>("");

  useEffect(() => {
    let alive = true;
    getGeneralSearchConfig(lang)
      .then((cfg) => {
        if (!alive) return;
        setConfig(cfg);
      })
      .catch(() => {
        if (!alive) return;
        setConfig(null);
      });
    return () => {
      alive = false;
    };
  }, [lang]);

  const offerTypeOptions = useMemo<MultiSelectOption[]>(() => {
    const raw = config?.offer_types ?? [];

    const weightToNumber = (w: unknown): number => {
      const n = typeof w === "number" ? w : Number(String(w ?? ""));
      return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
    };

    return raw
      .slice()
      .sort((a, b) => {
        const wa = weightToNumber(a.field_weight);
        const wb = weightToNumber(b.field_weight);
        if (wa !== wb) return wa - wb;
        return String(a.name || "").localeCompare(String(b.name || ""));
      })
      .map((o) => ({ value: String(o.id), label: o.name }));
  }, [config]);

  const nearestEstadoId = useMemo<string | null>(() => {
    const raw = config?.estado ?? [];
    const sorted = sortByDistanceWithCoords(raw, userCoords, (e) => {
      if (!userCoords) return null;
      const campus = e.campus ?? [];
      let best: { latitude: number; longitude: number } | null = null;
      let bestD = Number.POSITIVE_INFINITY;

      campus.forEach((c) => {
        const lat = c.field_location?.field_lat;
        const lng = c.field_location?.field_lng;
        if (typeof lat !== "number" || !Number.isFinite(lat)) return;
        if (typeof lng !== "number" || !Number.isFinite(lng)) return;
        const d = distanceKm(userCoords, { latitude: lat, longitude: lng });
        if (d < bestD) {
          bestD = d;
          best = { latitude: lat, longitude: lng };
        }
      });

      return best;
    });

    const firstWithCoords = sorted.find((e) => {
      const campus = e.campus ?? [];
      return campus.some((c) => {
        const lat = c.field_location?.field_lat;
        const lng = c.field_location?.field_lng;
        return typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng);
      });
    });

    return firstWithCoords ? String(firstWithCoords.id) : null;
  }, [config, userCoords]);

  useEffect(() => {
    if (didAutoSelectFromLocation) return;
    if (!userCoords) return;
    if (!nearestEstadoId) return;
    if (estadoIds.length) return;
    setDidAutoSelectFromLocation(true);
    setEstadoIds([nearestEstadoId]);
  }, [didAutoSelectFromLocation, estadoIds.length, nearestEstadoId, userCoords]);

  const estadoOptions = useMemo<MultiSelectOption[]>(() => {
    const raw = config?.estado ?? [];
    const sorted = sortByDistanceWithCoords(raw, userCoords, (e) => {
      if (!userCoords) return null;
      const campus = e.campus ?? [];
      let best: { latitude: number; longitude: number } | null = null;
      let bestD = Number.POSITIVE_INFINITY;

      campus.forEach((c) => {
        const lat = c.field_location?.field_lat;
        const lng = c.field_location?.field_lng;
        if (typeof lat !== "number" || !Number.isFinite(lat)) return;
        if (typeof lng !== "number" || !Number.isFinite(lng)) return;
        const d = distanceKm(userCoords, { latitude: lat, longitude: lng });
        if (d < bestD) {
          bestD = d;
          best = { latitude: lat, longitude: lng };
        }
      });

      return best;
    });

    return sorted.map((e) => ({ value: String(e.id), label: e.name }));
  }, [config, userCoords]);

  const ActionIcon = useMemo(() => {
    return buttonIconName ? getIcon(buttonIconName, ArrowForwardIcon) : ArrowForwardIcon;
  }, [buttonIconName]);

  const resolvedTitle = (title || "").trim();
  const ph1 = (placeholder1 || (lang === "en" ? "Choose program level" : "Elige nivel educativo")).trim();
  const ph2 = (placeholder2 || (lang === "en" ? "Choose a state" : "Elige un estado")).trim();
  const ph3 = (placeholder3 || (lang === "en" ? "Search by name" : "Busca palabras clave")).trim();
  const btnText = (buttonText || (lang === "en" ? "Search program" : "Busca el programa para ti")).trim();
  const rawHref = (buttonHref || "/resultados-de-busqueda").trim() || "/resultados-de-busqueda";

  const isSearchDisabled =
    (q.trim().length > 0 && q.trim().length < 3) ||
    (q.trim().length === 0 && offerTypeIds.length === 0 && estadoIds.length === 0);

  const resolveHrefWithLocale = (href: string): string => {
    const seg = (pathname?.split("/")[1] || "").toLowerCase();
    const prefix = seg === "en" ? "/en" : "/es";

    if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(href)) return href;
    if (href.startsWith("/en/") || href === "/en") return href;
    if (href.startsWith("/es/") || href === "/es") return href;
    if (!href.startsWith("/")) return `${prefix}/${href}`;
    if (href === "/") return prefix;
    return `${prefix}${href}`;
  };

  const onSearch = () => {
    const term = q.trim();
    if (term || offerTypeIds.length || estadoIds.length) {
      trackSearch({
        search_term: term,
        search_scope: "home",
        filters: {
          offer_type: offerTypeIds,
          estado: estadoIds,
        },
      });
    }
    const href = resolveHrefWithLocale(rawHref);
    if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(href)) {
      window.location.href = href;
      return;
    }

    const url = new URL(href, typeof window !== "undefined" ? window.location.origin : "http://localhost");
    const sp = new URLSearchParams(url.search);

    if (q.trim()) sp.set("q", q.trim());

    sp.delete("offer_type");
    offerTypeIds.forEach((id) => sp.append("offer_type", id));

    sp.delete("estado");
    estadoIds.forEach((id) => sp.append("estado", id));

    sp.delete("campus");
    if (estadoIds.length && config?.estado?.length) {
      const campusIds = config.estado
        .filter((e) => estadoIds.includes(String(e.id)))
        .flatMap((e) => (e.campus ?? []).map((c) => String(c.id)))
        .filter(Boolean);

      const uniqueCampusIds = Array.from(new Set(campusIds));

      uniqueCampusIds.forEach((id) => sp.append("campus", id));
    }

    if (estadoIds.length && config?.tipos_de_resultado?.length) {
      sp.set("resultGroupId", "pages");

      const pagesGroup = config.tipos_de_resultado.find((g) => (g.name || "").toLowerCase().includes("pagina"));
      const programaType = (pagesGroup?.types ?? []).find((t) => (t.name || "").toLowerCase().includes("program"));
      if (programaType?.id) sp.set("contentTypeId", String(programaType.id));
    }

    const final = `${url.pathname}?${sp.toString()}`;
    router.push(final);
  };

  const inputBaseClass =
    "w-full bg-blanco rounded-[8px] h-12 px-4 pr-12 flex items-center justify-between text-verde-master-dark-500 border-2 border-transparent hover:border-verde-master-bright-500 focus:outline-none focus:ring-2 focus:ring-verde-master-medium-500 text-sm lg:text-base";

  return (
    <section className={`w-full ${className}`.trim()}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="relative">
          {resolvedTitle ? (
            <div className="absolute left-0 top-0 z-20 max-w-[217px] lg:max-w-[421px] inline-flex bg-white rounded-br-[32px] lg:rounded-br-[56px] pl-4 lg:pl-8 pr-8 lg:pr-10 py-4 lg:py-6">
              <h5 className="text-verde-master-dark-500 font-extrabold leading-[0.95] text-[28px] lg:text-[32px]">
                {resolvedTitle}
              </h5>
            </div>
          ) : null}

          <div className="pt-[63px] lg:pt-[72px]">
            <div className="bg-verde-master-dark-500 rounded-tr-[32px] lg:rounded-tr-[56px] rounded-bl-[32px] lg:rounded-bl-[56px] pt-[56px] lg:pt-16">
              <div className="px-6 lg:px-[56px] py-6 lg:py-8 pb-8">
                <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-stretch lg:items-center justify-center">
                  <div className="w-full lg:max-w-[320px]">
                    <MultiSelect
                      options={offerTypeOptions}
                      value={offerTypeIds}
                      onChange={setOfferTypeIds}
                      placeholder={ph1}
                      className="!max-w-none lg:!max-w-none"
                      buttonClassName="rounded-[8px] h-12"
                    />
                  </div>

                  <div className="w-full lg:max-w-[320px]">
                    <MultiSelect
                      options={estadoOptions}
                      value={estadoIds}
                      onChange={setEstadoIds}
                      placeholder={ph2}
                      className="!max-w-none lg:!max-w-none"
                      buttonClassName="rounded-[8px] h-12"
                    />
                  </div>

                  <div className="relative w-full lg:max-w-[360px]">
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder={ph3}
                      className={inputBaseClass}
                      style={{ fontFamily: "var(--font-mulish)" }}
                      aria-label={ph3}
                      title={ph3}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-verde-master-dark-500 pointer-events-none">
                      <SearchIcon />
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center">
                  <div className="w-full lg:hidden">
                    <Button
                      variant="primary"
                      size="medium"
                      segment="default"
                      focus="primary-a-dark"
                      fullWidth
                      disabled={isSearchDisabled}
                      onClick={onSearch}
                      iconRight={<ActionIcon style={{ fontSize: 24 }} />}
                    >
                      {btnText}
                    </Button>
                  </div>

                  <div className="hidden lg:block">
                    <Button
                      variant="primary"
                      size="medium"
                      focus="primary-a-dark"
                      segment="default"
                      disabled={isSearchDisabled}
                      onClick={onSearch}
                      iconRight={<ActionIcon style={{ fontSize: 24 }} />}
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
