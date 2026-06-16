import type {
  CommandCapabilities, DistrictStat, LngLat, OpsAlert, OpsFeature, OpsLayerDef, OpsLayerKey, StatusCard,
} from "@/lib/command/types";

/** Simplified Andhra Pradesh (post-2014) outline — drives the glow + focus mask. */
export const AP_BOUNDARY: LngLat[] = [
  [84.05, 18.30], [83.90, 18.32], [83.45, 17.72], [82.95, 17.32], [82.32, 17.00],
  [82.02, 16.56], [81.16, 16.20], [80.56, 15.86], [80.16, 15.50], [80.10, 14.40],
  [80.05, 13.70], [79.55, 13.55], [78.55, 13.20], [77.55, 13.62], [76.85, 14.45],
  [77.30, 15.28], [77.28, 16.18], [78.50, 16.30], [79.20, 16.80], [80.02, 17.10],
  [80.92, 17.70], [81.82, 17.82], [82.52, 18.12], [83.32, 18.80], [84.05, 18.90],
];

/** View framing. */
export const AP_BOUNDS: [[number, number], [number, number]] = [[12.9, 76.4], [19.4, 84.7]];
export const GODAVARI_BOUNDS: [[number, number], [number, number]] = [[15.9, 80.6], [17.9, 82.9]];

/** Districts — Godavari/Pushkar belt is the operational focus. */
export const DISTRICTS: DistrictStat[] = [
  { id: "egodavari", name: "East Godavari", at: [81.94, 17.0], units: 142, incidents: 38, crowd: "high", focus: true },
  { id: "rjy", name: "Rajamahendravaram", at: [81.80, 17.0], units: 96, incidents: 27, crowd: "high", focus: true },
  { id: "konaseema", name: "Konaseema", at: [82.0, 16.57], units: 74, incidents: 14, crowd: "moderate", focus: true },
  { id: "kakinada", name: "Kakinada", at: [82.24, 16.99], units: 88, incidents: 19, crowd: "high", focus: true },
  { id: "eluru", name: "Eluru", at: [81.10, 16.71], units: 61, incidents: 11, crowd: "moderate", focus: true },
  { id: "wgodavari", name: "West Godavari", at: [81.52, 16.54], units: 58, incidents: 9, crowd: "moderate", focus: true },
  { id: "ntr", name: "NTR (Vijayawada)", at: [80.62, 16.51], units: 70, incidents: 12, crowd: "moderate" },
  { id: "krishna", name: "Krishna", at: [81.14, 16.19], units: 44, incidents: 6, crowd: "normal" },
  { id: "guntur", name: "Guntur", at: [80.44, 16.31], units: 52, incidents: 7, crowd: "normal" },
  { id: "vizag", name: "Visakhapatnam", at: [83.30, 17.70], units: 80, incidents: 10, crowd: "normal" },
  { id: "nellore", name: "Nellore", at: [79.98, 14.44], units: 33, incidents: 4, crowd: "normal" },
  { id: "kurnool", name: "Kurnool", at: [78.04, 15.83], units: 29, incidents: 3, crowd: "normal" },
  { id: "ananta", name: "Anantapur", at: [77.60, 14.68], units: 26, incidents: 2, crowd: "normal" },
  { id: "tirupati", name: "Tirupati", at: [79.42, 13.63], units: 48, incidents: 5, crowd: "normal" },
];

export const OPS_LAYERS: OpsLayerDef[] = [
  { key: "police", label: "Police Stations", icon: "ShieldCheck", color: "#22d3ee", on: true, cluster: true },
  { key: "checkpost", label: "Check Posts", icon: "Octagon", color: "#3b82f6", cluster: true },
  { key: "control", label: "Pushkar Control Rooms", icon: "RadioTower", color: "#818cf8", on: true },
  { key: "eru", label: "Emergency Response Units", icon: "Siren", color: "#fb923c", on: true, cluster: true },
  { key: "incident", label: "Incident Markers", icon: "TriangleAlert", color: "#f0506e", on: true, cluster: true },
  { key: "missing", label: "Missing Person Alerts", icon: "UserSearch", color: "#fbbf24", on: true },
  { key: "medical", label: "Medical Camps", icon: "Cross", color: "#34d399", cluster: true },
  { key: "diversion", label: "Traffic Diversions", icon: "Signpost", color: "#38bdf8" },
  { key: "cctv", label: "CCTV Locations", icon: "Cctv", color: "#a78bfa", cluster: true },
  { key: "drone", label: "Drone Monitoring", icon: "Radar", color: "#2dd4bf", on: true },
];

