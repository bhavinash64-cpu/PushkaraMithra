"use client";

import { motion } from "framer-motion";
import { LIVE_UPDATES } from "@/data/liveUpdates";
import type { LiveUpdateTone } from "@/lib/types";
import { cn } from "@/lib/utils";

const TONE_DOT: Record<LiveUpdateTone, string> = {
  ok: "text-emerald-500",
  warn: "text-amber-500",
  info: "text-brand",
};

/** Thin floating glass strip with elegant, infinite auto-scrolling updates. */
export function LiveInfoStrip() {
  // Duplicate the list so the marquee loops seamlessly at -50%.
  const items = [...LIVE_UPDATES, ...LIVE_UPDATES];

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.06, type: "spring", stiffness: 380, damping: 34 }}
      className="glass pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-full px-3.5 py-1.5"
    >
      <span className="z-10 flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Live
      </span>

      <div className="relative flex-1 overflow-hidden">
        <div className="flex w-max animate-marquee items-center gap-8 pr-8">
          {items.map((u, i) => (
            <span
              key={`${u.id}-${i}`}
              className="flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-ink-soft"
            >
              <span className={cn("text-sm", TONE_DOT[u.tone])}>{u.icon}</span>
              {u.message}
            </span>
          ))}
        </div>
        {/* edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-white/70 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white/70 to-transparent" />
      </div>
    </motion.div>
  );
}
