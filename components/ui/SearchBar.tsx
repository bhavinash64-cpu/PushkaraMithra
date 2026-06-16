"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onSearch?: (q: string) => void;
  className?: string;
}

const pillSpring = { type: "spring", stiffness: 420, damping: 30 } as const;
const chipSpring = { type: "spring", stiffness: 520, damping: 32 } as const;

/**
 * Premium header search pill. Calm focus choreography — the pill subtly expands
 * with a brand ring + soft brand glow, the icon shifts to brand, and a ⌘K
 * keyboard hint quietly retreats. Ctrl/Cmd+K focuses from anywhere.
 */
export function SearchBar({ onSearch, className }: Props) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  // Global ⌘K / Ctrl+K → focus the search input.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showHint = !focused && value.length === 0;

  return (
    <motion.form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch?.(value);
      }}
      animate={{
        scale: reduce ? 1 : focused ? 1.02 : 1,
        boxShadow: focused
          ? "0 8px 22px rgba(10,132,255,0.18), inset 0 1px 0 rgba(255,255,255,0.9)"
          : "0 1px 2px rgba(8,28,56,0.04), inset 0 1px 0 rgba(255,255,255,0.9)",
      }}
      transition={pillSpring}
      className={cn(
        "group relative flex h-10 items-center gap-2 rounded-full bg-white px-4 transition-colors",
        focused ? "ring-2 ring-brand/45" : "ring-1 ring-ink/10",
        className,
      )}
    >
      <Search
        aria-hidden
        className={cn(
          "h-[14px] w-[14px] shrink-0 transition-colors duration-200",
          focused ? "text-brand" : "text-ink-muted group-hover:text-ink-soft",
        )}
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search location, route, ghat…"
        aria-label="Search location, route, ghat"
        className="flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:appearance-none"
      />

      {/* ⌘K keyboard hint — quietly retreats once you engage */}
      <AnimatePresence initial={false}>
        {showHint && (
          <motion.kbd
            aria-hidden
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={chipSpring}
            className="pointer-events-none hidden shrink-0 select-none items-center gap-0.5 rounded-md border border-ink/[0.08] bg-ink/[0.03] px-1.5 py-0.5 text-[10px] font-semibold leading-none tracking-wide text-ink-muted lg:flex"
          >
            <span className="text-[11px]">⌘</span>K
          </motion.kbd>
        )}
      </AnimatePresence>
    </motion.form>
  );
}
