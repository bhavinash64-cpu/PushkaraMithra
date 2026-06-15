"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { AmbientBackground } from "@/components/layout/AmbientBackground";
import { CommandMap } from "@/components/map/CommandMap";
import { AssistantFab } from "@/components/assistant/AssistantFab";
import type { LanguageCode, MapAssistantCommand } from "@/lib/types";

/**
 * Command shell — Apple-Maps philosophy: the CARTO-Voyager command map is the
 * full-bleed hero, the white header floats quietly on top, and Pushkara Mithra
 * waits in the bottom-right. Content first, interface second. Light, calm.
 */
export function AppShell() {
  const [language] = useState<LanguageCode>("en");
  const [mapCommand, setMapCommand] = useState<MapAssistantCommand | null>(null);

  const handleMapCommand = (command: Omit<MapAssistantCommand, "id">) => {
    setMapCommand({ ...command, id: Date.now() });
  };

  const handleSearch = (query: string) => {
    const q = query.trim();
    if (q) setMapCommand({ id: Date.now(), label: q });
  };

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#e9eff7]">
      <AmbientBackground />

      {/* hero map (full-bleed) */}
      <div className="absolute inset-0 z-0">
        <CommandMap command={mapCommand} />
      </div>

      {/* floating header */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-40 px-3 pt-3 lg:px-4"
        style={{ paddingTop: "max(0.75rem, var(--safe-top))" }}
      >
        <Header onSearch={handleSearch} />
      </div>

      {/* cosmic assistant companion */}
      <AssistantFab language={language} onMapCommand={handleMapCommand} />
    </main>
  );
}
