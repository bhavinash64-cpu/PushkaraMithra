"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Check, ChevronDown } from "lucide-react";
import { LANGUAGES } from "@/data/languages";
import type { LanguageCode } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
}

/** Compact glass language selector for the header. */
export function LanguageSwitcher({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const current = LANGUAGES.find((l) => l.code === value) ?? LANGUAGES[0];

  return (
    <div className="relative">
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.96 }}
        className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink-soft outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Change language"
      >
        <Globe className="h-4 w-4" strokeWidth={2.2} />
        <span className="min-w-[2.5rem] text-left">{current.native}</span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.ul
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="glass-strong absolute right-0 z-20 mt-2 w-40 overflow-hidden rounded-2xl p-1.5"
              role="listbox"
            >
              {LANGUAGES.map((lang) => (
                <li key={lang.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={lang.code === value}
                    onClick={() => {
                      onChange(lang.code);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                      lang.code === value
                        ? "bg-brand/10 font-semibold text-brand-deep"
                        : "text-ink-soft hover:bg-white/70",
                    )}
                  >
                    <span>{lang.native}</span>
                    {lang.code === value && <Check className="h-4 w-4" />}
                  </button>
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
