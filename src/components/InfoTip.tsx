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
      ? "text-[#FAF8F4]/70 hover:text-[#FAF8F4] border-[#FAF8F4]/30"
      : "text-[#55626E] hover:text-[#1B2A36] border-[#1B2A36]/25";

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
        className={`inline-flex h-4 w-4 items-center justify-center rounded-full border transition-colors ${iconClass}`}
      >
        <Info className="h-2.5 w-2.5" strokeWidth={2.2} />
      </button>
      {open && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute bottom-full z-50 mb-2 w-64 rounded-sm border border-[#FAF8F4]/15 bg-[#14202A] px-3 py-2 text-left font-sans text-xs font-normal leading-relaxed text-[#FAF8F4] shadow-lg ${alignClass}`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
