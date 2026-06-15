"use client";

/**
 * Cinematic, illustrated Godavari basemap used when no Mapbox token is set.
 * Pure SVG + gradients so it always renders crisp and premium — soft depth,
 * a flowing river, bridges and a subtle shimmer. No external tiles.
 */
export function IllustratedMap() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 1000 1400"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#dfeccf" />
            <stop offset="0.5" stopColor="#cfe6c4" />
            <stop offset="1" stopColor="#bcd9b4" />
          </linearGradient>
          <linearGradient id="river" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#7fd0f0" />
            <stop offset="0.5" stopColor="#3aa9e0" />
            <stop offset="1" stopColor="#1f7fc4" />
          </linearGradient>
          <radialGradient id="vignette" cx="0.5" cy="0.42" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#0b2540" stopOpacity="0.22" />
          </radialGradient>
          <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="riverShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow
              dx="0"
              dy="10"
              stdDeviation="18"
              floodColor="#0a3a5e"
              floodOpacity="0.28"
            />
          </filter>
        </defs>

        {/* Land base */}
        <rect width="1000" height="1400" fill="url(#land)" />

        {/* Soft tree/greenery clusters for depth */}
        <g opacity="0.5" filter="url(#soft)" fill="#a7cf9e">
          {TREES.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
        </g>

        {/* The Godavari — a broad, sweeping river */}
        <path
          d="M -40 250
             C 250 320, 380 180, 560 300
             C 760 430, 720 700, 560 820
             C 420 925, 300 1020, 360 1200
             C 400 1320, 560 1360, 720 1440
             L 1100 1440 L 1100 -40 L 200 -40
             C 60 60, -20 150, -40 250 Z"
          fill="url(#river)"
          filter="url(#riverShadow)"
        />

        {/* River shimmer lines */}
        <g
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        >
          <path d="M 80 300 C 320 360, 440 240, 600 360" />
          <path d="M 640 520 C 700 640, 640 760, 520 840" className="opacity-70" />
          <path d="M 420 1080 C 440 1180, 560 1240, 700 1320" />
        </g>

        {/* Bridges crossing the river */}
        <g stroke="#9aa6ad" strokeWidth="9" strokeLinecap="round" opacity="0.85">
          <line x1="320" y1="360" x2="640" y2="300" />
          <line x1="430" y1="900" x2="700" y2="760" />
          <line x1="360" y1="1160" x2="700" y2="1300" />
        </g>
        <g stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6">
          <line x1="320" y1="360" x2="640" y2="300" />
          <line x1="430" y1="900" x2="700" y2="760" />
          <line x1="360" y1="1160" x2="700" y2="1300" />
        </g>

        {/* Cinematic vignette */}
        <rect width="1000" height="1400" fill="url(#vignette)" />
      </svg>

      {/* River label */}
      <span className="pointer-events-none absolute left-[26%] top-[16%] -rotate-[16deg] text-lg font-semibold italic tracking-wide text-white/85 drop-shadow-[0_2px_6px_rgba(10,58,94,0.6)]">
        Godavari River
      </span>
    </div>
  );
}

// [cx, cy, r] greenery clusters
const TREES: [number, number, number][] = [
  [120, 600, 60],
  [220, 760, 48],
  [90, 950, 70],
  [300, 1100, 52],
  [180, 1280, 58],
  [840, 220, 64],
  [900, 420, 50],
  [820, 640, 58],
  [910, 880, 66],
  [840, 1120, 54],
  [760, 1000, 44],
  [60, 460, 46],
];
