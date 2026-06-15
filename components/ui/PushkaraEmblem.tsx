import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  /** primary (lighter) gold */
  gold?: string;
  /** deeper gold for shading / base */
  goldDeep?: string;
  /** river wave colour */
  wave?: string;
}

/**
 * Pushkara Mithra identity mark — a Godavari temple gopuram rising over the
 * sacred river, with festival sparkles. Pure SVG, no gradient ids (safe to
 * render many times), tones driven by props so it sits on white (header) or
 * on the cosmic navy field (AI button).
 */
export function PushkaraEmblem({
  className,
  gold = "#e7be57",
  goldDeep = "#c8962c",
  wave = "#ffffff",
}: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Pushkara Mithra"
      className={cn("block", className)}
    >
      {/* festival sparkles */}
      <path d="M14 13 l1.3 3.1 3.1 1.3 -3.1 1.3 -1.3 3.1 -1.3 -3.1 -3.1 -1.3 3.1 -1.3z" fill={gold} opacity="0.9" />
      <path d="M50 17 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z" fill={gold} opacity="0.75" />

      {/* kalasam finial */}
      <path d="M32 5 l1.7 4 -3.4 0z" fill={gold} />
      <circle cx="32" cy="11.4" r="2.1" fill={gold} />

      {/* gopuram tower body (stepped trapezoid) */}
      <path
        d="M23 41 L27.2 15.5 Q32 12.6 36.8 15.5 L41 41 Z"
        fill={goldDeep}
      />
      <path
        d="M24.4 39.6 L28 16.4 Q32 14 36 16.4 L39.6 39.6 Z"
        fill={gold}
      />
      {/* tier hairlines */}
      <path d="M26.6 24 H37.4 M25.6 30.5 H38.4 M24.8 36 H39.2" stroke={goldDeep} strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />
      {/* sanctum arch (doorway) */}
      <path d="M29.4 41 V31.5 Q32 28.2 34.6 31.5 V41 Z" fill={goldDeep} />
      <path d="M30.8 41 V32.6 Q32 30.6 33.2 32.6 V41 Z" fill={wave} opacity="0.92" />

      {/* Godavari — two flowing waves at the base */}
      <path d="M13 47 Q19 43.5 25 47 T37 47 T49 47" stroke={wave} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M15 53 Q21 49.5 27 53 T39 53 T51 53" stroke={wave} strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7" />
    </svg>
  );
}
