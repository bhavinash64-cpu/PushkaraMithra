"use client";

import { useCallback, useState } from "react";

export interface GeoState {
  coords: [number, number] | null;
  loading: boolean;
  error: string | null;
}

/** On-demand browser geolocation for the "My Location" controls. */
export function useGeolocation() {
  const [state, setState] = useState<GeoState>({
    coords: null,
    loading: false,
    error: null,
  });

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState((s) => ({ ...s, error: "Geolocation unavailable" }));
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          coords: [pos.coords.longitude, pos.coords.latitude],
          loading: false,
          error: null,
        });
      },
      (err) => setState({ coords: null, loading: false, error: err.message }),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  return { ...state, locate };
}
