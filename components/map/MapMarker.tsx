"use client";

import { motion } from "framer-motion";
import { CATEGORY_STYLE } from "@/data/mapTools";
import type { MapLocation } from "@/lib/types";

interface Props {
  location: MapLocation;
  /** Absolute position within the map area, as CSS values. */
  x: number | string;
  y: number | string;
  active?: boolean;
  index?: number;
  onSelect?: (loc: MapLocation) => void;
}

/** Floating glass teardrop marker with soft shadow + entrance animation. */
export function MapMarker({ location, x, y, active, index = 0, onSelect }: Props) {
  const style = CATEGORY_STYLE[location.category];
  const Icon = style.icon;

  return (
    <motion.button
      type="button"
      aria-label={location.name}
      onClick={() => onSelect?.(location)}
      initial={{ opacity: 0, scale: 0, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        delay: 0.4 + index * 0.05,
        type: "spring",
        stiffness: 380,
        damping: 18,
      }}
      whileHover={{ scale: 1.12, zIndex: 50 }}
      whileTap={{ scale: 0.95 }}
      className="absolute z-30 -translate-x-1/2 -translate-y-full"
      style={{ left: x, top: y }}
    >
      <span className="relative flex flex-col items-center">
        {/* pin body */}
        <span
          className="grid h-9 w-9 place-items-center rounded-full border-2 border-white text-white shadow-[0_6px_16px_rgba(8,28,56,0.4)]"
          style={{ background: style.color }}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={2.4} />
        </span>
        {/* stem */}
        <span
          className="-mt-1 h-2.5 w-2.5 rotate-45 rounded-[2px] border-b-2 border-r-2 border-white"
          style={{ background: style.color }}
        />
        {/* ground shadow */}
        <span className="mt-0.5 h-1.5 w-4 rounded-full bg-black/25 blur-[2px]" />

        {active && (
          <span
            className="absolute -top-1 left-1/2 h-9 w-9 -translate-x-1/2 animate-pulse-ring rounded-full"
            style={{ background: style.color, opacity: 0.4 }}
          />
        )}

        {/* label on hover/active */}
        <span className="pointer-events-none absolute top-full mt-1 hidden whitespace-nowrap rounded-full bg-ink/85 px-2 py-0.5 text-[10px] font-medium text-white opacity-0 backdrop-blur transition group-hover:block">
          {location.name}
        </span>
      </span>
    </motion.button>
  );
}
