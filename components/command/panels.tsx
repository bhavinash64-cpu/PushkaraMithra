"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, BrainCircuit, Box, Cctv, ChevronRight, Cross, Crosshair, Flame, Layers,
  Locate, MapPin, Navigation, Octagon, Power, Radar, RadioTower, ShieldCheck, Signpost,
  Siren, Timer, TrendingUp, TriangleAlert, UserSearch, Users, X, Zap,
  type LucideIcon,
} from "lucide-react";
import { ApPoliceBadge } from "@/components/ui/ApPoliceBadge";
import { ALERTS, DISTRICTS, OPS_LAYERS, STATUS_CARDS } from "@/data/command";
import type { CommandCapabilities, OpsFeature, OpsLayerKey, Severity } from "@/lib/command/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  ShieldCheck, Octagon, RadioTower, Siren, TriangleAlert, UserSearch, Cross, Signpost,
  Cctv, Radar, Users, Timer, Activity, MapPin, Locate, Box, BrainCircuit, Flame, Navigation, TrendingUp, Zap,
};
const Ic = (name: string) => ICONS[name] ?? Activity;

const SEV_COLOR: Record<Severity, string> = {
  info: "#5a83c0", low: "#34d399", moderate: "#fbbf24", high: "#fb923c", critical: "#f0506e",
};
const TONE: Record<string, string> = { cyan: "#22d3ee", blue: "#3b82f6", amber: "#fbbf24", red: "#f0506e", green: "#34d399" };

const Header = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-cc-faint">{children}</div>
);

/* ───────────────────────── Top command bar ───────────────────────── */
export function TopBar({ caps }: { caps: CommandCapabilities }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const t = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
    t(); const id = setInterval(t, 1000); return () => clearInterval(id);
  }, []);

  const CAPS: { key: keyof CommandCapabilities; label: string; icon: string }[] = [
    { key: "map3D", label: "3D", icon: "Box" }, { key: "droneFeeds", label: "DRONE FEED", icon: "Radar" },
    { key: "aiAnalytics", label: "AI", icon: "BrainCircuit" }, { key: "crowdHeatmap", label: "HEATMAP", icon: "Flame" },
    { key: "liveGps", label: "GPS", icon: "Navigation" }, { key: "predictive", label: "PREDICTIVE", icon: "TrendingUp" },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 340, damping: 30 }}
      className="cc-glass pointer-events-auto absolute inset-x-3 top-3 z-40 flex items-center gap-4 rounded-2xl px-4 py-2.5 lg:inset-x-4"
    >
      <ApPoliceBadge className="h-9 w-9 shrink-0" />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate text-[15px] font-extrabold tracking-tight text-cc-text">AP POLICE <span className="text-cc-cyan">COMMAND CENTER</span></span>
          <span className="hidden rounded-md border border-cc-cyan/30 bg-cc-cyan/10 px-1.5 py-0.5 text-[8.5px] font-bold tracking-[0.16em] text-cc-cyan sm:inline">2027</span>
        </div>
        <div className="truncate text-[10.5px] font-medium tracking-wide text-cc-muted">Godavari Pushkaralu · State Operations Grid</div>
      </div>

      <div className="flex-1" />

      {/* future-capability chips (architecture-ready, dim until enabled) */}
      <div className="hidden items-center gap-1.5 xl:flex">
        {CAPS.map((c) => {
          const Icon = Ic(c.icon); const on = caps[c.key];
          return (
            <span key={c.key} className={cn("flex items-center gap-1 rounded-md border px-1.5 py-1 text-[8.5px] font-bold tracking-[0.12em]",
              on ? "border-cc-cyan/40 bg-cc-cyan/10 text-cc-cyan" : "border-white/[0.06] bg-white/[0.02] text-cc-faint")}>
              <Icon className="h-3 w-3" /> {c.label}{!on && <span className="ml-0.5 opacity-60">soon</span>}
            </span>
          );
        })}
      </div>

      <span className="hidden h-8 w-px bg-white/10 lg:block" />
      <div className="hidden flex-col items-end lg:flex">
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-cc-green">
          <span className="relative flex h-2 w-2"><span className="cc-pulse absolute inset-0 rounded-full bg-cc-green" /><span className="relative h-2 w-2 rounded-full bg-cc-green" /></span>
          ALL SYSTEMS OPERATIONAL
        </span>
        <span className="font-mono text-[12px] font-semibold tabular-nums text-cc-text/90">{time || "--:--:--"} IST</span>
      </div>
    </motion.header>
  );
}

