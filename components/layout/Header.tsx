"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";
import { ApPoliceBadge } from "@/components/ui/ApPoliceBadge";
import { SearchBar } from "@/components/ui/SearchBar";
import { EmergencyButton } from "@/components/ui/EmergencyButton";

/**
 * Clean command navigation — Apple Maps / Linear / Arc restraint. One official
 * AP Police mark, a calm wordmark, search, a quiet live indicator and the
 * emergency action. Strong hierarchy, minimal noise, generous whitespace.
 */
export function Header({ onSearch }: { onSearch?: (q: string) => void }) {
  const reduce = useReducedMotion();

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 32 }}
      style={{ boxShadow: "0 4px 18px rgba(8,28,56,0.07)" }}
      className="pointer-events-auto flex w-full items-center gap-2.5 rounded-2xl border border-ink/[0.06] bg-white px-3.5 py-2.5 sm:gap-4 sm:px-5"
    >
      {/* Official identity — single mark + calm wordmark */}
      <div className="flex min-w-0 shrink-0 items-center gap-3">
        <motion.span
          whileHover={reduce ? undefined : { scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          className="inline-flex shrink-0"
        >
          <ApPoliceBadge className="h-9 w-9" />
        </motion.span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[16px] font-bold leading-tight tracking-[-0.01em] text-navy">
            Pushkara Mithra
          </span>
          <span className="truncate text-[11px] font-medium leading-tight text-ink-muted">
            Andhra Pradesh Police
            <span className="hidden lg:inline"> · Godavari Pushkaralu 2027</span>
          </span>
        </div>
      </div>

      <div className="flex-1" />

      {/* Search — clean pill on md+, quiet icon button below */}
      <SearchBar onSearch={onSearch} className="hidden md:flex w-full max-w-[300px] lg:max-w-[340px]" />
      <motion.button
        type="button"
        onClick={() => onSearch?.("")}
        aria-label="Search"
        whileHover={reduce ? undefined : { scale: 1.05 }}
        whileTap={{ scale: 0.93 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted outline-none transition-colors hover:bg-ink/[0.05] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 md:hidden"
      >
        <Search className="h-[15px] w-[15px]" />
      </motion.button>

      {/* Quiet live indicator — no pill, just a calm dot */}
      <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
        <span className="relative flex h-1.5 w-1.5 items-center justify-center">
          {!reduce && (
            <motion.span
              className="absolute inline-flex h-full w-full rounded-full bg-emerald-500/55"
              animate={{ scale: [1, 2.1], opacity: [0.55, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
        <span className="text-[11px] font-semibold tracking-wide text-ink-soft">Live</span>
      </div>

      <EmergencyButton />
    </motion.header>
  );
}
