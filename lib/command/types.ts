/**
 * Pushkara Mithra — AP Police Command Center: domain model.
 *
 * Designed to scale: every operational feature is a typed `OpsFeature` on a
 * registered `OpsLayer`, so new layers (3D assets, drone feeds, AI-predicted
 * incidents, crowd heatmaps, live GPS tracks) plug in without touching the map
 * engine. Mock data today → live streams tomorrow via the same shapes.
 */

export type LngLat = [number, number]; // [lng, lat]

/** Every operational layer in the command center. */
export type OpsLayerKey =
  | "police" // Police Stations
  | "checkpost" // Check Posts
  | "control" // Temporary Pushkar Control Rooms
  | "eru" // Emergency Response Units
  | "incident" // Incident Markers
  | "missing" // Missing Person Alerts
  | "medical" // Medical Camps
  | "diversion" // Traffic Diversions
  | "cctv" // CCTV Locations
  | "drone"; // Drone Monitoring Points

export type Severity = "info" | "low" | "moderate" | "high" | "critical";
export type OpsStatus = "active" | "standby" | "alert" | "offline";

/** A single point feature on the map. Stream-ready (id is stable). */
export interface OpsFeature {
  id: string;
  layer: OpsLayerKey;
  name: string;
  at: LngLat;
  district: string;
  status: OpsStatus;
  severity?: Severity;
  detail?: string;
  /** mock telemetry — swap for live values later */
  meta?: Record<string, string | number>;
  /** beacon = animate a pulse (police, drones, live incidents) */
  beacon?: boolean;
}

/** Visual + behavioural config for a layer (drives the UI + map). */
export interface OpsLayerDef {
  key: OpsLayerKey;
  label: string;
  icon: string; // lucide name, resolved in the component
  color: string; // accent hex
  /** clustered on the map when dense (incidents, cctv…) */
  cluster?: boolean;
  /** on by default in the demo */
  on?: boolean;
}

/** Live alert-feed item. */
export interface OpsAlert {
  id: string;
  layer: OpsLayerKey;
  severity: Severity;
  title: string;
  district: string;
  /** "2m", "11m" … precomputed so it never causes a hydration mismatch */
  ago: string;
  featureId?: string;
}

/** Per-district rollup for the statistics panel. */
export interface DistrictStat {
  id: string;
  name: string;
  at: LngLat;
  units: number;
  incidents: number;
  crowd: "normal" | "moderate" | "high";
  /** focus districts get prominence */
  focus?: boolean;
}

/** A KPI shown in the real-time status cards. */
export interface StatusCard {
  id: string;
  label: string;
  value: string;
  delta?: string;
  tone: "cyan" | "blue" | "amber" | "red" | "green";
  icon: string;
}

/**
 * Future capability flags — the architecture is wired so these can be turned on
 * without restructuring. Mock/off today; live tomorrow.
 */
export interface CommandCapabilities {
  map3D: boolean; // pitched/extruded 3D buildings + terrain
  droneFeeds: boolean; // live drone video tiles
  aiAnalytics: boolean; // anomaly / pattern detection
  crowdHeatmap: boolean; // density heat layer
  liveGps: boolean; // real-time unit tracking
  predictive: boolean; // predictive incident hotspots
}