/* ───────────────────────── Left: layers + quick actions ───────────────────────── */
export function LayerRail({
  active, counts, onToggle, onAll, onFocus,
}: {
  active: Record<OpsLayerKey, boolean>;
  counts: Record<OpsLayerKey, number>;
  onToggle: (k: OpsLayerKey) => void;
  onAll: (v: boolean) => void;
  onFocus: (kind: "ap" | "godavari" | "ghats") => void;
}) {
  const QUICK = [
    { id: "ap", label: "Andhra Pradesh", icon: MapPin },
    { id: "godavari", label: "Godavari Belt", icon: Crosshair },
    { id: "ghats", label: "Pushkar Ghats", icon: Locate },
  ] as const;

  return (
    <motion.aside
      initial={{ opacity: 0, x: -22 }} animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 32, delay: 0.05 }}
      className="cc-glass cc-scroll pointer-events-auto absolute bottom-3 left-3 top-[4.7rem] z-30 hidden w-[19rem] flex-col overflow-y-auto rounded-2xl p-3 lg:flex lg:left-4"
    >
      <div className="mb-2 flex items-center justify-between">
        <Header>Operational Layers</Header>
        <div className="flex gap-1">
          <button onClick={() => onAll(true)} className="rounded-md border border-cc-cyan/25 bg-cc-cyan/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-cc-cyan transition hover:bg-cc-cyan/20">ALL</button>
          <button onClick={() => onAll(false)} className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-cc-muted transition hover:bg-white/[0.06]">NONE</button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        {OPS_LAYERS.map((l, i) => {
          const Icon = Ic(l.icon); const on = active[l.key];
          return (
            <motion.button
              key={l.key} onClick={() => onToggle(l.key)}
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.03, type: "spring", stiffness: 420, damping: 30 }}
              whileHover={{ x: 2 }} whileTap={{ scale: 0.99 }}
              role="switch" aria-checked={on} aria-label={`${l.label} layer`}
              className={cn("group flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors",
                on ? "border-white/[0.08] bg-white/[0.05]" : "border-transparent bg-transparent hover:bg-white/[0.03]")}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ background: on ? `${l.color}1f` : "rgba(255,255,255,.04)", color: on ? l.color : "#5a6b8c", boxShadow: on ? `inset 0 0 0 1px ${l.color}3a` : "none" }}>
                <Icon className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-semibold" style={{ color: on ? "#e8eefc" : "#8da2c7" }}>{l.label}</span>
                <span className="text-[9.5px] font-medium tabular-nums text-cc-faint">{counts[l.key] ?? 0} points</span>
              </span>
              <span className={cn("relative h-[18px] w-[32px] shrink-0 rounded-full transition-colors")} style={{ background: on ? l.color : "rgba(255,255,255,.12)" }}>
                <motion.span layout transition={{ type: "spring", stiffness: 480, damping: 34 }} className="absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow" style={{ left: on ? 16 : 2 }} />
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="mb-2 mt-4"><Header>Quick Navigation</Header></div>
      <div className="grid grid-cols-1 gap-1.5">
        {QUICK.map((q) => (
          <motion.button key={q.id} onClick={() => onFocus(q.id)} whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-2.5 py-2 text-left transition hover:border-cc-cyan/30 hover:bg-cc-cyan/[0.06]">
            <q.icon className="h-4 w-4 text-cc-cyan" strokeWidth={2.2} />
            <span className="flex-1 text-[12px] font-semibold text-cc-text">{q.label}</span>
            <ChevronRight className="h-3.5 w-3.5 text-cc-faint" />
          </motion.button>
        ))}
      </div>
    </motion.aside>
  );
}

/* ───────────────────────── Right top: live alerts ───────────────────────── */
export function AlertFeed({ onFocus }: { onFocus: (a: typeof ALERTS[number]) => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 32, delay: 0.05 }}
      className="cc-glass pointer-events-auto absolute right-3 top-[4.7rem] z-30 hidden w-[20rem] flex-col overflow-hidden rounded-2xl lg:flex lg:right-4"
    >
      <div className="relative flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cc-text">
          <span className="relative flex h-2 w-2"><span className="cc-pulse absolute inset-0 rounded-full bg-cc-red" /><span className="relative h-2 w-2 rounded-full bg-cc-red" /></span>
          Live Alerts
        </span>
        <span className="rounded-full border border-cc-red/30 bg-cc-red/10 px-2 py-0.5 text-[9px] font-bold text-cc-red">{ALERTS.length} ACTIVE</span>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden"><span className="cc-sweep block h-full w-1/3 bg-gradient-to-r from-transparent via-cc-cyan to-transparent" /></span>
      </div>
      <div className="cc-scroll max-h-[34vh] overflow-y-auto p-2">
        {ALERTS.map((a, i) => {
          const Icon = Ic(OPS_LAYERS.find((l) => l.key === a.layer)?.icon ?? "Activity");
          const c = SEV_COLOR[a.severity];
          return (
            <motion.button key={a.id} onClick={() => onFocus(a)}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}
              whileHover={{ x: 2 }}
              className="mb-1 flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.04]">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ background: `${c}1f`, color: c, boxShadow: `inset 0 0 0 1px ${c}33` }}>
                <Icon className="h-[14px] w-[14px]" strokeWidth={2.3} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold leading-snug text-cc-text">{a.title}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium text-cc-faint">
                  <span className="rounded px-1 py-0.5 text-[8.5px] font-bold uppercase tracking-wide" style={{ background: `${c}1a`, color: c }}>{a.severity}</span>
                  {a.district} · {a.ago} ago
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
}

