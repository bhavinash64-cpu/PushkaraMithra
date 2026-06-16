"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus, Minus, Crosshair, Layers as LayersIcon, X, ArrowRight,
  Signpost, CircleParking, Cross, Shield, Waves, Activity,
  type LucideIcon,
} from "lucide-react";
import {
  DIVERSIONS, JUNCTIONS, NAMES, PLACES,
  SHOWCASE_GHATS, PARKING, MEDICAL, POLICE, CROWD_ZONES,
  REGION_BOUNDS, LAYER_DEFS,
  toLatLng, type LayerKey, type Facility, type LngLat,
} from "@/data/diversions";
import type { MapAssistantCommand } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Signpost, CircleParking, Cross, Shield, Waves, Activity,
};

const VOYAGER = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{ret}.png";
const VOYAGER_LABELS = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{ret}.png";

type Popover = "layers" | null;

// Calm default: only the Traffic Diversions corridors are live on first load.
// Every other layer stays OFF until requested — the map breathes.
const DEFAULT_LAYERS: Record<LayerKey, boolean> = {
  diversions: true, junctions: false, ghats: false, parking: false,
  medical: false, police: false, control: false, emergency: false, crowd: false,
};

/** Teardrop-pin colours. */
const PIN_COLOR: Partial<Record<LayerKey, string>> = {
  ghats: "#0a6cff", parking: "#16a34a", medical: "#ef4444", police: "#2563eb",
};

/**
 * Soft, bright, elegant corridor palette — modern and highly visible on the
 * desaturated basemap, never dark/heavy. Indexed by route number (1-based).
 */
const ROUTE_PALETTE = [
  "#2fb86b", "#8b7bff", "#3d9bff", "#ff8a5c", "#22c3bd", "#ffb02e", "#e879b0",
  "#5b8def", "#7ccf5a", "#ff6f91", "#a78bff", "#3fb6e6", "#f4915c", "#4cc99a",
];

/** Pill label/tint for the three hero corridors (colours pulled from the palette). */
const ROUTE_TINT: Record<number, { color: string; label: string }> = {
  1: { color: ROUTE_PALETTE[0], label: "Route 1" },
  2: { color: ROUTE_PALETTE[1], label: "Route 2" },
  3: { color: ROUTE_PALETTE[2], label: "Route 3" },
};

const HEAT_COLOR = { high: "#ef4444", moderate: "#f59e0b", low: "#22c55e" } as const;

// ── Godavari course through the delta ([lng,lat]) — traced to follow the real
// river on the basemap; only a faint light + current shimmer rides on top. ──
const RIVER_MAIN: LngLat[] = [
  [81.666, 17.255], [81.66, 17.2], [81.688, 17.15], [81.715, 17.092], [81.745, 17.04],
  [81.764, 16.995], [81.774, 16.96], [81.775, 16.93],
];
const RIVER_GAUTAMI: LngLat[] = [
  [81.775, 16.93], [81.81, 16.895], [81.86, 16.85], [81.92, 16.8], [81.98, 16.755], [82.05, 16.715], [82.13, 16.69],
];
const RIVER_VASISHTA: LngLat[] = [
  [81.775, 16.93], [81.745, 16.875], [81.725, 16.8], [81.715, 16.71], [81.71, 16.6], [81.7, 16.5], [81.695, 16.435],
];
const RIVERS = [RIVER_MAIN, RIVER_GAUTAMI, RIVER_VASISHTA];

// Bridges across the river at Rajahmundry (west bank ↔ east bank) — elevated.
const BRIDGES: [LngLat, LngLat][] = [
  [[81.748, 16.992], [81.792, 16.99]],
  [[81.752, 17.006], [81.796, 17.005]],
];

// ── inline lucide-style glyph paths (24×24), white-stroked on the pin face ──
const GLYPH: Record<string, string> = {
  landmark:
    '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  shield:
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
};

/**
 * Godavari Pushkaralu command map — content-first GIS. CARTO Voyager basemap
 * (tokenless) with a living river overlay, elevated bridges, premium teardrop
 * markers, a travelling route glow, crowd-density heat and police beacons.
 * All chrome is minimal: one control cluster, all detail on demand.
 */
interface Props {
  command?: MapAssistantCommand | null;
}

