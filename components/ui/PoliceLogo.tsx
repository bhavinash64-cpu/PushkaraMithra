import Image from "next/image";
import { cn } from "@/lib/utils";

/** Compact Pushkara Mithra identity mark for the command header. */
export function PoliceLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.04]",
        className,
      )}
      aria-hidden
    >
      <Image
        src="/pushkara-mithra-logo.png"
        alt=""
        fill
        sizes="44px"
        priority
        className="object-contain"
      />
    </span>
  );
}
