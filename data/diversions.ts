/**
 * Godavari Pushkaralu 2027 — Police Traffic Diversion command data.
 * Ported verbatim from the official command dashboard. Coordinates are
 * [lng, lat]; Leaflet consumes them as [lat, lng] (see toLatLng).
 */

export type LngLat = [number, number];

/** Real coordinates [lng, lat] for every town/place referenced by a route. */
export const PLACES: Record<string, LngLat> = {
  Kathipudi: [82.428, 17.156], Yanam: [82.218, 16.733], Machilipatnam: [81.139, 16.187],
  Ongole: [80.046, 15.503], Vijayawada: [80.648, 16.506], Tuni: [82.546, 17.358],
  Khammam: [80.151, 17.247], Tiruvuru: [80.611, 17.11], TNarsapuram: [80.78, 17.06],
  Jangareddygudem: [81.3, 17.122], Koyyalagudem: [81.212, 17.01], Nallajerla: [81.483, 16.967],
  Devarapalli: [81.598, 17.097], Polavaram: [81.644, 17.247], Gundugolanu: [81.353, 16.783],
  Tanuku: [81.681, 16.752], Tadepalligudem: [81.527, 16.814], Nidadavolu: [81.672, 16.91],
  Kovvur: [81.73, 17.013], Rajahmundry: [81.804, 16.999], Rajanagaram: [81.876, 17.06],
  Korukonda: [81.928, 17.157], Gokavaram: [81.847, 17.272], Vadisaleru: [82.0, 17.08],
  Dwarapudi: [81.951, 17.018], Samalkota: [82.176, 17.053], Pithapuram: [82.253, 17.114],
  Peddapuram: [82.139, 17.078], Kirlampudi: [82.183, 17.158], Prathipadu: [82.232, 17.232],
  Jaggampeta: [82.073, 17.18], Mallisala: [81.962, 17.221], Katravulapalli: [82.1, 17.13],
  Kakinada: [82.247, 16.989], Turangi: [82.205, 16.985], Anaparthi: [81.998, 16.934],
  Vemagiri: [81.823, 16.967], Mandapeta: [81.929, 16.866], Ravulapalem: [81.833, 16.77],
  Jonnada: [81.952, 16.792], Kothapeta: [81.943, 16.722], Amalapuram: [82.006, 16.578],
  Mummidivaram: [82.122, 16.643], Ramachandrapuram: [82.027, 16.838], Penugonda: [81.74, 16.652],
  Peravali: [81.658, 16.832], Palakollu: [81.731, 16.516], Narsapuram: [81.694, 16.434],
  Bhimavaram: [81.521, 16.544], Undi: [81.45, 16.6], Akiveedu: [81.378, 16.594],
  Kaikaluru: [81.211, 16.553], Gudivada: [80.993, 16.434], Pamarru: [80.96, 16.345],
  HanumanJunction: [80.9, 16.62], Eluru: [81.103, 16.713], Nuzvid: [80.848, 16.788],
  Ibrahimpatnam: [80.553, 16.601], Guntur: [80.437, 16.306], Chilakaluripeta: [80.165, 16.089],
  Bapatla: [80.467, 15.904], Chirala: [80.367, 15.824], Repalli: [80.829, 16.018],
  Annavaram: [82.41, 17.28], Razole: [81.838, 16.473], Aswaraopeta: [80.96, 17.24],
};

