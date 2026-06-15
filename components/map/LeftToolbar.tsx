"use client";

import { motion } from "framer-motion";
import { MAP_TOOLS, type ToolItem } from "@/data/mapTools";
import { IconButton } from "@/components/ui/IconButton";

interface Props {
  active: ToolItem["id"] | null;
  onSelect: (id: ToolItem["id"]) => void;
}

/** Left floating glass dock — icon-only Apple-style filter tools. */
export function LeftToolbar({ active, onSelect }: Props) {
  return (
    <motion.nav
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.25, type: "spring", stiffness: 220, damping: 24 }}
      className="glass-dock pointer-events-auto flex flex-col items-center gap-1.5 rounded-[1.6rem] p-1.5"
      aria-label="Map layers"
    >
      {MAP_TOOLS.map((tool) => {
        const Icon = tool.icon;
        return (
          <div key={tool.id} className="group relative">
            <IconButton
              label={tool.label}
              active={active === tool.id}
              accent={tool.accent}
              onClick={() => onSelect(tool.id)}
            >
              <Icon className="h-[22px] w-[22px]" strokeWidth={2.1} />
            </IconButton>
            {/* tooltip */}
            <span className="pointer-events-none absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink/85 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-float backdrop-blur transition group-hover:opacity-100">
              {tool.label}
            </span>
          </div>
        );
      })}
    </motion.nav>
  );
}
