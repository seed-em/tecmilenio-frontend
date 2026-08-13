import { useEffect } from "react";
import { distanceKm } from "@/hooks/useUserLocation";
import { getCampusSearch } from "@/services/campusSearch/campus";
import type { CampusEstadoFilterOption } from "@/services/campusSearch/campus";

export function useAutoSelectFromLocation(
  enabled: boolean,
  userCoords: { latitude: number; longitude: number } | null,
  regionOptions: Array<{ value: string | number; label: string }>,
  estadoConfig: CampusEstadoFilterOption[],
  lang: "es" | "en",
  selectedRegion: string[],
  selectedEstado: string[],
  onSelect: (regionId: string, estadoId: string) => void
) {
  useEffect(() => {
    if (!enabled || !userCoords || selectedRegion.length || selectedEstado.length || !regionOptions.length || !estadoConfig.length) return;

    let alive = true;

    getCampusSearch({ lang, page: 1, items_per_page: 1000 })
      .then((res) => {
        if (!alive) return;
        const list = Array.isArray(res.campus) ? res.campus : [];

        let bestRegionId: string | null = null;
        let bestEstadoId: string | null = null;
        let bestD = Number.POSITIVE_INFINITY;

        list.forEach((campus) => {
          const loc = campus.field_location;
          const lat = loc?.field_lat;
          const lng = loc?.field_lng;
          if (typeof lat !== "number" || !Number.isFinite(lat)) return;
          if (typeof lng !== "number" || !Number.isFinite(lng)) return;

          const regionId = campus.region?.id;
          const estadoId = campus.estado?.id;
          if (typeof regionId !== "string" || !regionId) return;
          if (typeof estadoId !== "string" || !estadoId) return;

          const d = distanceKm(userCoords, { latitude: lat, longitude: lng });
          if (d < bestD) {
            bestD = d;
            bestRegionId = regionId;
            bestEstadoId = estadoId;
          }
        });

        if (!bestRegionId || !bestEstadoId) return;

        const hasRegion = regionOptions.some((r) => String(r.value) === String(bestRegionId));
        if (!hasRegion) return;

        const estadoEntry = estadoConfig.find((e) => String(e.id) === String(bestEstadoId));
        if (!estadoEntry) return;
        if (String(estadoEntry.region?.id) !== String(bestRegionId)) return;

        onSelect(bestRegionId, bestEstadoId);
      })
      .catch((e) => {
        console.error("Error loading campus list for auto-select:", e);
      });

    return () => {
      alive = false;
    };
  }, [enabled, userCoords, regionOptions, estadoConfig, lang, selectedRegion.length, selectedEstado.length, onSelect]);
}