// ── deterministic scatter (no Math.random → no SSR/hydration drift) ──
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const STATUSES = ["active", "standby", "alert", "offline"] as const;
const SEV = ["low", "moderate", "high", "critical"] as const;

function scatter(
  layer: OpsLayerKey, count: number, seed: number,
  centers: { at: LngLat; district: string; spread: number; w: number }[],
  opts: { beacon?: boolean; namePrefix: string } = { namePrefix: "Unit" },
): OpsFeature[] {
  const rnd = mulberry32(seed);
  const total = centers.reduce((s, c) => s + c.w, 0);
  const out: OpsFeature[] = [];
  for (let i = 0; i < count; i++) {
    let r = rnd() * total, c = centers[0];
    for (const cc of centers) { if (r < cc.w) { c = cc; break; } r -= cc.w; }
    const ang = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * c.spread;
    const at: LngLat = [
      +(c.at[0] + Math.cos(ang) * rad).toFixed(4),
      +(c.at[1] + Math.sin(ang) * rad * 0.82).toFixed(4),
    ];
    out.push({
      id: `${layer}-${i}`, layer, name: `${opts.namePrefix} ${1000 + i}`, at,
      district: c.district, status: STATUSES[Math.floor(rnd() * 4)],
      severity: layer === "incident" ? SEV[Math.floor(rnd() * 4)] : undefined,
      beacon: opts.beacon,
    });
  }
  return out;
}

// operational focus weighting — dense around the Pushkar belt
const BELT = [
  { at: [81.80, 17.0] as LngLat, district: "Rajamahendravaram", spread: 0.16, w: 5 },
  { at: [82.24, 16.99] as LngLat, district: "Kakinada", spread: 0.14, w: 3 },
  { at: [82.0, 16.57] as LngLat, district: "Konaseema", spread: 0.18, w: 3 },
  { at: [81.52, 16.54] as LngLat, district: "West Godavari", spread: 0.16, w: 2 },
  { at: [81.10, 16.71] as LngLat, district: "Eluru", spread: 0.16, w: 2 },
];
const STATEWIDE = [
  ...BELT,
  { at: [80.62, 16.51] as LngLat, district: "NTR (Vijayawada)", spread: 0.12, w: 2 },
  { at: [83.30, 17.70] as LngLat, district: "Visakhapatnam", spread: 0.12, w: 2 },
  { at: [79.98, 14.44] as LngLat, district: "Nellore", spread: 0.14, w: 1 },
  { at: [78.04, 15.83] as LngLat, district: "Kurnool", spread: 0.16, w: 1 },
  { at: [79.42, 13.63] as LngLat, district: "Tirupati", spread: 0.12, w: 1 },
];

/**
 * Mock operational features. Dense layers (incidents/cctv/checkposts/police)
 * are scattered in the hundreds to prove the clustering pipeline scales to
 * thousands; hand-placed layers carry meaningful names.
 */
