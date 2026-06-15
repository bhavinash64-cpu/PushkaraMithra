"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Mic } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  listening: boolean;
  onClick: () => void;
}

/** Circular voice-input button with an animated listening ring and waveform. */
export function VoiceButton({ listening, onClick }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -1, scale: 1.03 }}
      whileTap={{ scale: 0.9 }}
      aria-label={listening ? "Stop listening" : "Speak to Pushkara Mithra"}
      aria-pressed={listening}
      className={cn(
        "relative grid h-11 w-11 shrink-0 place-items-center overflow-visible rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
        listening
          ? "bg-gradient-to-br from-[#ff5a4d] to-[#e6342a] text-white shadow-[0_12px_28px_rgba(230,52,42,0.35)]"
          : "bg-white/70 text-ink-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] hover:bg-white/90",
      )}
    >
      {listening && (
        <>
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-[#e6342a]/40" />
          <span className="absolute -right-8 top-1/2 flex -translate-y-1/2 items-center gap-0.5 rounded-full bg-white/75 px-1.5 py-1 shadow-float backdrop-blur-xl">
            {[0, 1, 2, 3].map((bar) => (
              <motion.span
                key={bar}
                animate={reduce ? { height: 11 } : { height: [5, 15, 8, 18, 5] }}
                transition={{
                  duration: 0.9,
                  repeat: reduce ? 0 : Infinity,
                  delay: bar * 0.09,
                  ease: "easeInOut",
                }}
                className="w-1 rounded-full bg-[#e6342a]"
              />
            ))}
          </span>
        </>
      )}
      <Mic className="h-5 w-5" strokeWidth={2.2} />
    </motion.button>
  );
}