/** Display names (some have suffixes/abbreviations). */
export const NAMES: Record<string, string> = {
  Kathipudi: "Kathipudi", Yanam: "Yanam", Machilipatnam: "Machilipatnam", Ongole: "Ongole",
  Vijayawada: "Vijayawada", Tuni: "Tuni", Khammam: "Khammam", Tiruvuru: "Tiruvuru",
  TNarsapuram: "T. Narsapuram", Jangareddygudem: "Jangareddygudem", Koyyalagudem: "Koyyalagudem",
  Nallajerla: "Nallajerla", Devarapalli: "Devarapalli", Polavaram: "Polavaram",
  Gundugolanu: "Gundugolanu", Tanuku: "Tanuku", Tadepalligudem: "Tadepalligudem",
  Nidadavolu: "Nidadavolu", Kovvur: "Kovvur", Rajahmundry: "Rajahmundry", Rajanagaram: "Rajanagaram",
  Korukonda: "Korukonda", Gokavaram: "Gokavaram", Vadisaleru: "Vadisaleru", Dwarapudi: "Dwarapudi",
  Samalkota: "Samalkota", Pithapuram: "Pithapuram", Peddapuram: "Peddapuram", Kirlampudi: "Kirlampudi",
  Prathipadu: "Prathipadu", Jaggampeta: "Jaggampeta", Mallisala: "Mallisala", Katravulapalli: "Katravulapalli",
  Kakinada: "Kakinada", Turangi: "Turangi (KKD)", Anaparthi: "Anaparthi", Vemagiri: "Vemagiri",
  Mandapeta: "Mandapeta", Ravulapalem: "Ravulapalem", Jonnada: "Jonnada", Kothapeta: "Kothapeta",
  Amalapuram: "Amalapuram", Mummidivaram: "Mummidivaram", Ramachandrapuram: "Ramachandrapuram",
  Penugonda: "Penugonda", Peravali: "Peravali", Palakollu: "Palakollu", Narsapuram: "Narsapuram",
  Bhimavaram: "Bhimavaram", Undi: "Undi", Akiveedu: "Akiveedu", Kaikaluru: "Kaikaluru",
  Gudivada: "Gudivada", Pamarru: "Pamarru", HanumanJunction: "Hanuman Jn", Eluru: "Eluru",
  Nuzvid: "Nuzvid", Ibrahimpatnam: "Ibrahimpatnam", Guntur: "Guntur", Chilakaluripeta: "Chilakaluripeta",
  Bapatla: "Bapatla", Chirala: "Chirala", Repalli: "Repalli", Annavaram: "Annavaram",
  Razole: "Razole", Aswaraopeta: "Aswaraopeta",
};

export interface Diversion {
  no: number;
  color: string;
  road: string;
  from: string;
  via: string[];
  to: string;
  km: string;
  /** Ordered waypoint keys (into PLACES) defining the corridor. */
  wps: string[];
}

/** The 14 official diversions (exact colours from the source map). */
export const DIVERSIONS: Diversion[] = [
  { no: 1, color: "#ffd400", road: "NH-216", from: "Kathipudi", via: ["Yanam", "Machilipatnam"], to: "Ongole", km: "395 KM",
    wps: ["Kathipudi", "Kakinada", "Yanam", "Amalapuram", "Razole", "Narsapuram", "Machilipatnam", "Repalli", "Bapatla", "Chirala", "Ongole"] },
  { no: 2, color: "#c2178f", road: "NH-16", from: "Ongole", via: ["Vijayawada"], to: "Tuni", km: "420 KM",
    wps: ["Ongole", "Chilakaluripeta", "Vijayawada", "Eluru", "Tadepalligudem", "Nidadavolu", "Rajahmundry", "Dwarapudi", "Samalkota", "Pithapuram", "Annavaram", "Tuni"] },
  { no: 3, color: "#01b050", road: "Green field NH-365BG", from: "Khammam", via: ["T. Narsapuram"], to: "Devarapalli", km: "165 KM",
    wps: ["Khammam", "Tiruvuru", "TNarsapuram", "Jangareddygudem", "Nallajerla", "Devarapalli"] },
  { no: 4, color: "#17375d", road: "NH-216A", from: "Gundugolanu", via: ["Jonnada", "Dwarapudi"], to: "Samalkota", km: "160 KM",
    wps: ["Gundugolanu", "Tadepalligudem", "Ravulapalem", "Jonnada", "Mandapeta", "Dwarapudi", "Samalkota"] },
  { no: 5, color: "#01b0f1", road: "NH-216A · NH-516D", from: "Aswaraopeta", via: ["Koyyalagudem", "Tadepalligudem"], to: "Jonnada", km: "138 KM",
    wps: ["Aswaraopeta", "Koyyalagudem", "Jangareddygudem", "Tadepalligudem", "Ravulapalem", "Jonnada"] },
  { no: 6, color: "#1f4e96", road: "NH-216 & NH-65", from: "Palakollu", via: ["Pamarru"], to: "Vijayawada", km: "150 KM",
    wps: ["Palakollu", "Bhimavaram", "Akiveedu", "Kaikaluru", "Gudivada", "Pamarru", "Vijayawada"] },
  { no: 7, color: "#e07b1f", road: "SH-40", from: "Vemagiri", via: ["Anaparthi"], to: "Samalkota", km: "49 KM",
    wps: ["Vemagiri", "Anaparthi", "Samalkota"] },
  { no: 8, color: "#17375d", road: "NH-216A", from: "Turangi (KKD)", via: ["Mandapeta"], to: "Jonnada", km: "54 KM",
    wps: ["Turangi", "Ramachandrapuram", "Mandapeta", "Jonnada"] },
  { no: 9, color: "#f23002", road: "ADB Road (SH-15)", from: "Samalkota", via: ["Vadisaleru"], to: "Rajanagaram", km: "34 KM",
    wps: ["Samalkota", "Vadisaleru", "Rajanagaram"] },
  { no: 10, color: "#7a7a7a", road: "NH-216E", from: "Amalapuram", via: ["Kothapeta"], to: "Ravulapalem", km: "32 KM",
    wps: ["Amalapuram", "Kothapeta", "Ravulapalem"] },
  { no: 11, color: "#1f4e96", road: "NH-216A", from: "Palakollu", via: ["Penugonda"], to: "Peravali", km: "28 KM",
    wps: ["Palakollu", "Penugonda", "Peravali"] },
  { no: 12, color: "#3f8a45", road: "SH-170", from: "Samalkota", via: ["Kirlampudi"], to: "Prathipadu", km: "26 KM",
    wps: ["Samalkota", "Kirlampudi", "Prathipadu"] },
  { no: 13, color: "#111111", road: "SH-164", from: "Peddapuram", via: ["Katravulapalli"], to: "Jaggampeta", km: "15 KM",
    wps: ["Peddapuram", "Katravulapalli", "Jaggampeta"] },
  { no: 14, color: "#7a352a", road: "SH-164", from: "Jaggampeta", via: ["Mallisala"], to: "Gokavaram", km: "48 KM",
    wps: ["Jaggampeta", "Mallisala", "Gokavaram"] },
];