export const FEATURES: OpsFeature[] = [
  ...scatter("incident", 320, 101, BELT, { namePrefix: "Incident", beacon: false }),
  ...scatter("cctv", 240, 202, STATEWIDE, { namePrefix: "CCTV" }),
  ...scatter("checkpost", 90, 303, STATEWIDE, { namePrefix: "Check Post" }),
  ...scatter("police", 120, 404, STATEWIDE, { namePrefix: "PS" }),
  ...scatter("medical", 70, 505, BELT, { namePrefix: "Med Camp" }),
  ...scatter("eru", 60, 606, BELT, { namePrefix: "ERU", beacon: true }),
  // hand-placed, meaningful features
  { id: "control-1", layer: "control", name: "Pushkar Main Control Room", at: [81.785, 16.999], district: "Rajamahendravaram", status: "active", beacon: true, detail: "Unified command · 24×7", meta: { feeds: 86, officers: 40 } },
  { id: "control-2", layer: "control", name: "Kakinada District Control", at: [82.247, 16.989], district: "Kakinada", status: "active", beacon: true, meta: { feeds: 32 } },
  { id: "control-3", layer: "control", name: "Konaseema Control Room", at: [82.006, 16.578], district: "Konaseema", status: "active", beacon: true },
  { id: "control-4", layer: "control", name: "Eluru Control Room", at: [81.103, 16.713], district: "Eluru", status: "standby", beacon: true },
  { id: "missing-1", layer: "missing", name: "Alert · Male, 9 — Pushkar Ghat", at: [81.786, 17.001], district: "Rajamahendravaram", status: "alert", severity: "high", detail: "Last seen 14:20 near Ghat 3" },
  { id: "missing-2", layer: "missing", name: "Alert · Female, 67 — Kotilingala", at: [81.778, 17.006], district: "Rajamahendravaram", status: "alert", severity: "moderate" },
  { id: "missing-3", layer: "missing", name: "Alert · Male, 5 — Kovvur", at: [81.731, 17.013], district: "West Godavari", status: "alert", severity: "high" },
  { id: "drone-1", layer: "drone", name: "Drone Grid · Pushkar Ghats", at: [81.79, 16.995], district: "Rajamahendravaram", status: "active", beacon: true, meta: { altitude: "120m", feed: "live" } },
  { id: "drone-2", layer: "drone", name: "Drone Grid · Kakinada Beach", at: [82.27, 16.95], district: "Kakinada", status: "active", beacon: true },
  { id: "drone-3", layer: "drone", name: "Drone Grid · Dowleswaram", at: [81.77, 16.94], district: "East Godavari", status: "active", beacon: true },
  { id: "drone-4", layer: "drone", name: "Drone Grid · Amalapuram", at: [82.006, 16.578], district: "Konaseema", status: "standby", beacon: true },
  { id: "diversion-1", layer: "diversion", name: "NH-16 Diversion · Rajahmundry", at: [81.83, 17.02], district: "East Godavari", status: "active" },
  { id: "diversion-2", layer: "diversion", name: "Kovvur Bridge Diversion", at: [81.74, 17.01], district: "West Godavari", status: "active" },
  { id: "diversion-3", layer: "diversion", name: "Kakinada Bypass Diversion", at: [82.2, 16.97], district: "Kakinada", status: "active" },
];

export const ALERTS: OpsAlert[] = [
  { id: "a1", layer: "missing", severity: "high", title: "Missing child reported — Pushkar Ghat 3", district: "Rajamahendravaram", ago: "2m", featureId: "missing-1" },
  { id: "a2", layer: "incident", severity: "critical", title: "Crowd surge near Kotilingala Ghat", district: "Rajamahendravaram", ago: "4m" },
  { id: "a3", layer: "eru", severity: "moderate", title: "ERU-1042 dispatched · medical", district: "Kakinada", ago: "6m" },
  { id: "a4", layer: "diversion", severity: "low", title: "NH-16 diversion activated", district: "East Godavari", ago: "9m", featureId: "diversion-1" },
  { id: "a5", layer: "drone", severity: "info", title: "Drone grid online · Pushkar Ghats", district: "Rajamahendravaram", ago: "12m", featureId: "drone-1" },
  { id: "a6", layer: "incident", severity: "high", title: "Lost & found queue overflow", district: "Konaseema", ago: "15m" },
  { id: "a7", layer: "checkpost", severity: "low", title: "Check post CP-23 vehicle backlog", district: "Eluru", ago: "18m" },
  { id: "a8", layer: "medical", severity: "moderate", title: "Med camp surge · ORS restock", district: "West Godavari", ago: "21m" },
];

export const STATUS_CARDS: StatusCard[] = [
  { id: "units", label: "Units Deployed", value: "1,024", delta: "+38", tone: "cyan", icon: "ShieldCheck" },
  { id: "active", label: "Active Incidents", value: "27", delta: "+5", tone: "red", icon: "TriangleAlert" },
  { id: "drones", label: "Drones Airborne", value: "12", delta: "live", tone: "green", icon: "Radar" },
  { id: "cctv", label: "CCTV Online", value: "236/240", delta: "98%", tone: "blue", icon: "Cctv" },
  { id: "crowd", label: "Peak Crowd Index", value: "High", delta: "Ghat zone", tone: "amber", icon: "Users" },
  { id: "response", label: "Avg Response", value: "4.2m", delta: "-0.6m", tone: "green", icon: "Timer" },
];

/** Future capabilities — architecture-ready, off in the demo. */
export const CAPABILITIES: CommandCapabilities = {
  map3D: false, droneFeeds: false, aiAnalytics: false,
  crowdHeatmap: false, liveGps: false, predictive: false,
};

export const toLatLng = (c: LngLat): [number, number] => [c[1], c[0]];
