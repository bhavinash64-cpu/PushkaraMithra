import type { Metadata } from "next";
import { CommandCenter } from "@/components/command/CommandCenter";

export const metadata: Metadata = {
  title: "AP Police Command Center · Godavari Pushkaralu 2027",
  description: "State-level police operations grid for the Godavari Pushkaralu — Andhra Pradesh Police.",
};

/** Dark GIS command-center surface (separate from the light public map at /). */
export default function CommandPage() {
  return <CommandCenter />;
}
