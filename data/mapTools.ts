import type { LocationCategory } from "@/lib/types";
import {
  Navigation,
  Landmark,
  CircleParking,
  Cross,
  Shield,
  Toilet,
  Bus,
  type LucideIcon,
} from "lucide-react";

export interface ToolItem {
  id: "my-location" | LocationCategory;
  label: string;
  icon: LucideIcon;
  /** Tailwind gradient + accent used by markers/dock highlight. */
  accent: string;
}

/** Left floating dock — icon-only Apple-style tools. */
export const MAP_TOOLS: ToolItem[] = [
  { id: "my-location", label: "My Location", icon: Navigation, accent: "#0a84ff" },
  { id: "ghat", label: "Ghats", icon: Landmark, accent: "#ff8a2b" },
  { id: "parking", label: "Parking", icon: CircleParking, accent: "#0a84ff" },
  { id: "medical", label: "Medical", icon: Cross, accent: "#ff3b30" },
  { id: "police", label: "Police", icon: Shield, accent: "#0050b4" },
  { id: "toilet", label: "Toilets", icon: Toilet, accent: "#34c759" },
  { id: "transport", label: "Transport", icon: Bus, accent: "#af52de" },
];

/** Per-category visual identity for markers. */
export const CATEGORY_STYLE: Record<
  LocationCategory,
  { color: string; icon: LucideIcon; label: string }
> = {
  ghat: { color: "#ff8a2b", icon: Landmark, label: "Ghat" },
  parking: { color: "#0a84ff", icon: CircleParking, label: "Parking" },
  medical: { color: "#ff3b30", icon: Cross, label: "Medical" },
  police: { color: "#0050b4", icon: Shield, label: "Police" },
  toilet: { color: "#34c759", icon: Toilet, label: "Toilet" },
  transport: { color: "#af52de", icon: Bus, label: "Transport" },
};
