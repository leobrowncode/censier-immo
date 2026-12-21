import React from "react";
import { EnergyClass } from "@/types/property";

const CLASSES: EnergyClass[] = ["A", "B", "C", "D", "E", "F", "G"];

type ScaleEntry = { color: string; width: string; range: string; darkText: boolean };

const DPE_SCALE: Record<EnergyClass, ScaleEntry> = {
  A: { color: "#1f8a5b", width: "38%", range: "< 70", darkText: false },
  B: { color: "#43a352", width: "47%", range: "70 - 110", darkText: false },
  C: { color: "#8ab83e", width: "56%", range: "111 - 180", darkText: true },
  D: { color: "#e7c63a", width: "65%", range: "181 - 250", darkText: true },
  E: { color: "#e58d2e", width: "74%", range: "251 - 330", darkText: false },
  F: { color: "#d9532f", width: "83%", range: "331 - 420", darkText: false },
  G: { color: "#b82828", width: "92%", range: "> 420", darkText: false },
};

const GES_SCALE: Record<EnergyClass, ScaleEntry> = {
  A: { color: "#c9e2f8", width: "38%", range: "< 6", darkText: true },
  B: { color: "#a4cbe8", width: "47%", range: "6 - 11", darkText: true },
  C: { color: "#80b1d7", width: "56%", range: "12 - 30", darkText: false },
  D: { color: "#5f93bd", width: "65%", range: "31 - 50", darkText: false },
  E: { color: "#477399", width: "74%", range: "51 - 70", darkText: false },
  F: { color: "#325372", width: "83%", range: "71 - 100", darkText: false },
  G: { color: "#1f354b", width: "92%", range: "> 100", darkText: false },
};

export function EnergyBadge({
  value,
  kind = "dpe",
  className = "",
}: {
  value: EnergyClass;
  kind?: "dpe" | "ges";
  className?: string;
}) {
  const cfg = (kind === "dpe" ? DPE_SCALE : GES_SCALE)[value];
  return (
    <span
      style={{ backgroundColor: cfg.color }}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold ${
        cfg.darkText ? "text-ink" : "text-white"
      } ${className}`}
    >
      {value}
    </span>
  );
}

interface EnergyLabelProps {
  dpe: EnergyClass;
  dpeValue: number;
  ges: EnergyClass;
  gesValue: number;
}

export function EnergyLabel({ dpe, dpeValue, ges, gesValue }: EnergyLabelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <EnergyScale
        title="Consommation énergétique"
        caption="Diagnostic de performance énergétique"
        scale={DPE_SCALE}
        active={dpe}
        value={dpeValue}
        unit="kWh/m²/an"
      />
      <EnergyScale
        title="Émissions de gaz à effet de serre"
        caption="Impact climat"
        scale={GES_SCALE}
        active={ges}
        value={gesValue}
        unit="kg CO₂/m²/an"
      />
    </div>
  );
}

function EnergyScale({
  title,
  caption,
  scale,
  active,
  value,
  unit,
}: {
  title: string;
  caption: string;
  scale: Record<EnergyClass, ScaleEntry>;
  active: EnergyClass;
  value: number;
  unit: string;
}) {
  const current = scale[active];
  return (
    <div className="rounded-4xl bg-white p-6 shadow-soft sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[15px] font-medium text-ink">{title}</p>
          <p className="mt-0.5 text-[13px] text-muted">{caption}</p>
        </div>
        <span
          style={{ backgroundColor: current.color }}
          className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-2xl ${
            current.darkText ? "text-ink" : "text-white"
          }`}
        >
          {active}
        </span>
      </div>

      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="font-display text-4xl font-light tracking-tight tabular-nums">
          {value}
        </span>
        <span className="text-sm text-muted">{unit}</span>
      </p>

      <div className="mt-6 space-y-1.5">
        {CLASSES.map((letter) => {
          const isActive = letter === active;
          const cfg = scale[letter];
          return (
            <div key={letter} className="flex items-center gap-2">
              <div
                style={{ width: cfg.width, backgroundColor: cfg.color }}
                className={`flex min-w-0 items-center justify-between rounded-full px-3 text-xs font-semibold tabular-nums transition-all ${
                  cfg.darkText ? "text-ink" : "text-white"
                } ${
                  isActive
                    ? "h-8 shadow-[0_10px_24px_-12px_rgba(18,28,36,0.55)]"
                    : "h-6 opacity-40"
                }`}
              >
                <span>{letter}</span>
                <span className="text-[10.5px] font-medium opacity-85">{cfg.range}</span>
              </div>
              {isActive && (
                <span className="shrink-0 whitespace-nowrap rounded-full bg-ardoise px-2.5 py-1 text-[11px] font-medium text-craie">
                  Ce bien
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
