"use client";

import { useMemo, useRef, useState } from "react";
import { CommandMap, type MapCommand } from "./CommandMap";
import { AlertFeed, FeatureSheet, LayerRail, StatsPanel, TopBar } from "./panels";
import { ALERTS, CAPABILITIES, DISTRICTS, FEATURES, OPS_LAYERS } from "@/data/command";
import type { OpsFeature, OpsLayerKey } from "@/lib/command/types";

/** Omit that distributes over a union (so `at`/`zoom` survive on the point variant). */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * AP Police Command Center — dark GIS operations grid for Godavari Pushkaralu.
 * A separate surface from the light public app: the dark AP map is the canvas,
 * glass panels float command, layers and live intelligence on top.
 */
export function CommandCenter() {
  const [layers, setLayers] = useState<Record<OpsLayerKey, boolean>>(() => {
    const o = {} as Record<OpsLayerKey, boolean>;
    OPS_LAYERS.forEach((l) => { o[l.key] = !!l.on; });
    return o;
  });
  const [command, setCommand] = useState<MapCommand | null>(null);
  const [selected, setSelected] = useState<OpsFeature | null>(null);
  const cmdId = useRef(0);

  const counts = useMemo(() => {
    const c = {} as Record<OpsLayerKey, number>;
    OPS_LAYERS.forEach((l) => { c[l.key] = 0; });
    FEATURES.forEach((f) => { c[f.layer] += 1; });
    return c;
  }, []);

  const fly = (cmd: DistributiveOmit<MapCommand, "id">) => setCommand({ ...cmd, id: ++cmdId.current } as MapCommand);

  const onFocus = (kind: "ap" | "godavari" | "ghats") => {
    if (kind === "ghats") fly({ type: "point", at: [81.786, 16.999], zoom: 14 });
    else fly({ type: kind });
  };

  const onFocusAlert = (a: typeof ALERTS[number]) => {
    const f = a.featureId ? FEATURES.find((x) => x.id === a.featureId) : undefined;
    if (f) {
      setLayers((p) => (p[f.layer] ? p : { ...p, [f.layer]: true }));
      setSelected(f);
      fly({ type: "point", at: f.at, zoom: 14 });
    } else {
      const d = DISTRICTS.find((x) => x.name === a.district);
      if (d) fly({ type: "point", at: d.at, zoom: 12.5 });
    }
  };

  const onFocusDistrict = (id: string) => {
    const d = DISTRICTS.find((x) => x.id === id);
    if (d) fly({ type: "point", at: d.at, zoom: d.focus ? 12 : 10 });
  };

  return (
    <main className="cc-root relative h-[100dvh] w-full overflow-hidden">
      <CommandMap layers={layers} command={command} onSelect={setSelected} />

      <TopBar caps={CAPABILITIES} />
      <LayerRail
        active={layers}
        counts={counts}
        onToggle={(k) => setLayers((p) => ({ ...p, [k]: !p[k] }))}
        onAll={(v) => setLayers(() => { const o = {} as Record<OpsLayerKey, boolean>; OPS_LAYERS.forEach((l) => { o[l.key] = v; }); return o; })}
        onFocus={onFocus}
      />
      <AlertFeed onFocus={onFocusAlert} />
      <StatsPanel onFocusDistrict={onFocusDistrict} />
      <FeatureSheet feature={selected} onClose={() => setSelected(null)} />
    </main>
  );
}
