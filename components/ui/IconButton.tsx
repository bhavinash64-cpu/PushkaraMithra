"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface IconButtonProps {
  label: string;
  active?: boolean;
  accent?: string;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

/**
 * Round, Apple-style glass icon button used across the floating docks.
 * Accessible (aria-label), animated press, optional accent highlight.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, active, accent, className, onClick, children }, ref) => (
    <motion.button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.06 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      style={active && accent ? { background: accent, color: "#fff" } : undefined}
      className={cn(
        "grid h-12 w-12 place-items-center rounded-2xl text-ink-soft",
        "transition-colors",
        active
          ? "shadow-float"
          : "bg-white/55 hover:bg-white/80 active:bg-white/90",
        className,
      )}
    >
      {children}
    </motion.button>
  ),
);
IconButton.displayName = "IconButton";
