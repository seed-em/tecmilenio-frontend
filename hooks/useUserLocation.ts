import { useCallback, useEffect, useState } from "react";

const USER_LOCATION_STORAGE_KEY = "tecmilenio:user-location";

export type StoredUserLocation = {
  latitude: number;
  longitude: number;
  accuracy?: number;
  ts?: number;
};

export type LatLng = { latitude: number; longitude: number };

export function getStoredUserLocationCoords(): LatLng | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredUserLocation>;
    const lat = typeof parsed.latitude === "number" ? parsed.latitude : Number(parsed.latitude);
    const lng = typeof parsed.longitude === "number" ? parsed.longitude : Number(parsed.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { latitude: lat, longitude: lng };
  } catch {
    return null;
  }
}

export function useStoredUserLocationCoords(): LatLng | null {
  const [coords, setCoords] = useState<LatLng | null>(null);

  useEffect(() => {
    let alive = true;
    let permissionStatus: PermissionStatus | null = null;

    const isGranted = () => {
      if (!permissionStatus) return true;
      return permissionStatus.state === "granted";
    };

    const read = () => {
      if (!alive) return;
      if (typeof window === "undefined") return;

      if (!isGranted()) {
        try {
          localStorage.removeItem(USER_LOCATION_STORAGE_KEY);
        } catch {
          // ignore
        }
        setCoords(null);
        return;
      }

      setCoords(getStoredUserLocationCoords());
    };

    const init = async () => {
      if (typeof window === "undefined") return;
      try {
        if ("permissions" in navigator && typeof navigator.permissions?.query === "function") {
          permissionStatus = await navigator.permissions.query({ name: "geolocation" as PermissionName });
          permissionStatus.onchange = () => read();
        }
      } catch {
        permissionStatus = null;
      }
      read();
    };

    init();

    window.addEventListener("user-location-updated", read);
    window.addEventListener("storage", read);
    return () => {
      alive = false;
      window.removeEventListener("user-location-updated", read);
      window.removeEventListener("storage", read);
      if (permissionStatus) permissionStatus.onchange = null;
    };
  }, []);

  return coords;
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

export function sortByDistanceWithCoords<T>(
  items: T[],
  userCoords: LatLng | null,
  getItemCoords: (item: T) => LatLng | null,
): T[] {
  if (!userCoords) return items;

  const withCoords: Array<{ item: T; idx: number; d: number }> = [];
  const withoutCoords: Array<{ item: T; idx: number }> = [];

  items.forEach((item, idx) => {
    const c = getItemCoords(item);
    if (c) {
      withCoords.push({ item, idx, d: distanceKm(userCoords, c) });
    } else {
      withoutCoords.push({ item, idx });
    }
  });

  withCoords.sort((a, b) => {
    if (a.d !== b.d) return a.d - b.d;
    return a.idx - b.idx;
  });

  return [...withCoords.map((x) => x.item), ...withoutCoords.map((x) => x.item)];
}

export type UserLocationCoords = {
  latitude: number;
  longitude: number;
  accuracy?: number;
};

export type UserLocationState = {
  coords: UserLocationCoords | null;
  error: GeolocationPositionError | Error | null;
  isLoading: boolean;
};

export function useUserLocation() {
  const [state, setState] = useState<UserLocationState>({
    coords: null,
    error: null,
    isLoading: false,
  });

  const requestLocation = useCallback(
    (options?: PositionOptions): Promise<UserLocationCoords> => {
      return new Promise((resolve, reject) => {
        if (typeof window === "undefined") {
          const err = new Error("Geolocation is only available in the browser");
          setState({ coords: null, error: err, isLoading: false });
          reject(err);
          return;
        }

        if (!("geolocation" in navigator)) {
          const err = new Error("Geolocation is not supported by this browser");
          setState({ coords: null, error: err, isLoading: false });
          reject(err);
          return;
        }

        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const coords: UserLocationCoords = {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
            };

            try {
              localStorage.setItem(
                USER_LOCATION_STORAGE_KEY,
                JSON.stringify({
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                  accuracy: coords.accuracy,
                  ts: Date.now(),
                }),
              );
              window.dispatchEvent(new Event("user-location-updated"));
            } catch {
              // ignore storage errors
            }

            setState({ coords, error: null, isLoading: false });
            resolve(coords);
          },
          (err) => {
            setState({ coords: null, error: err, isLoading: false });
            reject(err);
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000, ...(options || {}) },
        );
      });
    },
    [],
  );

  return {
    ...state,
    requestLocation,
  };
}
