"use client";

import { useEffect, useRef, useState } from "react";
import {
  AP_BOUNDARY, AP_BOUNDS, DISTRICTS, FEATURES, GODAVARI_BOUNDS, OPS_LAYERS, toLatLng,
} from "@/data/command";
import type { LngLat, OpsFeature, OpsLayerKey } from "@/lib/command/types";

const DARK = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const LABELS = "https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png";

const COLOR: Record<OpsLayerKey, string> = Object.fromEntries(
  OPS_LAYERS.map((l) => [l.key, l.color]),
) as Record<OpsLayerKey, string>;
const CLUSTERED = new Set(OPS_LAYERS.filter((l) => l.cluster).map((l) => l.key));

export type MapCommand =
  | { id: number; type: "ap" | "godavari" }
  | { id: number; type: "point"; at: LngLat; zoom?: number };

interface Props {
  layers: Record<OpsLayerKey, boolean>;
  command?: MapCommand | null;
  onSelect?: (f: OpsFeature) => void;
  onReady?: () => void;
}

export function CommandMap({ layers, command, onSelect, onReady }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const groupsRef = useRef<Partial<Record<OpsLayerKey, any>>>({});
  const [ready, setReady] = useState(false);
  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet.markercluster");
      if (cancelled || !ref.current || mapRef.current) return;
      LRef.current = L;

      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const map = L.map(ref.current, {
        zoomControl: false, attributionControl: false, minZoom: 6, maxZoom: 17,
        zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 110,
        maxBounds: AP_BOUNDS, maxBoundsViscosity: 1.0, preferCanvas: true,
        fadeAnimation: true, zoomAnimation: true, inertia: true,
      });
      mapRef.current = map;
      const r = window.devicePixelRatio > 1 ? "@2x" : "";

      L.tileLayer(DARK.replace("{r}", r), { subdomains: "abcd", maxZoom: 20, crossOrigin: true, keepBuffer: 4 }).addTo(map);

      map.createPane("ccMask").style.zIndex = "350";
      map.createPane("ccBoundary").style.zIndex = "360";
      const lp = map.createPane("ccLabels"); lp.style.zIndex = "370"; lp.style.pointerEvents = "none";
      L.tileLayer(LABELS.replace("{r}", r), { subdomains: "abcd", maxZoom: 20, crossOrigin: true, pane: "ccLabels", opacity: 0.85 }).addTo(map);
      const dp = map.createPane("ccDistricts"); dp.style.zIndex = "480";
      map.createPane("ccFeatures").style.zIndex = "500";

      buildMask(L, map);
      buildBoundary(L, map);
      buildDistricts(L, map);
      buildLayers(L, map, reduce);

      map.fitBounds(AP_BOUNDS, fitPad());
      if (!reduce) {
        map.setZoom(map.getZoom() - 0.5, { animate: false });
        map.whenReady(() => setTimeout(() => { map.invalidateSize(); map.flyToBounds(AP_BOUNDS, { duration: 1.5, easeLinearity: 0.2, ...fitPad() }); }, 90));
      } else {
        map.whenReady(() => setTimeout(() => map.invalidateSize(), 60));
      }

      if (!cancelled) { setReady(true); onReady?.(); }
    })();
    return () => { cancelled = true; if (mapRef.current) { try { mapRef.current.remove(); } catch { /* noop */ } mapRef.current = null; } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function fitPad() {
    const w = ref.current?.clientWidth ?? window.innerWidth;
    const wide = w >= 1024;
    return { paddingTopLeft: [wide ? 360 : 24, wide ? 96 : 90] as [number, number], paddingBottomRight: [wide ? 360 : 24, wide ? 60 : 60] as [number, number] };
  }

  /** Dim everything outside Andhra Pradesh (world polygon with an AP-shaped hole). */
  function buildMask(L: any, map: any) {
    const world: [number, number][] = [[-85, -200], [-85, 200], [85, 200], [85, -200]];
    const hole = AP_BOUNDARY.map(toLatLng);
    L.polygon([world, hole], { pane: "ccMask", stroke: false, fill: true, fillColor: "#04070e", fillOpacity: 0.8, interactive: false }).addTo(map);
  }

  /** Subtle cyan glow along the state boundary. */
  function buildBoundary(L: any, map: any) {
    const ring = [...AP_BOUNDARY, AP_BOUNDARY[0]].map(toLatLng);
    const base = { pane: "ccBoundary", lineJoin: "round" as const, lineCap: "round" as const, interactive: false };
    L.polyline(ring, { ...base, color: "#22d3ee", weight: 11, opacity: 0.1 }).addTo(map);
    L.polyline(ring, { ...base, color: "#22d3ee", weight: 4, opacity: 0.28 }).addTo(map);
    L.polyline(ring, { ...base, color: "#7df0ff", weight: 1.5, opacity: 0.85 }).addTo(map);
  }

  function buildDistricts(L: any, map: any) {
    DISTRICTS.forEach((d) => {
      const focus = !!d.focus;
      const dot = focus
        ? `<span style="position:relative;display:flex;width:11px;height:11px"><span class="cc-pulse" style="position:absolute;inset:0;border-radius:50%;background:#22d3ee"></span><span style="position:relative;width:11px;height:11px;border-radius:50%;background:#22d3ee;box-shadow:0 0 10px #22d3ee"></span></span>`
        : `<span style="width:7px;height:7px;border-radius:50%;background:#5a83c0;box-shadow:0 0 6px rgba(90,131,192,.7)"></span>`;
      const html =
        `<div style="display:flex;align-items:center;gap:7px;transform:translate(8px,-50%)">` +
        dot +
        `<div style="display:flex;flex-direction:column;line-height:1.05"><span class="cc-dnode-label" style="${focus ? "" : "opacity:.72;font-size:10px"}">${d.name}</span>` +
        (focus ? `<span class="cc-dnode-sub">${d.units} units · ${d.incidents} active</span>` : "") +
        `</div></div>`;
      const m = L.marker(toLatLng(d.at), { pane: "ccDistricts", icon: L.divIcon({ className: "", html, iconSize: [0, 0], iconAnchor: [0, 0] }) }).addTo(map);
      m.on("click", () => map.flyTo(toLatLng(d.at), focus ? 11 : 9.5, { duration: 1.3, easeLinearity: 0.2 }));
    });
  }

  function featIcon(L: any, f: OpsFeature) {
    const c = COLOR[f.layer];
    const big = ["control", "drone", "missing", "diversion", "eru"].includes(f.layer);
    const s = big ? 13 : 9;
    const beacon = f.beacon ? `<span class="cc-pulse" style="position:absolute;left:50%;top:50%;width:${s}px;height:${s}px;margin:-${s / 2}px 0 0 -${s / 2}px;border-radius:50%;background:${c}"></span>` : "";
    const html =
      `<span class="cc-marker cc-pin-in" style="position:relative;display:block;width:${s}px;height:${s}px;color:${c}">` +
      beacon +
      `<span style="position:relative;display:block;width:${s}px;height:${s}px;border-radius:50%;background:${c};border:1.5px solid rgba(255,255,255,.85);box-shadow:0 0 8px ${c}"></span>` +
      `</span>`;
    return L.divIcon({ className: "", html, iconSize: [s, s], iconAnchor: [s / 2, s / 2] });
  }

  function buildLayers(L: any, map: any, reduce: boolean) {
    const byLayer: Record<string, OpsFeature[]> = {};
    FEATURES.forEach((f) => { (byLayer[f.layer] ||= []).push(f); });

    OPS_LAYERS.forEach((def) => {
      const feats = byLayer[def.key] ?? [];
      let group: any;
      if (CLUSTERED.has(def.key)) {
        group = (L as any).markerClusterGroup({
          pane: "ccFeatures", chunkedLoading: true, maxClusterRadius: 52,
          spiderfyOnMaxZoom: true, showCoverageOnHover: false, animate: !reduce,
          iconCreateFunction: (cluster: any) => {
            const n = cluster.getChildCount();
            return L.divIcon({ className: "", html: `<div class="marker-cluster"><div><span>${n}</span></div></div>`, iconSize: [40, 40] });
          },
        });
      } else {
        group = L.layerGroup();
      }
      feats.forEach((f) => {
        const m = L.marker(toLatLng(f.at), { pane: "ccFeatures", icon: featIcon(L, f) });
        m.on("click", () => onSelectRef.current?.(f));
        m.bindTooltip(f.name, { direction: "top", offset: [0, -8], className: "cc-tip", opacity: 1 });
        group.addLayer(m);
      });
      groupsRef.current[def.key] = group;
      if (layersRef.current[def.key]) group.addTo(map);
    });
  }

  // keep latest layer state for build-time + react to toggles
  const layersRef = useRef(layers);
  useEffect(() => { layersRef.current = layers; }, [layers]);
  useEffect(() => {
    if (!ready) return;
    const map = mapRef.current; if (!map) return;
    (Object.keys(groupsRef.current) as OpsLayerKey[]).forEach((k) => {
      const g = groupsRef.current[k]; if (!g) return;
      if (layers[k]) { if (!map.hasLayer(g)) g.addTo(map); }
      else if (map.hasLayer(g)) map.removeLayer(g);
    });
  }, [layers, ready]);

  // camera commands
  useEffect(() => {
    if (!ready || !command) return;
    const map = mapRef.current; if (!map) return;
    if (command.type === "ap") map.flyToBounds(AP_BOUNDS, { duration: 1.3, easeLinearity: 0.2, ...fitPad() });
    else if (command.type === "godavari") map.flyToBounds(GODAVARI_BOUNDS, { duration: 1.4, easeLinearity: 0.2, ...fitPad() });
    else if (command.type === "point") map.flyTo(toLatLng(command.at), command.zoom ?? 13, { duration: 1.4, easeLinearity: 0.2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command, ready]);

  return (
    // z-0 traps Leaflet's internal panes (z 350-700) in their own stacking
    // context so the glass command panels (z-30/40) reliably paint above the map
    <div className="cc-map absolute inset-0 z-0">
      <div ref={ref} className="absolute inset-0" />
      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-[20] grid place-items-center">
          <div className="cc-glass rounded-full px-5 py-2.5 text-[12px] font-semibold tracking-wide text-cc-cyan">
            Initialising command grid…
          </div>
        </div>
      )}
    </div>
  );
}