/** Interactive key junctions. */
export const JUNCTIONS: string[] = [
  "Kathipudi", "Rajahmundry", "Dwarapudi", "Ravulapalem", "Samalkota", "Kakinada",
  "Tadepalligudem", "Gundugolanu", "Eluru", "Vijayawada", "Amalapuram", "Mandapeta", "Jonnada",
];

export type Facility = [string, LngLat];

export const GHATS: Facility[] = [
  ["Pushkar Ghat", [81.785, 16.999]], ["Kotilingala Ghat", [81.778, 17.006]],
  ["Saraswati Ghat", [81.783, 17.012]], ["Gowthami Ghat", [81.789, 16.994]],
  ["Kovvur Ghat", [81.731, 17.017]], ["Pattiseema Ghat", [81.62, 17.21]],
  ["Narsapuram Ghat", [81.694, 16.432]],
];

export const MEDICAL: Facility[] = [
  ["GGH Rajahmundry", [81.786, 17.001]], ["GGH Kakinada", [82.238, 16.957]],
  ["Area Hospital Amalapuram", [82.008, 16.58]], ["DH Eluru", [81.103, 16.713]],
  ["GGH Vijayawada", [80.62, 16.512]], ["Area Hospital Mandapeta", [81.929, 16.866]],
  ["Area Hospital Ravulapalem", [81.833, 16.77]], ["Area Hospital Palakollu", [81.731, 16.516]],
  ["Area Hospital Tanuku", [81.681, 16.752]], ["CHC Kathipudi", [82.428, 17.156]],
];

export const POLICE: Facility[] = [
  "Rajahmundry", "Kakinada", "Samalkota", "Mandapeta", "Ravulapalem", "Kothapeta",
  "Amalapuram", "Eluru", "Bhimavaram", "Palakollu", "Narsapuram", "Tadepalligudem", "Nidadavolu",
  "Kovvur", "Anaparthi", "Peddapuram", "Pithapuram", "Tuni", "Jaggampeta", "Gokavaram", "Vijayawada", "Gundugolanu",
].map((k) => [NAMES[k] + " PS", PLACES[k]] as Facility);

export const CONTROL: Facility[] = [
  ["Pushkar Main Control Room", [81.785, 16.999]], ["District Control Room Kakinada", [82.247, 16.989]],
  ["District Control Room Rajahmundry", [81.804, 16.999]], ["District Control Room Eluru", [81.103, 16.713]],
  ["Konaseema Control Room Amalapuram", [82.006, 16.578]], ["NTR Control Room Vijayawada", [80.648, 16.506]],
];

export const PARKING: Facility[] = [
  ["P1 Aryapuram", [81.8, 16.985]], ["P2 Kambala Tank", [81.792, 16.965]],
  ["P3 Kadiyam", [81.778, 16.951]], ["P4 Dhavaleswaram", [81.77, 16.942]],
  ["P5 Kovvur", [81.735, 17.008]], ["P6 Morampudi", [81.815, 17.012]],
];

