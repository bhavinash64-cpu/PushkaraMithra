import type { MapLocation } from "@/lib/types";

/**
 * Godavari Pushkaralu points of interest around Rajahmundry.
 * `coordinates` drive the live Mapbox basemap; `position` drives the
 * illustrated fallback map (fractional 0–1 offsets from top-left).
 */
export const LOCATIONS: MapLocation[] = [
  {
    id: "papanasam-ghat",
    name: "Papanasam Ghat",
    nameTe: "పాపనాశం ఘాట్",
    category: "ghat",
    coordinates: [81.776, 16.997],
    position: { x: 0.52, y: 0.2 },
    crowd: "moderate",
    detail: "Main bathing ghat — pushkara snanam point.",
  },
  {
    id: "kotilingala-ghat",
    name: "Kotilingala Ghat",
    nameTe: "కోటిలింగాల ఘాట్",
    category: "ghat",
    coordinates: [81.789, 16.985],
    position: { x: 0.7, y: 0.32 },
    crowd: "high",
    detail: "Historic ghat with temple complex.",
  },
  {
    id: "rama-ghat",
    name: "Rama Ghat",
    nameTe: "రామ ఘాట్",
    category: "ghat",
    coordinates: [81.78, 16.97],
    position: { x: 0.64, y: 0.44 },
    crowd: "low",
    detail: "Quieter ghat, ideal for elderly pilgrims.",
  },
  {
    id: "siripuram-ghat",
    name: "Siripuram Ghat",
    nameTe: "సిరిపురం ఘాట్",
    category: "ghat",
    coordinates: [81.762, 16.96],
    position: { x: 0.42, y: 0.66 },
    crowd: "moderate",
    detail: "Wide steps with shaded waiting area.",
  },
  {
    id: "parking-a",
    name: "Parking Zone A",
    category: "parking",
    coordinates: [81.795, 16.99],
    position: { x: 0.78, y: 0.22 },
    detail: "1,200 cars · 60% full",
  },
  {
    id: "parking-b",
    name: "Parking Zone B",
    category: "parking",
    coordinates: [81.755, 16.98],
    position: { x: 0.32, y: 0.4 },
    detail: "Two-wheeler parking · open",
  },
  {
    id: "medical-1",
    name: "Medical Camp · Zone B",
    category: "medical",
    coordinates: [81.77, 16.992],
    position: { x: 0.34, y: 0.28 },
    detail: "24×7 camp with ambulance bay.",
  },
  {
    id: "medical-2",
    name: "First Aid · Ghat 3",
    category: "medical",
    coordinates: [81.792, 16.972],
    position: { x: 0.82, y: 0.42 },
    detail: "First aid & ORS station.",
  },
  {
    id: "police-1",
    name: "Police Help Booth",
    category: "police",
    coordinates: [81.767, 16.978],
    position: { x: 0.36, y: 0.52 },
    detail: "AP Police assistance & lost-and-found.",
  },
  {
    id: "police-2",
    name: "Control Room",
    category: "police",
    coordinates: [81.788, 16.995],
    position: { x: 0.74, y: 0.18 },
    detail: "Central command & surveillance.",
  },
  {
    id: "toilet-1",
    name: "Sanitation Block",
    category: "toilet",
    coordinates: [81.773, 16.965],
    position: { x: 0.46, y: 0.58 },
    detail: "Clean facilities · drinking water.",
  },
  {
    id: "transport-1",
    name: "Shuttle Stop",
    category: "transport",
    coordinates: [81.8, 16.975],
    position: { x: 0.86, y: 0.6 },
    detail: "Free e-shuttle to all ghats.",
  },
];

/** Approximate center of the pushkara stretch of the Godavari at Rajahmundry. */
export const MAP_CENTER: [number, number] = [81.778, 16.98];
export const MAP_ZOOM = 13.4;
