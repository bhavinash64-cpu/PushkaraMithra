"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, Navigation2 } from "lucide-react";
import { CATEGORY_STYLE } from "@/data/mapTools";
import type { CrowdLevel, MapLocation } from "@/lib/types";

const CROWD_META: Record<CrowdLevel, { label: string; color: string }> = {
  low: { label: "Crowd low", color: "#34c759" },
  moderate: { label: "Crowd moderate", color: "#ff9f0a" },
  high: { label: "Crowd high", color: "#ff3b30" },
};

interface Props {
  location: MapLocation | null;
  onClose: () => void;
}

/**
 * Slim transient glass popover shown when a marker is tapped — standard
 * map interaction (not a persistent dashboard card). Auto-dismissible.
 */
export function LocationDetail({ location, onClose }: Props) {
  return (
    <AnimatePresence>
      {location && (
        <motion.div
          key={location.id}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="glass-strong pointer-events-auto w-[min(20rem,80vw)] rounded-3xl p-4"
        >
          <div className="flex items-start gap-3">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-white shadow-float"
              style={{ background: CATEGORY_STYLE[location.category].color }}
            >
              {(() => {
                const Icon = CATEGORY_STYLE[location.category].icon;
                return <Icon className="h-5 w-5" strokeWidth={2.3} />;
              })()}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[15px] font-bold leading-tight text-ink">
                {location.name}
              </h3>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                {CATEGORY_STYLE[location.category].label}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-7 w-7 place-items-center rounded-full bg-white/60 text-ink-muted transition hover:bg-white/90"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {location.detail && (
            <p className="mt-3 text-[13px] leading-snug text-ink-soft">
              {location.detail}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between">
            {location.crowd ? (
              <span
                className="flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: CROWD_META[location.crowd].color }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: CROWD_META[location.crowd].color }}
                />
                {CROWD_META[location.crowd].label}
              </span>
            ) : (
              <span />
            )}
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white shadow-float transition active:scale-95"
            >
              <Navigation2 className="h-3.5 w-3.5" />
              Directions
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