/**
 * Curated "showcase" placements for the default map view. The 7 official ghats
 * and 6 parking bays all sit inside Rajahmundry city (within ~1 km), so at the
 * regional delta zoom they pile onto the gold hero marker. These spread the
 * pins across real delta towns so the map reads clean and populated — exactly
 * like the reference — while the full official sets stay in PLACES/GHATS/PARKING.
 */
/**
 * Ghat pins shown distinctly on the map. The four city-centre ghats (Pushkar,
 * Kotilingala, Saraswati, Gowthami) all sit on top of the Rajahmundry hero
 * marker, so the layer shows the geographically distinct bathing points around
 * the delta; the gold hero represents the main Pushkar ghat cluster itself.
 */
export const SHOWCASE_GHATS: Facility[] = [
  ["Pattiseema Ghat", [81.62, 17.21]],
  ["Kovvur Ghat", [81.731, 17.013]],
  ["Dowleswaram Ghat", [81.77, 16.94]],
  ["Dwarapudi Ghat", [81.951, 17.018]],
  ["Ravulapalem Ghat", [81.833, 16.77]],
  ["Narsapuram Ghat", [81.694, 16.43]],
];

export const SHOWCASE_PARKING: Facility[] = [
  ["P · Morampudi", [81.83, 17.025]],
  ["P · Kadiyam", [81.778, 16.951]],
  ["P · Korukonda", [81.928, 17.157]],
];

export const SHOWCASE_MEDICAL: Facility[] = [
  ["GGH Rajahmundry", [81.786, 17.001]],
  ["GGH Kakinada", [82.238, 16.957]],
  ["Camp · Mandapeta", [81.929, 16.866]],
];

export const SHOWCASE_POLICE: Facility[] = [
  ["Rajahmundry City PS", [81.812, 16.992]],
  ["Kakinada PS", [82.247, 16.989]],
  ["Samalkota PS", [82.176, 17.053]],
  ["Ravulapalem PS", [81.833, 16.77]],
];

/** Crowd-density zones for the operational heat layer. */
export const CROWD_ZONES: { at: LngLat; level: "low" | "moderate" | "high"; label: string }[] = [
  { at: [81.785, 16.999], level: "high", label: "Pushkar Ghat" },
  { at: [81.804, 16.999], level: "moderate", label: "Rajahmundry City" },
  { at: [81.731, 17.013], level: "moderate", label: "Kovvur Ghat" },
  { at: [81.951, 17.018], level: "low", label: "Dwarapudi" },
];

/** Emergency corridors (red dashed) — ADB road + Samalkota-Kakinada + Rajahmundry-Kovvur links. */
export const EMERGENCY_CORRIDORS: string[][] = [
  ["Samalkota", "Vadisaleru", "Rajanagaram", "Rajahmundry"],
  ["Samalkota", "Kakinada"],
  ["Rajahmundry", "Kovvur"],
];

/** View bounds [[south,west],[north,east]] in Leaflet [lat,lng] order. */
export const REGION_BOUNDS: [[number, number], [number, number]] = [[15.45, 79.85], [17.55, 82.85]];
export const DELTA_BOUNDS: [[number, number], [number, number]] = [[16.45, 81.3], [17.3, 82.45]];

export type LayerKey =
  | "diversions" | "junctions" | "ghats" | "parking" | "medical" | "police" | "control" | "emergency" | "crowd";

export interface LayerDef {
  key: LayerKey;
  label: string;
  /** lucide-react icon name resolved in the component. */
  icon: string;
  color: string;
}

/** Operational layers shown in the on-demand Layers panel (simplified set). */
export const LAYER_DEFS: LayerDef[] = [
  { key: "diversions", label: "Traffic Diversions", icon: "Signpost", color: "#0a84ff" },
  { key: "ghats", label: "Pushkar Ghats", icon: "Waves", color: "#0a6cff" },
  { key: "parking", label: "Parking Areas", icon: "CircleParking", color: "#16a34a" },
  { key: "medical", label: "Medical Camps", icon: "Cross", color: "#ef4444" },
  { key: "police", label: "Police & Help", icon: "Shield", color: "#2563eb" },
  { key: "crowd", label: "Crowd Density", icon: "Activity", color: "#f59e0b" },
];

/** Convert a [lng,lat] pair to Leaflet's [lat,lng]. */
export const toLatLng = (c: LngLat): [number, number] => [c[1], c[0]];
