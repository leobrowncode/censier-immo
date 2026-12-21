"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";

interface InfoTipProps {
  text: string;
  tone?: "dark" | "light";
  align?: "left" | "center" | "right";
}

export function InfoTip({
  text,
  tone = "dark",
  align = "center",
}: InfoTipProps) {
  const [open, setOpen] = useState(false);

  const iconClass =
    tone === "light"
      ? "bg-white/10 text-craie/70 hover:bg-white/20 hover:text-craie"
      : "bg-ardoise/6 text-muted hover:bg-ardoise/12 hover:text-ink";

  const alignClass =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <span
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        aria-label={text}
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full transition-colors ${iconClass}`}
      >
        <Info className="h-3 w-3" strokeWidth={2} />
      </button>
      {open && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute bottom-full z-50 mb-2.5 w-64 animate-fade-up rounded-2xl bg-night px-4 py-3 text-left font-sans text-[13px] font-normal leading-relaxed tracking-normal text-craie/90 shadow-float [animation-duration:0.35s] ${alignClass}`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