export function CommandMap({ command }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const rendererRef = useRef<any>(null);
  const riverRendererRef = useRef<any>(null);
  const routeLayersRef = useRef<Record<number, any>>({});
  const groupsRef = useRef<Partial<Record<LayerKey, any>>>({});

  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [layerOn, setLayerOn] = useState<Record<LayerKey, boolean>>(DEFAULT_LAYERS);
  const [popover, setPopover] = useState<Popover>(null);

  const selRoute = selected ? DIVERSIONS[selected - 1] : null;
  const selectRoute = (no: number) => {
    setSelected(no);
    setPopover(null);
    setLayerOn((p) => (p.diversions ? p : { ...p, diversions: true }));
  };

  // ───────────────────────── map bootstrap ─────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current || mapRef.current) return;
      LRef.current = L;

      // Locked to Andhra Pradesh — the world/other states are out of reach.
      const AP_BOUNDS: [[number, number], [number, number]] = [[13.7, 78.7], [19.3, 84.5]];
      const map = L.map(containerRef.current, {
        zoomControl: false, attributionControl: false, minZoom: 6.8, maxZoom: 16,
        zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 110,
        maxBounds: AP_BOUNDS, maxBoundsViscosity: 1.0,
        fadeAnimation: true, zoomAnimation: true, inertia: true,
      });
      mapRef.current = map;
      const ret = window.devicePixelRatio > 1 ? "@2x" : "";
      const reduceMotion =
        typeof window !== "undefined" && !!window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      L.tileLayer(VOYAGER.replace("{ret}", ret), {
        subdomains: "abcd", maxZoom: 19, crossOrigin: true, keepBuffer: 4, updateWhenIdle: false,
      }).addTo(map);

      // river shimmer sits above tiles, below routes & labels (town names stay readable).
      // No depth-shadow / coloured fill — it only ADDS light to the real river drawn
      // on the basemap, so it can never look like a misaligned second river.
      const rvp = map.createPane("apRiver"); rvp.style.zIndex = "405"; rvp.style.pointerEvents = "none";
      riverRendererRef.current = L.svg({ pane: "apRiver", padding: 0.8 }).addTo(map);
      const brp = map.createPane("apBridge"); brp.style.zIndex = "415"; brp.style.pointerEvents = "none";

      map.createPane("apRoutes").style.zIndex = "420";
      rendererRef.current = L.svg({ pane: "apRoutes", padding: 0.8 }).addTo(map);
      const hep = map.createPane("apHeat"); hep.style.zIndex = "440"; hep.style.pointerEvents = "none";
      const lp = map.createPane("apLabels"); lp.style.zIndex = "460"; lp.style.pointerEvents = "none";
      L.tileLayer(VOYAGER_LABELS.replace("{ret}", ret), {
        subdomains: "abcd", maxZoom: 19, crossOrigin: true, pane: "apLabels", opacity: 0.92,
      }).addTo(map);
      const rpp = map.createPane("apRoutePills"); rpp.style.zIndex = "470"; rpp.style.pointerEvents = "none";
      map.createPane("apFac").style.zIndex = "490";
      const hp = map.createPane("apHero"); hp.style.zIndex = "520"; hp.style.pointerEvents = "none";

      // staged "operations system activating" reveal — overlay panes start hidden
      ["apRiver", "apBridge", "apFac", "apHero", "apHeat"].forEach((n) => {
        const pp = map.getPane(n);
        if (pp) { pp.style.transition = "opacity 0.9s ease"; pp.style.opacity = reduceMotion ? "1" : "0"; }
      });
      // Corridors stay hidden until their OSRM-snapped geometry settles, so the
      // straight→snapped re-position is NEVER visible on first load / refresh.
      ["apRoutes", "apRoutePills"].forEach((n) => {
        const pp = map.getPane(n);
        if (pp) { pp.style.transition = "opacity 0.6s ease"; pp.style.opacity = "0"; }
      });

      // Default frames the FULL inter-district route network (both sides of the
      // Godavari) — matches the official PDF map, so all 14 corridors read at once.
      map.fitBounds(REGION_BOUNDS, fitPad());
      if (!reduceMotion) map.setZoom(Math.max(6.8, map.getZoom() - 0.7), { animate: false });
      map.whenReady(() =>
        setTimeout(() => {
          map.invalidateSize();
          if (!reduceMotion) map.flyToBounds(REGION_BOUNDS, { duration: 1.6, easeLinearity: 0.2, ...fitPad() });
        }, 80),
      );

      buildRivers(L, map);
      buildBridges(L, map);
      const osrmReady = buildRoutes(L, map);
      buildFacilities(L, map);
      buildHero(L, map);
      revealLayers(map, reduceMotion);
      // Reveal corridors only once snapped geometry settles (or a 2.8s safety
      // timeout) → stable from the first visible frame, then the "online" sweep.
      Promise.race([Promise.allSettled(osrmReady), new Promise((res) => setTimeout(res, 2800))]).then(() => {
        if (cancelled || !mapRef.current) return;
        const rp = map.getPane("apRoutes"), pp = map.getPane("apRoutePills");
        if (rp) rp.style.opacity = "1";
        if (pp) pp.style.opacity = "1";
        activateRoutes(reduceMotion);
      });
      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) { try { mapRef.current.remove(); } catch { /* noop */ } mapRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ───────────────────────── helpers ─────────────────────────
  function fitPad() {
    const w = containerRef.current?.clientWidth ?? window.innerWidth;
    const wide = w >= 1024;
    return {
      // top clears the (slimmer) floating header; bottom is light — no footer now
      paddingTopLeft: [wide ? 84 : 40, wide ? 84 : 88] as [number, number],
      paddingBottomRight: [wide ? 56 : 40, wide ? 48 : 64] as [number, number],
    };
  }

  async function osrm(coords: LngLat[]): Promise<LngLat[]> {
    try {
      const path = coords.map((c) => c[0] + "," + c[1]).join(";");
      const url = "https://router.project-osrm.org/route/v1/driving/" + path + "?overview=full&geometries=geojson";
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(t);
      const j = await res.json();
      if (j.routes && j.routes[0]) return j.routes[0].geometry.coordinates as LngLat[];
    } catch { /* fall back to straight line */ }
    return coords;
  }

  /**
   * Living Godavari — only ADDS light to the real river already drawn on the
   * basemap: a faint luminous hug + a breathing reflection sheen + a gentle
   * current. All narrow & low-opacity, so it reads as light on water and never
   * as a misaligned second river.
   */
  function buildRivers(L: any, map: any) {
    const common = { pane: "apRiver", renderer: riverRendererRef.current, lineCap: "round" as const, lineJoin: "round" as const };
    RIVERS.forEach((path) => {
      const ll = path.map((c) => toLatLng(c));
      L.polyline(ll, { ...common, color: "#cfeaf8", weight: 3, opacity: 0.28 }).addTo(map); // faint luminous bank-hug
      L.polyline(ll, { ...common, color: "#ffffff", weight: 2.4, opacity: 0.14, className: "cmd-river-sheen" }).addTo(map); // reflection 1
      L.polyline(ll, { ...common, color: "#bfe6f7", weight: 1.8, opacity: 0.12, className: "cmd-river-sheen-2" }).addTo(map); // reflection 2 (phase-shifted)
      L.polyline(ll, { ...common, color: "#ffffff", weight: 1.4, opacity: 0.5, dashArray: "2 22", className: "cmd-river-flow" }).addTo(map); // gentle current
    });
  }

  /** Elevated bridges with a soft shadow over the water. */
  function buildBridges(L: any, map: any) {
    const common = { pane: "apBridge", lineCap: "round" as const };
    BRIDGES.forEach(([a, b]) => {
      const ll = [toLatLng(a), toLatLng(b)];
      L.polyline(ll, { ...common, color: "#0b2a4f", weight: 7, opacity: 0.18 }).addTo(map); // shadow
      L.polyline(ll, { ...common, color: "#b8c2d0", weight: 5, opacity: 0.95 }).addTo(map);  // deck
      L.polyline(ll, { ...common, color: "#eef2f7", weight: 2.2, opacity: 1 }).addTo(map);    // crown
    });
  }

  /** Visual colour for a route line — refined soft/bright palette (data colours unchanged). */
  const lineColor = (r: { no: number; color: string }) => ROUTE_PALETTE[(r.no - 1) % ROUTE_PALETTE.length];

  function buildRoutes(L: any, map: any) {
    const common = { pane: "apRoutes", renderer: rendererRef.current, lineCap: "round" as const, lineJoin: "round" as const };
    DIVERSIONS.forEach((r) => {
      const col = lineColor(r);
      const hero = !!ROUTE_TINT[r.no];
      const ll = r.wps.map((n) => (PLACES[n] ? toLatLng(PLACES[n]) : null)).filter(Boolean) as [number, number][];
      // Layered command-grade stroke so corridors read boldly over the light
      // basemap in the DEFAULT (unselected) state: colour glow → white casing →
      // colour core. Built bottom-up so z-order is correct.
      const glow = L.polyline(ll, { ...common, color: col, weight: 13, opacity: 0.2 });
      const casing = L.polyline(ll, { ...common, color: "#ffffff", weight: 6, opacity: 0.95 });
      const line = L.polyline(ll, { ...common, color: col, weight: 4.25, opacity: 0.95 });
      // Travelling "current" — EVERY corridor flows continuously at a calm
      // medium speed (cmd-travel); the selected one speeds up (see applySelection).
      const flow = L.polyline(ll, {
        ...common, color: "#ffffff", weight: 3, opacity: 0.3,
        dashArray: "14 26", className: "cmd-travel",
      });
      const group = L.layerGroup([glow, casing, line, flow]).addTo(map);
      const o = (routeLayersRef.current[r.no] = { group, glow, casing, line, flow, latlngs: ll, pill: null, hero, col });
      // click any stroke (or the shield) to focus the corridor
      const pick = () => selectRoute(r.no);
      line.on("click", pick); casing.on("click", pick);
      // hover preview — gently thicken the corridor while nothing is selected
      const over = () => { if (selectedRef.current == null) { o.casing.setStyle({ weight: 7 }); o.line.setStyle({ weight: 5.25 }); o.casing.bringToFront(); o.line.bringToFront(); o.flow.bringToFront(); } };
      const out = () => { if (selectedRef.current == null) applySelection(); };
      line.on("mouseover", over); line.on("mouseout", out);
      casing.on("mouseover", over); casing.on("mouseout", out);

      // numbered route shield at the corridor midpoint — EVERY corridor is labelled
      if (ll.length) {
        const mid = ll[Math.floor(ll.length / 2)];
        const pillHtml = `<span class="cmd-route-pill" style="background:${col};pointer-events:auto;cursor:pointer">${r.no}</span>`;
        const pill = L.marker(mid, {
          pane: "apRoutePills",
          icon: L.divIcon({ className: "", html: pillHtml, iconSize: [26, 22], iconAnchor: [13, 11] }),
        });
        pill.on("click", pick);
        group.addLayer(pill);
        o.pill = pill;
      }
    });
    // Return the OSRM promises so the bootstrap can hold the routes hidden
    // until they've all snapped (no visible re-position).
    return DIVERSIONS.map((r) => {
      const coords = r.wps.map((n) => PLACES[n]).filter(Boolean) as LngLat[];
      return osrm(coords).then((road) => {
        if (road && road.length > coords.length) {
          const ll = road.map((c) => toLatLng(c));
          const o = routeLayersRef.current[r.no];
          if (!o) return;
          o.glow.setLatLngs(ll); o.casing.setLatLngs(ll); o.line.setLatLngs(ll); o.flow.setLatLngs(ll);
          o.latlngs = ll;
          if (o.pill) o.pill.setLatLng(ll[Math.floor(ll.length / 2)]);
          if (selectedRef.current === r.no) applySelection();
        }
      });
    });
  }

  /**
   * Premium teardrop pin (.cmd-pin lifts + glows on hover). ~30px droplet in
   * the layer colour with a white face + white-stroked glyph; tip at anchor.
   * Police get a calm operational beacon ring behind the pin.
   */
  function pinHtml(color: string, glyph: string, opts?: { faceBg?: string; faceFg?: string; beacon?: boolean }) {
    const faceBg = opts?.faceBg ?? "#ffffff";
    const faceFg = opts?.faceFg ?? color;
    let inner: string;
    if (glyph === "P") {
      inner = `<span style="font:800 10px var(--font-sans);color:${faceFg};line-height:1">P</span>`;
    } else if (glyph === "cross") {
      inner =
        `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="${faceFg}" stroke-width="4.4" stroke-linecap="round">` +
        `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
    } else {
      const path = GLYPH[glyph] ?? GLYPH.landmark;
      inner =
        `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="${faceFg}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
    }
    // Facilities are clearly SECONDARY to the corridors: a calmer ~26px droplet
    // with a softer shadow, so the map reads operational rather than cluttered.
    const beacon = opts?.beacon
      ? `<span class="cmd-beacon-ring" style="position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;border:2px solid ${color}"></span>`
      : "";
    return (
      `<div class="cmd-pin" tabindex="-1" style="position:relative;width:26px;height:33px;filter:drop-shadow(0 4px 6px rgba(8,28,56,.24)) drop-shadow(0 1px 2px rgba(8,28,56,.2))">` +
        beacon +
        `<div style="position:absolute;left:0;top:0;width:26px;height:26px;background:${color};` +
          `border-radius:50% 50% 50% 0;transform:rotate(45deg);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)"></div>` +
        `<div style="position:absolute;left:4px;top:4px;width:18px;height:18px;border-radius:50%;background:${faceBg};` +
          `display:flex;align-items:center;justify-content:center">${inner}</div>` +
      `</div>`
    );
  }

  function facPin(L: any, c: LngLat, k: LayerKey) {
    const color = PIN_COLOR[k] ?? "#2563eb";
    let html: string;
    if (k === "ghats") html = pinHtml(color, "landmark");
    else if (k === "parking") html = pinHtml(color, "P");
    else if (k === "medical") html = pinHtml(color, "cross", { faceBg: "#ffffff", faceFg: "#ef4444" });
    else if (k === "police") html = pinHtml(color, "shield", { beacon: true });
    else html = pinHtml(color, "landmark");
    return L.marker(toLatLng(c), {
      pane: "apFac",
      icon: L.divIcon({ className: "", html, iconSize: [26, 33], iconAnchor: [13, 33] }),
    });
  }

  /** Soft floating crowd-density heat zone (breathing, no particles). */
  function heatMarker(L: any, z: { at: LngLat; level: keyof typeof HEAT_COLOR; label: string }) {
    const color = HEAT_COLOR[z.level];
    const s = z.level === "high" ? 150 : z.level === "moderate" ? 116 : 88;
    const html =
      `<div class="cmd-heat" style="width:${s}px;height:${s}px;border-radius:50%;` +
      `background:radial-gradient(circle, ${color}59 0%, ${color}2e 42%, transparent 70%)"></div>`;
    return L.marker(toLatLng(z.at), {
      pane: "apHeat",
      icon: L.divIcon({ className: "", html, iconSize: [s, s], iconAnchor: [s / 2, s / 2] }),
    });
  }

  function buildFacilities(L: any, map: any) {
    const mk = (arr: Facility[], k: LayerKey) => {
      const g = L.layerGroup();
      arr.forEach(([name, c]) => {
        const m = facPin(L, c, k);
        m.bindTooltip(name, { direction: "top", offset: [0, -30], className: "cmd-tip" });
        g.addLayer(m);
      });
      return g;
    };
    // Ghats default to the distinct delta bathing points (hero = main cluster);
    // parking / medical / police show the full official datasets on demand.
    groupsRef.current.ghats = mk(SHOWCASE_GHATS, "ghats");
    groupsRef.current.parking = mk(PARKING, "parking");
    groupsRef.current.medical = mk(MEDICAL, "medical");
    groupsRef.current.police = mk(POLICE, "police");
    const heat = L.layerGroup();
    CROWD_ZONES.forEach((z) => heat.addLayer(heatMarker(L, z)));
    groupsRef.current.crowd = heat;
  }

  /**
   * Staged entry: the operations system "comes online" — river → roads →
   * landmarks → command marker → crowd — within ~1.3s (panes start hidden).
   */
  function revealLayers(map: any, reduceMotion: boolean) {
    if (reduceMotion) return; // panes were left visible
    const show = (name: string, delay: number) =>
      window.setTimeout(() => { const pp = map.getPane(name); if (pp) pp.style.opacity = "1"; }, delay);
    show("apRiver", 60);
    show("apBridge", 320);
    show("apFac", 600);
    show("apHero", 860);
    show("apHeat", 1120);
    // apRoutes / apRoutePills are revealed by the OSRM-settle gate, not here.
  }

  /** Glowing gold hero marker at Rajahmundry — always visible, with pulsing rings. */
  function buildHero(L: any, map: any) {
    const c = PLACES.Rajahmundry; if (!c) return;
    // Modern command-hub mark: a navy operations disc with a gold rim and a
    // white radar/target crosshair — official & premium, not a temple glyph.
    const target =
      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#eaf1ff" stroke-width="1.7" stroke-linecap="round">` +
        `<circle cx="12" cy="12" r="7.5"/>` +
        `<line x1="12" y1="1.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22.5"/>` +
        `<line x1="1.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22.5" y2="12"/>` +
        `<circle cx="12" cy="12" r="2.6" fill="#e3b24a" stroke="none"/>` +
      `</svg>`;
    const html =
      `<div style="position:relative;display:flex;flex-direction:column;align-items:center">` +
        `<div style="position:relative;width:42px;height:42px;display:flex;align-items:center;justify-content:center">` +
          `<span class="cmd-gold-ring" style="position:absolute;inset:2px;border-radius:50%;border:2px solid #c8962c"></span>` +
          `<span class="cmd-gold-ring" style="position:absolute;inset:2px;border-radius:50%;border:2px solid #c8962c;animation-delay:1.4s"></span>` +
          `<div style="position:relative;width:42px;height:42px;border-radius:50%;` +
            `background:radial-gradient(120% 120% at 32% 26%, #27406b, #16243f 60%, #0e1c33);` +
            `border:2.5px solid #c8962c;box-shadow:0 6px 18px rgba(11,20,48,.5),0 0 0 3px rgba(200,150,44,.12);` +
            `display:flex;align-items:center;justify-content:center">${target}</div>` +
        `</div>` +
        `<span class="cmd-plabel is-hero" style="margin-top:4px">RAJAHMUNDRY</span>` +
      `</div>`;
    L.marker(toLatLng(c), {
      pane: "apHero",
      icon: L.divIcon({ className: "", html, iconSize: [120, 72], iconAnchor: [60, 21] }),
    }).addTo(map);
  }

  const selectedRef = useRef<number | null>(null);
  useEffect(() => { selectedRef.current = selected; }, [selected]);

  // one-time activation sweep raises this; applySelection honours it so the
  // settle is smooth and the steady state is the subtle hero current.
  const sweepRef = useRef(false);

  function applySelection() {
    const sel = selectedRef.current;
    // travelling-current speed per corridor (medium default, fast on select)
    const setSpeed = (o: any, dur: string) => { const el = o.flow.getElement?.(); if (el) el.style.animationDuration = dur; };
    Object.keys(routeLayersRef.current).forEach((key) => {
      const o = routeLayersRef.current[+key];
      const isSel = +key === sel;
      const restFlow = sweepRef.current ? 0.6 : 0.3; // every corridor flows, medium
      if (sel == null) {
        // DEFAULT: bold layered corridor over the light tiles, all flowing.
        o.glow.setStyle({ opacity: 0.2, weight: 13 }); o.casing.setStyle({ opacity: 0.95, weight: 6 });
        o.line.setStyle({ opacity: 0.95, weight: 4.25 }); o.flow.setStyle({ opacity: restFlow, weight: 3 });
        setSpeed(o, ""); // medium (CSS default)
      } else if (isSel) {
        // SELECTED: brighter + thicker, current speeds up inside the corridor.
        o.glow.setStyle({ opacity: 0.34, weight: 16 }); o.casing.setStyle({ opacity: 1, weight: 7.5 });
        o.line.setStyle({ opacity: 1, weight: 5.75 }); o.flow.setStyle({ opacity: 0.98, weight: 3.4 });
        o.glow.bringToFront(); o.casing.bringToFront(); o.line.bringToFront(); o.flow.bringToFront();
        setSpeed(o, "1.7s"); // fast
      } else {
        // FADE BACK: non-selected corridors recede so focus stays on the active one.
        o.glow.setStyle({ opacity: 0 }); o.casing.setStyle({ opacity: 0.22, weight: 4 });
        o.line.setStyle({ opacity: 0.13, weight: 2.5 }); o.flow.setStyle({ opacity: 0 });
        setSpeed(o, "");
      }
    });
  }

  /**
   * Route-activation sweep: once, after the routes pane settles, briefly raise
   * the travelling current across every corridor so they visibly "come online,"
   * then settle to the subtle steady state. Uses the existing cmd-travel flow
   * polyline (opacity only) — never an SVG dash-draw that would fight the OSRM
   * re-render or zoom. Gated under reduced-motion.
   */
  function activateRoutes(reduceMotion: boolean) {
    if (reduceMotion) return;
    window.setTimeout(() => {
      if (!mapRef.current || selectedRef.current != null) return;
      sweepRef.current = true;
      Object.values(routeLayersRef.current).forEach((o: any) => {
        o.flow.setStyle({ opacity: 0.6, weight: 3.2 });
        o.glow.setStyle({ opacity: 0.26 });
      });
      window.setTimeout(() => {
        sweepRef.current = false;
        if (selectedRef.current != null) return;
        Object.values(routeLayersRef.current).forEach((o: any) => {
          o.flow.setStyle({ opacity: 0.3, weight: 3 });
          o.glow.setStyle({ opacity: 0.2 });
        });
      }, 1500);
    }, 150);
  }

  useEffect(() => {
    if (!ready) return;
    applySelection();
    const L = LRef.current, map = mapRef.current;
    if (!map) return;
    // Active-layer facilities stay visible on selection (only non-selected
    // corridors fade back, handled in applySelection) — focus without hiding data.
    // ── cinematic camera: flyToBounds arcs out → pans → zooms back in (no jump)
    if (selected != null && L) {
      const o = routeLayersRef.current[selected];
      if (o) { try { map.flyToBounds(L.polyline(o.latlngs).getBounds(), { maxZoom: 11.5, duration: 1.5, easeLinearity: 0.2, ...fitPad() }); } catch { /* noop */ } }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, ready]);

  useEffect(() => {
    if (!ready) return;
    const map = mapRef.current; if (!map) return;
    const toggle = (layer: any, on: boolean) => {
      if (!layer) return;
      if (on) { if (!map.hasLayer(layer)) layer.addTo(map); }
      else if (map.hasLayer(layer)) map.removeLayer(layer);
    };
    Object.values(routeLayersRef.current).forEach((o: any) => toggle(o.group, layerOn.diversions));
    (["ghats", "parking", "medical", "police", "crowd"] as LayerKey[])
      .forEach((k) => toggle(groupsRef.current[k], layerOn[k]));
  }, [layerOn, ready]);

  // controls
  const zoom = (d: number) => { const m = mapRef.current; if (m) m.setZoom(m.getZoom() + d); };
  const reset = () => { setSelected(null); mapRef.current?.flyToBounds(REGION_BOUNDS, { duration: 0.8, easeLinearity: 0.2, ...fitPad() }); };

  // assistant / search → map: focus a diversion ("Route 3") or a town by label
  useEffect(() => {
    if (!ready || !command) return;
    const map = mapRef.current; if (!map) return;
    const label = (command.label || "").trim().toLowerCase();
    const rm = label.match(/(?:diversion|route)\s*(\d+)/);
    if (rm && routeLayersRef.current[+rm[1]]) { selectRoute(+rm[1]); return; }
    const key =
      Object.keys(NAMES).find((k) => NAMES[k].toLowerCase() === label) ||
      (label.length > 2 ? Object.keys(NAMES).find((k) => NAMES[k].toLowerCase().includes(label)) : undefined);
    if (key && PLACES[key]) map.flyTo(toLatLng(PLACES[key]), 12, { duration: 1.7, easeLinearity: 0.2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command, ready]);

  // ───────────────────────── render ─────────────────────────
  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* z-0 keeps Leaflet's internal panes in their own stacking context so the
          minimal floating chrome reliably paints above the map */}
      <div ref={containerRef} className="absolute inset-0 z-0" />

      {/* ambient atmospheric depth — top light + soft ground shade (nearly invisible) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "radial-gradient(130% 78% at 50% -12%, rgba(255,255,255,0.22), transparent 50%)," +
            "radial-gradient(120% 95% at 50% 116%, rgba(11,42,79,0.07), transparent 55%)",
        }}
      />

      {/* ── single minimal control cluster (left, vertically centred) ── */}
      <motion.div
        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.06, type: "spring", stiffness: 380, damping: 34 }}
        className="absolute left-3 top-1/2 z-30 flex -translate-y-1/2 flex-col items-start lg:left-4"
      >
        <div className="surface flex flex-col gap-1 rounded-2xl p-2">
          <CtrlBtn label="Zoom in" onClick={() => zoom(0.6)}><Plus className="h-[14px] w-[14px]" strokeWidth={2.6} /></CtrlBtn>
          <CtrlBtn label="Zoom out" onClick={() => zoom(-0.6)}><Minus className="h-[14px] w-[14px]" strokeWidth={2.6} /></CtrlBtn>
          <span className="mx-auto my-1 h-px w-6 bg-ink/[0.08]" />
          <CtrlBtn label="Reset view" onClick={reset}><Crosshair className="h-[13px] w-[13px]" strokeWidth={2.4} /></CtrlBtn>
          <CtrlBtn label="Map layers" onClick={() => setPopover((p) => (p === "layers" ? null : "layers"))} active={popover === "layers"}>
            <LayersIcon className="h-[13px] w-[13px]" strokeWidth={2.4} />
          </CtrlBtn>
        </div>
      </motion.div>

      {/* ── layers panel (on demand · left of the controls / bottom sheet on mobile) ── */}
      <AnimatePresence>
        {popover === "layers" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97, x: -6 }} animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.97, x: -6 }} transition={{ type: "spring", stiffness: 440, damping: 38 }}
            style={{ transformOrigin: "left center" }}
            className={cn(
              "surface z-30 flex flex-col overflow-hidden rounded-3xl",
              "absolute inset-x-3 bottom-20 max-h-[52vh]",
              "lg:inset-x-auto lg:left-[5rem] lg:top-1/2 lg:bottom-auto lg:max-h-[70vh] lg:w-[18rem] lg:-translate-y-1/2",
            )}
          >
            <div className="flex items-center justify-between border-b border-ink/[0.06] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <LayersIcon className="h-3 w-3 text-brand" strokeWidth={2.4} />
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Operational Layers</span>
              </div>
              <motion.button type="button" aria-label="Close" onClick={() => setPopover(null)} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }} className="grid h-7 w-7 place-items-center rounded-full bg-ink/[0.05] text-ink-muted outline-none transition-colors hover:bg-ink/10 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40">
                <X className="h-3 w-3" />
              </motion.button>
            </div>
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-2.5">
              {LAYER_DEFS.map((d, i) => {
                const Icon = ICONS[d.icon] ?? Signpost;
                const on = layerOn[d.key];
                return (
                  <motion.button key={d.key} type="button" role="switch" aria-checked={on} aria-label={`${d.label} layer`} onClick={() => setLayerOn((p) => ({ ...p, [d.key]: !p[d.key] }))} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 + i * 0.04, type: "spring", stiffness: 420, damping: 30 }} whileHover={{ x: 2 }} whileTap={{ scale: 0.985 }} className={cn("mb-1 flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand/40", on ? "bg-ink/[0.035]" : "hover:bg-ink/[0.04]")}>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-shadow" style={{ background: `${d.color}1f`, color: d.color, boxShadow: on ? `inset 0 0 0 1px ${d.color}3a` : `inset 0 0 0 1px ${d.color}24` }}>
                      <Icon className="h-[13px] w-[13px]" strokeWidth={2.2} />
                    </span>
                    <span className={cn("flex-1 text-[12px] font-semibold transition-colors", on ? "text-ink" : "text-ink-soft")}>{d.label}</span>
                    <span className={cn("relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors", on ? "bg-brand" : "bg-ink/15")} style={{ boxShadow: "inset 0 1px 2px rgba(8,28,56,.12)" }}>
                      <motion.span layout transition={{ type: "spring", stiffness: 460, damping: 34 }} className="absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(8,28,56,.35)]" style={{ left: on ? 18 : 2 }} />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── selected route detail (bottom-centre; appears only on demand) ── */}
      <AnimatePresence>
        {selRoute && (
          <motion.div
            key={selRoute.no}
            initial={{ opacity: 0, y: 12, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }} transition={{ type: "spring", stiffness: 440, damping: 38 }}
            className="surface-lg absolute bottom-6 left-1/2 z-30 w-[min(21rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-hidden rounded-3xl"
          >
            <div style={{ height: 4, background: lineColor(selRoute) }} />
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    <span className="inline-block h-2 w-2 rounded-full" style={{ background: lineColor(selRoute) }} />
                    Diversion {selRoute.no} · {selRoute.road}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[16px] font-bold leading-tight text-ink">
                    {selRoute.from}<ArrowRight className="h-3 w-3 shrink-0 text-ink-muted" strokeWidth={2.4} />{selRoute.to}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[12px] font-bold tabular-nums text-brand-deep">{selRoute.km}</span>
                  <motion.button type="button" aria-label="Close" onClick={() => setSelected(null)} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }} className="grid h-7 w-7 place-items-center rounded-full bg-ink/[0.05] text-ink-muted outline-none transition-colors hover:bg-ink/10 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40"><X className="h-4 w-4" /></motion.button>
                </div>
              </div>
              <div className="mt-3.5">
                <div className="mb-1.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">Intermediate towns</div>
                <div className="flex flex-wrap gap-1.5">
                  {(() => {
                    const via = selRoute.wps.slice(1, -1).map((n) => NAMES[n] || n);
                    return (via.length ? via : ["Direct"]).map((t, i) => (
                      <motion.span key={t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.035, type: "spring", stiffness: 420, damping: 30 }} className="rounded-lg border border-ink/[0.08] bg-ink/[0.04] px-2 py-1 text-[10px] font-bold text-ink-soft">{t}</motion.span>
                    ));
                  })()}
                </div>
              </div>
              {(() => {
                const jns = selRoute.wps.filter((n) => JUNCTIONS.includes(n)).map((n) => NAMES[n]);
                if (!jns.length) return null;
                return (
                  <div className="mt-3.5">
                    <div className="mb-1.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">Key junctions on route</div>
                    <div className="flex flex-wrap gap-1.5">
                      {jns.map((t) => (<span key={t} className="rounded-lg border border-brand/25 bg-brand/10 px-2 py-1 text-[10px] font-semibold text-brand-deep">{t}</span>))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
          <div className="surface rounded-full px-4 py-2 text-[12px] font-bold text-ink-soft">Loading command map…</div>
        </div>
      )}
    </div>
  );
}

function CtrlBtn({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode }) {
  return (
    <motion.button
      type="button" aria-label={label} title={label} onClick={onClick}
      whileHover={{ scale: 1.08, y: -1 }} whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      aria-pressed={active}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-xl outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand/40",
        active ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_rgba(10,132,255,0.18)]" : "text-ink-soft hover:bg-ink/[0.05] hover:text-ink",
      )}
    >
      {children}
    </motion.button>
  );
}
