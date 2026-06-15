"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { IllustratedMap } from "./IllustratedMap";
import { MapMarker } from "./MapMarker";
import { LeftToolbar } from "./LeftToolbar";
import { RightControls } from "./RightControls";
import { LocationDetail } from "./LocationDetail";
import { LOCATIONS, MAP_CENTER, MAP_ZOOM } from "@/data/locations";
import type { ToolItem } from "@/data/mapTools";
import type { MapAssistantCommand, MapLocation } from "@/lib/types";
import { useGeolocation } from "@/hooks/useGeolocation";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

interface ProjectedMarker {
  loc: MapLocation;
  x: number;
  y: number;
}

interface Props {
  command?: MapAssistantCommand | null;
}

/**
 * Isolated map module — the hero of the experience (≈85% of the screen).
 * Uses Mapbox GL JS when NEXT_PUBLIC_MAPBOX_TOKEN is present, otherwise
 * falls back to a cinematic illustrated Godavari basemap. Markers, toolbar
 * and controls are overlaid as floating glass.
 */
export function InteractiveMap({ command }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [satellite, setSatellite] = useState(true);
  const [activeTool, setActiveTool] = useState<ToolItem["id"] | null>(null);
  const [selected, setSelected] = useState<MapLocation | null>(null);
  const [projected, setProjected] = useState<ProjectedMarker[]>([]);
  const geo = useGeolocation();

  const usingMapbox = Boolean(TOKEN);

  const visibleLocations = useMemo(() => {
    if (!activeTool || activeTool === "my-location") return LOCATIONS;
    return LOCATIONS.filter((l) => l.category === activeTool);
  }, [activeTool]);

  // ---- Mapbox lifecycle (dynamically imported so it never blocks SSR) ----
  useEffect(() => {
    if (!usingMapbox || !containerRef.current || mapRef.current) return;
    let cancelled = false;

    (async () => {
      const mapboxgl = (await import("mapbox-gl")).default;
      if (cancelled || !containerRef.current) return;
      mapboxgl.accessToken = TOKEN as string;

      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/satellite-streets-v12",
        center: MAP_CENTER,
        zoom: MAP_ZOOM,
        pitch: 48,
        bearing: -12,
        attributionControl: false,
        antialias: true,
      });

      map.on("load", () => {
        if (cancelled) return;
        setReady(true);
        project(map);
      });
      map.on("move", () => project(map));
      map.on("render", () => project(map));

      mapRef.current = map;
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usingMapbox]);

  // Re-project lng/lat markers into pixel space whenever the map moves.
  function project(map: any) {
    setProjected(
      LOCATIONS.map((loc) => {
        const p = map.project(loc.coordinates);
        return { loc, x: p.x, y: p.y };
      }),
    );
  }

  // ---- Fly to located position ----
  useEffect(() => {
    if (geo.coords && mapRef.current) {
      mapRef.current.flyTo({ center: geo.coords, zoom: 15, speed: 0.8 });
    }
  }, [geo.coords]);

  // ---- Layer (satellite/streets) toggle ----
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    mapRef.current.setStyle(
      satellite
        ? "mapbox://styles/mapbox/satellite-streets-v12"
        : "mapbox://styles/mapbox/standard",
    );
  }, [satellite, ready]);

  const handleZoom = (delta: number) => {
    if (mapRef.current) {
      mapRef.current.easeTo({ zoom: mapRef.current.getZoom() + delta });
    }
  };

  useEffect(() => {
    if (!command) return;

    if (command.category) {
      setActiveTool(command.category);
    }

    const target =
      LOCATIONS.find((location) => location.id === command.locationId) ??
      LOCATIONS.find((location) => location.category === command.category);

    if (!target) return;

    setSelected(target);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: target.coordinates,
        zoom: Math.max(mapRef.current.getZoom(), 15),
        speed: 0.75,
        curve: 1.35,
        essential: true,
      });
    }
  }, [command]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2rem] shadow-glass-lg ring-1 ring-white/40">
      {/* Basemap layer */}
      {usingMapbox ? (
        <div ref={containerRef} className="absolute inset-0" />
      ) : (
        <IllustratedMap />
      )}

      {/* subtle top/bottom gradient so floating chrome always reads */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/10 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/15 to-transparent" />

      {command && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2">
          <div className="glass rounded-full px-4 py-2 text-center text-[12px] font-bold text-ink shadow-float">
            AI map action: {command.label}
          </div>
        </div>
      )}

      {/* Markers overlay */}
      <div className="pointer-events-none absolute inset-0">
        {usingMapbox
          ? projected
              .filter((p) =>
                visibleLocations.some((v) => v.id === p.loc.id),
              )
              .map((p, i) => (
                <span key={p.loc.id} className="pointer-events-auto">
                  <MapMarker
                    location={p.loc}
                    x={p.x}
                    y={p.y}
                    index={i}
                    active={selected?.id === p.loc.id}
                    onSelect={setSelected}
                  />
                </span>
              ))
          : visibleLocations.map((loc, i) => (
              <span key={loc.id} className="pointer-events-auto">
                <MapMarker
                  location={loc}
                  x={`${loc.position.x * 100}%`}
                  y={`${loc.position.y * 100}%`}
                  index={i}
                  active={selected?.id === loc.id}
                  onSelect={setSelected}
                />
              </span>
            ))}
      </div>

      {/* "You are here" pin on illustrated map after locating */}
      {!usingMapbox && geo.coords && (
        <div className="absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2">
          <span className="block h-4 w-4 rounded-full border-2 border-white bg-brand shadow-[0_0_0_6px_rgba(10,132,255,0.25)]" />
        </div>
      )}

      {/* Floating chrome */}
      <div className="absolute left-3 top-1/2 z-40 -translate-y-1/2">
        <LeftToolbar
          active={activeTool}
          onSelect={(id) =>
            id === "my-location"
              ? geo.locate()
              : setActiveTool((cur) => (cur === id ? null : id))
          }
        />
      </div>

      <div className="absolute right-3 top-4 z-40">
        <RightControls
          onZoomIn={() => handleZoom(0.8)}
          onZoomOut={() => handleZoom(-0.8)}
          onLocate={geo.locate}
          onToggleLayers={() => setSatellite((s) => !s)}
          locating={geo.loading}
        />
      </div>

      {/* Selected location popover */}
      <div className="absolute bottom-4 left-1/2 z-40 -translate-x-1/2">
        <LocationDetail location={selected} onClose={() => setSelected(null)} />
      </div>

      {/* Fallback notice (only without a token) */}
      {!usingMapbox && (
        <span className="pointer-events-none absolute bottom-2 right-3 z-20 rounded-full bg-white/50 px-2.5 py-1 text-[10px] font-medium text-ink-muted backdrop-blur">
          Illustrated preview · add Mapbox token for live map
        </span>
      )}
    </div>
  );
}
