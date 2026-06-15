"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Pushkara Mithra assistant logo mark. */
export function PushkaraMithra({ size = "md", className }: Props) {
  const dim = size === "sm" ? 54 : size === "lg" ? 112 : 76;

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: dim, height: dim }}
    >
      <div
        className="relative overflow-hidden rounded-[24%] bg-white ring-1 ring-black/[0.05] shadow-float"
        style={{ width: dim, height: dim }}
      >
        <Image
          src="/pushkara-mithra-logo.png"
          alt="Pushkara Mithra - your AI Police Assistant"
          fill
          sizes="112px"
          priority
          className="object-contain"
        />
      </div>
      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
    </div>
  );
}
