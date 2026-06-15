import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Pushkara Mithra · Godavari Pushkaralu",
  description:
    "Premium interactive Godavari Pushkaralu navigation by Andhra Pradesh Police. Find ghats, parking, medical, police help and more — guided by Pushkara Mithra.",
  applicationName: "Pushkara Mithra",
  authors: [{ name: "Andhra Pradesh Police" }],
  keywords: ["Godavari", "Pushkaralu", "Rajahmundry", "Andhra Pradesh Police"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0a2347",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // suppressHydrationWarning: browser extensions (Bitdefender etc.) inject
  // attributes like `bis_register` / `__processed_*` onto <html>/<body> before
  // React hydrates, which would otherwise throw a hydration-mismatch overlay.
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
