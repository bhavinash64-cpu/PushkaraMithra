/**
 * Flat base fill behind the full-bleed map — only visible for a beat before
 * tiles load. Decorative blur orbs were removed (the map occludes them).
 */
export function AmbientBackground() {
  return <div className="absolute inset-0 -z-10 bg-[#eaf2fb]" />;
}
