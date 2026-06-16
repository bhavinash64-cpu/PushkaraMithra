"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { ChatPanel } from "./ChatPanel";
import { PushkaraEmblem } from "@/components/ui/PushkaraEmblem";
import type { LanguageCode, MapAssistantCommand } from "@/lib/types";

interface Props {
  language: LanguageCode;
  onMapCommand?: (command: Omit<MapAssistantCommand, "id">) => void;
}

/** Tiny twinkling stars scattered inside the cosmic field. */
const STARS: { top: string; left: string; size: number; color: string; delay: string }[] = [
  { top: "18%", left: "26%", size: 1.5, color: "#ffffff", delay: "0s" },
  { top: "30%", left: "68%", size: 1, color: "#e3b24a", delay: "0.6s" },
  { top: "52%", left: "20%", size: 1, color: "#ffffff", delay: "1.2s" },
  { top: "62%", left: "74%", size: 1.5, color: "#e3b24a", delay: "0.3s" },
  { top: "74%", left: "44%", size: 1, color: "#ffffff", delay: "1.8s" },
  { top: "40%", left: "50%", size: 1, color: "#ffffff", delay: "2.4s" },
  { top: "22%", left: "54%", size: 1, color: "#e3b24a", delay: "1.5s" },
];

/**
 * Floating Pushkara Mithra companion — a quiet cosmic navy starfield orb
 * anchored bottom-right, ringed by a slowly spinning gold→cyan halo and
 * crowned with the gold temple emblem. Tapping springs open the chat panel.
 * It is an emblem, not a character — a calm button only.
 */
export function AssistantFab({ language, onMapCommand }: Props) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  return (
    <>
      {/* ── chat panel (opens from the avatar) ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
            style={{ transformOrigin: "bottom right" }}
            className="pointer-events-auto fixed z-[72] flex flex-col inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] top-[calc(env(safe-area-inset-top)+4.6rem)] lg:inset-x-auto lg:top-auto lg:bottom-28 lg:right-6 lg:h-[min(640px,78dvh)] lg:w-[420px]"
          >
            <motion.button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.9 }}
              className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/85 text-ink-muted shadow-float outline-none backdrop-blur transition-colors hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <X className="h-4 w-4" />
            </motion.button>
            <ChatPanel language={language} onMapCommand={onMapCommand} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── cosmic AI orb ── */}
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.93 }}
        transition={{ type: "spring", stiffness: 440, damping: 30 }}
        aria-label="Open Pushkara Mithra assistant"
        className={`pointer-events-auto fixed bottom-5 right-3 z-[70] grid h-11 w-11 place-items-center rounded-full outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 lg:bottom-6 lg:right-6 lg:h-12 lg:w-12 ${open ? "max-lg:pointer-events-none max-lg:opacity-0" : ""}`}
      >
        {/* spinning gold→cyan halo, sitting behind the field */}
        <span
          aria-hidden
          className={`${reduce ? "" : "animate-spin-slow"} absolute -inset-[2px] rounded-full p-[1.5px]`}
          style={{
            background: "conic-gradient(from 0deg, #e3b24a, #6ad0ff, #e3b24a)",
            boxShadow:
              "0 5px 18px rgba(20,40,90,0.32), 0 0 12px rgba(227,178,74,0.28)",
          }}
        >
          <span className="block h-full w-full rounded-full bg-[#0b1430]" />
        </span>

        {/* cosmic navy starfield field */}
        <span
          className="relative grid h-full w-full place-items-center overflow-hidden rounded-full ring-1 ring-inset ring-white/[0.12]"
          style={{
            background:
              "radial-gradient(120% 120% at 30% 25%, #2a4a86 0%, #16244a 45%, #0b1430 100%)",
          }}
        >
          {/* twinkling stars (CSS-gated for reduced motion) */}
          {STARS.map((s, i) => (
            <span
              key={i}
              aria-hidden
              className="cmd-twinkle absolute rounded-full"
              style={{
                top: s.top,
                left: s.left,
                height: s.size,
                width: s.size,
                backgroundColor: s.color,
                animationDelay: s.delay,
              }}
            />
          ))}

          {/* gold temple emblem, reads gold-on-navy */}
          <PushkaraEmblem
            className="relative h-6 w-6 lg:h-[26px] lg:w-[26px]"
            wave="#ffffff"
          />
        </span>

        {/* green online dot */}
        <span className="absolute right-0 top-0 z-10 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
      </motion.button>
    </>
  );
}
