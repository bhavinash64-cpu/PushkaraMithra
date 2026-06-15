/**
 * Shared domain types for the Pushkara Mithra experience.
 * All data structures across the app are typed from here.
 */

export type LocationCategory =
  | "ghat"
  | "parking"
  | "medical"
  | "police"
  | "toilet"
  | "transport";

export type CrowdLevel = "low" | "moderate" | "high";

export interface MapLocation {
  id: string;
  name: string;
  /** Telugu localized name. */
  nameTe?: string;
  category: LocationCategory;
  /** [longitude, latitude] — Mapbox order. */
  coordinates: [number, number];
  /** Fractional position on the illustrated fallback map (0–1). */
  position: { x: number; y: number };
  crowd?: CrowdLevel;
  detail?: string;
}

export type LiveUpdateTone = "ok" | "warn" | "info";

export interface LiveUpdate {
  id: string;
  tone: LiveUpdateTone;
  icon: string;
  message: string;
}

export type LanguageCode = "en" | "te" | "hi";

export interface Language {
  code: LanguageCode;
  label: string;
  native: string;
}

export interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
}

export interface MapAssistantCommand {
  id: number;
  category?: LocationCategory;
  locationId?: string;
  label: string;
}
