import { cn } from "@/lib/utils";

/**
 * Andhra Pradesh Police identity disc for the header — navy enamel badge with
 * a gold rim, laurel arcs and a central star. Iconic, not the literal state
 * emblem, tuned to sit beside the "ANDHRA PRADESH · POLICE" wordmark.
 */
export function ApPoliceBadge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="Andhra Pradesh Police"
      className={cn("block", className)}
    >
      <circle cx="24" cy="24" r="22.5" fill="#16243f" />
      <circle cx="24" cy="24" r="22.5" stroke="#c8962c" strokeWidth="2.2" />
      <circle cx="24" cy="24" r="18" stroke="#c8962c" strokeWidth="0.9" opacity="0.55" />
      {/* laurel arcs */}
      <path d="M13 30 Q10 24 13 17" stroke="#c8962c" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      <path d="M35 30 Q38 24 35 17" stroke="#c8962c" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      {/* central five-point star */}
      <path
        d="M24 11 l3.1 6.3 6.9 1 -5 4.9 1.2 6.9 -6.2 -3.3 -6.2 3.3 1.2 -6.9 -5 -4.9 6.9 -1z"
        fill="#e7be57"
      />
      {/* baton/banner base */}
      <rect x="17" y="33" width="14" height="3.2" rx="1.6" fill="#c8962c" />
      <text x="24" y="35.9" textAnchor="middle" fontSize="2.4" fontWeight="700" fill="#16243f" fontFamily="var(--font-sans)">POLICE</text>
    </svg>
  );
}
