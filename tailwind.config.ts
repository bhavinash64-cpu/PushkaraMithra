import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0b1726",
          soft: "#33475b",
          muted: "#6b7b8c",
        },
        brand: {
          DEFAULT: "#0a84ff", // apple-blue
          deep: "#0050b4",
          saffron: "#ff8a2b",
          river: "#2aa7e0",
        },
        // warm temple gold — flourishes, emblem, center marker, footer
        gold: {
          DEFAULT: "#c8962c",
          light: "#e3b24a",
          deep: "#9a6f1f",
        },
        // deep police / cosmic navy — header brand + AI button field
        navy: {
          DEFAULT: "#16243f",
          deep: "#0b1430",
          soft: "#27406b",
        },
        // map route accents (Route 1/2/3 pills + lines)
        route: {
          green: "#16a34a",
          purple: "#7c3aed",
          blue: "#2563eb",
        },
        // Command Center (dark GIS ops) palette — Palantir/ArcGIS grade
        cc: {
          void: "#05080f",
          bg: "#070d1a",
          panel: "#0b1424",
          line: "#1b2942",
          cyan: "#22d3ee",
          blue: "#3b82f6",
          amber: "#fbbf24",
          red: "#f0506e",
          green: "#34d399",
          text: "#e8eefc",
          muted: "#8da2c7",
          faint: "#5a6b8c",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        xl: "1.25rem",
        "2xl": "1.75rem",
        "3xl": "2.25rem",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(8, 28, 56, 0.18)",
        "glass-lg": "0 24px 70px rgba(8, 28, 56, 0.28)",
        float: "0 10px 30px rgba(8, 28, 56, 0.15)",
        dock: "0 12px 40px rgba(8, 28, 56, 0.22)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "marquee-x": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.85)", opacity: "0.6" },
          "100%": { transform: "scale(1.8)", opacity: "0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.25", transform: "scale(0.8)" },
          "50%": { opacity: "1", transform: "scale(1)" },
        },
        "gold-pulse": {
          "0%": { transform: "scale(0.7)", opacity: "0.55" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        marquee: "marquee-x 38s linear infinite",
        float: "float 6s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2.8s cubic-bezier(0.4,0,0.2,1) infinite",
        "fade-up": "fade-up 0.26s cubic-bezier(0.22,0.61,0.36,1) both",
        twinkle: "twinkle 3.2s ease-in-out infinite",
        "gold-pulse": "gold-pulse 2.8s cubic-bezier(0.4,0,0.2,1) infinite",
        "spin-slow": "spin-slow 14s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