/* ───────────────────────── Right bottom: KPIs + districts ───────────────────────── */
export function StatsPanel({ onFocusDistrict }: { onFocusDistrict: (id: string) => void }) {
  const focus = DISTRICTS.filter((d) => d.focus);
  const crowdColor = { normal: "#34d399", moderate: "#fbbf24", high: "#f0506e" };
  return (
    <motion.section
      initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 32, delay: 0.12 }}
      className="cc-glass cc-scroll pointer-events-auto absolute bottom-3 right-3 z-30 hidden max-h-[44vh] w-[20rem] flex-col overflow-y-auto rounded-2xl p-3 lg:flex lg:right-4"
    >
      <div className="mb-2"><Header>State Overview</Header></div>
      <div className="grid grid-cols-2 gap-1.5">
        {STATUS_CARDS.map((s, i) => {
          const Icon = Ic(s.icon); const c = TONE[s.tone];
          return (
            <motion.div key={s.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.14 + i * 0.04, type: "spring", stiffness: 380, damping: 28 }}
              whileHover={{ y: -2 }}
              className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5">
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4" style={{ color: c }} strokeWidth={2.2} />
                {s.delta && <span className="text-[9px] font-bold" style={{ color: c }}>{s.delta}</span>}
              </div>
              <div className="mt-1.5 text-[19px] font-extrabold leading-none tracking-tight text-cc-text">{s.value}</div>
              <div className="mt-1 text-[9.5px] font-medium uppercase tracking-wide text-cc-faint">{s.label}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="mb-2 mt-4"><Header>District Status · Pushkar Belt</Header></div>
      <div className="flex flex-col gap-1">
        {focus.map((d) => (
          <motion.button key={d.id} onClick={() => onFocusDistrict(d.id)} whileHover={{ x: 2 }}
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.04]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: crowdColor[d.crowd], boxShadow: `0 0 8px ${crowdColor[d.crowd]}` }} />
            <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-cc-text">{d.name}</span>
            <span className="text-[10px] font-semibold tabular-nums text-cc-muted">{d.units}u</span>
            <span className="w-9 text-right text-[10px] font-semibold tabular-nums text-cc-red">{d.incidents}!</span>
            <span className="rounded px-1.5 py-0.5 text-[8.5px] font-bold uppercase" style={{ background: `${crowdColor[d.crowd]}1a`, color: crowdColor[d.crowd] }}>{d.crowd}</span>
          </motion.button>
        ))}
      </div>
    </motion.section>
  );
}

/* ───────────────────────── Selected feature sheet ───────────────────────── */
export function FeatureSheet({ feature, onClose }: { feature: OpsFeature | null; onClose: () => void }) {
  const def = feature && OPS_LAYERS.find((l) => l.key === feature.layer);
  return (
    <AnimatePresence>
      {feature && def && (
        <motion.div
          key={feature.id}
          initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="cc-glass pointer-events-auto absolute bottom-3 left-1/2 z-40 w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-hidden rounded-2xl"
        >
          <div style={{ height: 3, background: def.color }} />
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${def.color}1f`, color: def.color, boxShadow: `inset 0 0 0 1px ${def.color}3a` }}>
                  {(() => { const Icon = Ic(def.icon); return <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />; })()}
                </span>
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-[0.16em]" style={{ color: def.color }}>{def.label}</div>
                  <div className="text-[15px] font-bold leading-tight text-cc-text">{feature.name}</div>
                </div>
              </div>
              <button onClick={onClose} aria-label="Close" className="grid h-7 w-7 place-items-center rounded-full bg-white/[0.06] text-cc-muted transition hover:bg-white/10 hover:text-cc-text"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
              <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 font-semibold text-cc-muted">{feature.district}</span>
              <span className="rounded-md border px-2 py-1 font-bold uppercase tracking-wide" style={{ borderColor: `${def.color}40`, background: `${def.color}14`, color: def.color }}>{feature.status}</span>
              {feature.severity && <span className="rounded-md border border-cc-red/30 bg-cc-red/10 px-2 py-1 font-bold uppercase tracking-wide text-cc-red">{feature.severity}</span>}
            </div>
            {feature.detail && <p className="mt-2.5 text-[12px] leading-relaxed text-cc-muted">{feature.detail}</p>}
            {feature.meta && (
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {Object.entries(feature.meta).map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
                    <div className="text-[13px] font-bold tabular-nums text-cc-text">{v}</div>
                    <div className="text-[8.5px] font-medium uppercase tracking-wide text-cc-faint">{k}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
