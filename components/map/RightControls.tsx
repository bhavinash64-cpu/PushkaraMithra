"use client";

import { motion } from "framer-motion";
import { Layers, Plus, Minus, LocateFixed } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";

interface Props {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocate: () => void;
  onToggleLayers: () => void;
  locating?: boolean;
}

/** Right floating glass controls — layers, zoom, current location. */
export function RightControls({
  onZoomIn,
  onZoomOut,
  onLocate,
  onToggleLayers,
  locating,
}: Props) {
  return (
    <div className="pointer-events-auto flex flex-col items-center gap-2">
      <motion.div
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 220, damping: 24 }}
        className="glass-dock rounded-[1.4rem] p-1.5"
      >
        <IconButton label="Map layers" onClick={onToggleLayers}>
          <Layers className="h-[21px] w-[21px]" strokeWidth={2.1} />
        </IconButton>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.36, type: "spring", stiffness: 220, damping: 24 }}
        className="glass-dock flex flex-col rounded-[1.4rem] p-1.5"
      >
        <IconButton label="Zoom in" onClick={onZoomIn}>
          <Plus className="h-[21px] w-[21px]" strokeWidth={2.4} />
        </IconButton>
        <span className="mx-auto my-0.5 h-px w-6 bg-ink/10" />
        <IconButton label="Zoom out" onClick={onZoomOut}>
          <Minus className="h-[21px] w-[21px]" strokeWidth={2.4} />
        </IconButton>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.42, type: "spring", stiffness: 220, damping: 24 }}
        className="glass-dock rounded-[1.4rem] p-1.5"
      >
        <IconButton label="My current location" onClick={onLocate}>
          <LocateFixed
            className={`h-[21px] w-[21px] ${locating ? "animate-spin text-brand" : ""}`}
            strokeWidth={2.2}
          />
        </IconButton>
      </motion.div>
    </div>
  );
}
