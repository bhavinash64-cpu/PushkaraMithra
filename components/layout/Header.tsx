"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Search } from "lucide-react";
import { PushkaraEmblem } from "@/components/ui/PushkaraEmblem";
import { ApPoliceBadge } from "@/components/ui/ApPoliceBadge";
import { SearchBar } from "@/components/ui/SearchBar";
import { EmergencyButton } from "@/components/ui/EmergencyButton";

const markSpring = { type: "spring", stiffness: 420, damping: 22 } as const;

/** Parent orchestrates a calm left→right reveal of every header zone. */
const containerVariants: Variants = {
  hidden: { opacity: 0, y: -16 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 360,
      damping: 32,
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

/** Each zone lifts into place. */
const zoneVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 380, damping: 26 } },
};

/** Vertical gradient hairline with a tiny centered gold dot — separates zones. */
function Divider({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative mx-0.5 h-8 w-px shrink-0 bg-gradient-to-b from-transparent via-ink/15 to-transparent ${className}`}>
      <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/70" />
    </span>
  );
}

/**
 * Government-grade command header — AP Police + Pushkara Mithra brand lockup,
 * live status, search and emergency. A layered solid-white surface with a
 * shimmering gold authority accent, staggered entrance and restrained,
 * authoritative micro-interactions on every mark.
 */
export function Header({ onSearch }: { onSearch?: (q: string) => void }) {
  const reduce = useReducedMotion();

  return (
    <motion.header
      variants={containerVariants}
      initial="hidden"
      animate="show"
      style={{
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.9), 0 6px 22px rgba(8,28,56,0.09)",
      }}
      className="pointer-events-auto relative flex w-full items-center gap-2.5 overflow-hidden rounded-[1.5rem] border border-ink/[0.07] bg-white px-3 py-1.5 sm:px-4"
    >
      {/* Shimmering hair-thin gold authority accent along the base */}
      <span aria-hidden className="pointer-events-none absolute inset-x-5 bottom-0 h-px overflow-hidden opacity-80">
        <motion.span
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(227,178,74,0) 18%, rgba(227,178,74,0.95) 50%, rgba(227,178,74,0) 82%, transparent 100%)",
            backgroundSize: "220% 100%",
          }}
          animate={reduce ? undefined : { backgroundPositionX: ["120%", "-20%"] }}
          transition={reduce ? undefined : { duration: 6.5, repeat: Infinity, ease: "linear" }}
        />
        {/* steady gold base so the rule is always present, not only mid-shimmer */}
        <span className="absolute inset-0 gold-rule opacity-40" />
      </span>

      {/* 1) AP Police badge + wordmark */}
      <motion.div variants={zoneVariants} className="flex shrink-0 items-center gap-2.5">
        <motion.span
          whileHover={reduce ? undefined : { scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          transition={markSpring}
          className="relative inline-flex shrink-0"
        >
          {/* soft gold ring-glow halo behind the badge on hover */}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -inset-1.5 rounded-full bg-gold/25 blur-md"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
          />
          <ApPoliceBadge className="relative h-9 w-9" />
        </motion.span>
        <div className="flex flex-col">
          <span className="hidden text-[9px] font-semibold leading-none tracking-[0.16em] text-ink-muted sm:block">
            ANDHRA PRADESH
          </span>
          <span className="text-[15px] font-extrabold leading-tight tracking-[-0.01em] text-navy">
            POLICE
          </span>
        </div>
      </motion.div>

      {/* divider */}
      <motion.span variants={zoneVariants} className="hidden sm:contents">
        <Divider />
      </motion.span>

      {/* 2) Pushkara Mithra brand block — animated gold underline on hover */}
      <motion.div
        variants={zoneVariants}
        initial="rest"
        whileHover="hover"
        animate="rest"
        className="group hidden cursor-default items-center gap-2 lg:flex"
      >
        <motion.span
          variants={{ rest: { scale: 1, rotate: 0 }, hover: reduce ? {} : { scale: 1.1, rotate: -3 } }}
          transition={markSpring}
          className="relative inline-flex"
        >
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -inset-1.5 rounded-full bg-gold/25 blur-md"
            variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }}
            transition={{ duration: 0.25 }}
          />
          <PushkaraEmblem className="relative h-8 w-8" />
        </motion.span>
        <div className="flex flex-col">
          <span className="relative inline-flex w-fit">
            <span className="text-[16px] font-extrabold leading-none tracking-[-0.01em] text-navy">
              PUSHKARA MITHRA
            </span>
            {/* gold underline draws in left→right on hover */}
            <motion.span
              aria-hidden
              className="gold-rule absolute -bottom-0.5 left-0 h-px w-full origin-left"
              variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
            />
          </span>
          <span className="mt-1 flex items-center gap-1.5">
            <span className="gold-rule h-px w-4" />
            <span className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-gold">
              AI POLICE ASSISTANT
            </span>
            <span className="gold-rule h-px w-4" />
          </span>
        </div>
      </motion.div>

      {/* divider */}
      <motion.span variants={zoneVariants} className="hidden lg:contents">
        <Divider />
      </motion.span>

      {/* 3) Pushkaralu block */}
      <motion.div variants={zoneVariants} className="hidden flex-col items-center text-center xl:flex">
        <span className="flex items-center gap-1.5">
          <span className="text-[10px] text-gold">❖</span>
          <span className="text-[14px] font-extrabold leading-none tracking-[0.01em] text-navy">
            GODAVARI PUSHKARALU 2027
          </span>
          <span className="text-[10px] text-gold">❖</span>
        </span>
        <span className="mt-1 flex items-center gap-1.5">
          <span className="gold-rule h-px w-4" />
          <span className="text-[8px] font-bold uppercase tracking-[0.18em] text-gold">
            SAFE JOURNEY, SPIRITUAL JOURNEY
          </span>
          <span className="gold-rule h-px w-4" />
        </span>
      </motion.div>

      {/* 4) spacer */}
      <div className="flex-1" />

      {/* 5) LIVE status pill */}
      <motion.div
        variants={zoneVariants}
        className="hidden shrink-0 items-center gap-1.5 rounded-full border border-ink/[0.06] bg-ink/[0.02] px-2.5 py-1 lg:flex"
      >
        <span className="relative flex h-2 w-2 items-center justify-center">
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full bg-emerald-500/60"
            animate={reduce ? undefined : { scale: [1, 2.1], opacity: [0.55, 0] }}
            transition={reduce ? undefined : { duration: 2, repeat: Infinity, ease: "easeOut" }}
          />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
        <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-emerald-700">
          LIVE
        </span>
        <span className="hidden text-[9.5px] font-medium tracking-[0.04em] text-ink-muted xl:inline">
          · OPERATIONAL
        </span>
      </motion.div>

      {/* divider before search */}
      <motion.span variants={zoneVariants} className="hidden lg:contents">
        <Divider />
      </motion.span>

      {/* 6) search — pill on md+, premium icon button below */}
      <motion.div variants={zoneVariants} className="contents">
        <SearchBar
          onSearch={onSearch}
          className="hidden md:flex w-full max-w-[260px] lg:max-w-[300px]"
        />
        <motion.button
          type="button"
          onClick={() => onSearch?.("")}
          aria-label="Search"
          whileHover={reduce ? undefined : { scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          transition={markSpring}
          style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 1px 2px rgba(8,28,56,0.06)" }}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-ink/10 outline-none transition-colors hover:ring-brand/40 focus-visible:ring-2 focus-visible:ring-brand/45 md:hidden"
        >
          <Search className="h-4 w-4 text-ink-muted" />
        </motion.button>
      </motion.div>

      {/* 7) emergency — wrapped with an occasional gentle attention pulse-ring */}
      <motion.span variants={zoneVariants} className="relative inline-flex shrink-0">
        {!reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-[#e23b2e]"
            animate={{ scale: [1, 1.32], opacity: [0.5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeOut" }}
          />
        )}
        <EmergencyButton />
      </motion.span>
    </motion.header>
  );
}
