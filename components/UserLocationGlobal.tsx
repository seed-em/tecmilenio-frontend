"use client";

import { useEffect, useRef, useState } from "react";
import { useStoredUserLocationCoords, useUserLocation } from "@/hooks/useUserLocation";

export default function UserLocationGlobal() {
  const { requestLocation } = useUserLocation();
  const storedCoords = useStoredUserLocationCoords();
  const requestedRef = useRef(false);
  const [permissionState, setPermissionState] = useState<PermissionState | null>(null);

  const hasStoredCoords = Boolean(storedCoords);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("permissions" in navigator) || typeof navigator.permissions?.query !== "function") return;

    let alive = true;
    let status: PermissionStatus | null = null;

    const read = () => {
      if (!alive || !status) return;
      setPermissionState(status.state);
    };

    navigator.permissions
      .query({ name: "geolocation" as PermissionName })
      .then((s) => {
        if (!alive) return;
        status = s;
        read();
        status.onchange = () => read();
      })
      .catch(() => {
        if (!alive) return;
        setPermissionState(null);
      });

    return () => {
      alive = false;
      if (status) status.onchange = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (hasStoredCoords) return;
    if (permissionState === "denied") return;
    if (requestedRef.current) return;
    requestedRef.current = true;

    requestLocation().catch(() => {
      // ignore
    });
  }, [hasStoredCoords, permissionState, requestLocation]);

  return null;
}
