"use client";

import { motion } from "framer-motion";
import { Phone } from "lucide-react";

/** Outlined emergency action in the header — white bg, red border, dials 112. */
export function EmergencyButton() {
  return (
    <motion.a
      href="tel:112"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: "spring", stiffness: 440, damping: 30 }}
      className="inline-flex shrink-0 items-center gap-2 rounded-full border-[1.5px] border-[#e23b2e] bg-white px-4 py-2 text-[13px] font-bold uppercase tracking-wide text-[#e23b2e] outline-none transition-colors hover:bg-[#e23b2e]/8 focus-visible:ring-2 focus-visible:ring-[#e23b2e]/40"
      aria-label="Emergency — call 112"
    >
      <Phone className="h-4 w-4" strokeWidth={2.4} />
      <span className="hidden sm:inline">EMERGENCY</span>
      <span className="sm:hidden">112</span>
    </motion.a>
  );
}
