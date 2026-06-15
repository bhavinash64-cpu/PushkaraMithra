import type { LiveUpdate } from "@/lib/types";

/** Auto-scrolling live information strip content. */
export const LIVE_UPDATES: LiveUpdate[] = [
  { id: "u1", tone: "ok", icon: "🟢", message: "Crowd normal at Main Ghat" },
  {
    id: "u2",
    tone: "warn",
    icon: "⚠",
    message: "Traffic diversion near Ghat 3",
  },
  {
    id: "u3",
    tone: "info",
    icon: "🏥",
    message: "Medical camp open at Zone B",
  },
  {
    id: "u4",
    tone: "ok",
    icon: "🚌",
    message: "Free shuttle running every 10 min",
  },
  {
    id: "u5",
    tone: "info",
    icon: "🅿",
    message: "Parking Zone A · 40% spaces left",
  },
];
