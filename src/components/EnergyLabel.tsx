import React from "react";
import { EnergyClass } from "@/types/property";

const CLASSES: EnergyClass[] = ["A", "B", "C", "D", "E", "F", "G"];

const DPE_SCALE: Record<
  EnergyClass,
  { color: string; width: string; range: string }
> = {
  A: { color: "#1f8a5b", width: "34%", range: "< 70" },
  B: { color: "#43a352", width: "44%", range: "70 - 110" },
  C: { color: "#8ab83e", width: "54%", range: "111 - 180" },
  D: { color: "#e7c63a", width: "64%", range: "181 - 250" },
  E: { color: "#e58d2e", width: "74%", range: "251 - 330" },
  F: { color: "#d9532f", width: "84%", range: "331 - 420" },
  G: { color: "#b82828", width: "94%", range: "> 420" },
};

const GES_SCALE: Record<
  EnergyClass,
  { color: string; width: string; range: string }
> = {
  A: { color: "#c9e2f8", width: "34%", range: "< 6" },
  B: { color: "#a4cbe8", width: "44%", range: "6 - 11" },
  C: { color: "#80b1d7", width: "54%", range: "12 - 30" },
  D: { color: "#5f93bd", width: "64%", range: "31 - 50" },
  E: { color: "#477399", width: "74%", range: "51 - 70" },
  F: { color: "#325372", width: "84%", range: "71 - 100" },
  G: { color: "#1f354b", width: "94%", range: "> 100" },
};

interface EnergyLabelProps {
  dpe: EnergyClass;
  dpeValue: number;
  ges: EnergyClass;
  gesValue: number;
}

export function EnergyLabel({
  dpe,
  dpeValue,
  ges,
  gesValue,
}: EnergyLabelProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {/* DPE */}
      <div className="border border-[#1B2A36]/13 bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#1B2A36]">
            DPE - Énergie
          </span>
          <span className="font-mono text-xs text-[#55626E]">
            {dpeValue} kWh/m²/an
          </span>
        </div>
        <div className="space-y-1.5">
          {CLASSES.map((letter) => {
            const active = letter === dpe;
            const cfg = DPE_SCALE[letter];
            return (
              <div key={letter} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <div
                    style={{ width: cfg.width, backgroundColor: cfg.color }}
                    className={`flex h-6 items-center justify-between px-2.5 font-mono text-xs font-semibold ${
                      letter === "C" || letter === "D"
                        ? "text-[#16212B]"
                        : "text-white"
                    } ${active ? "ring-2 ring-[#1B2A36] ring-offset-1" : "opacity-80"}`}
                  >
                    <span>{letter}</span>
                    <span className="text-[10px] font-normal opacity-90">
                      {cfg.range}
                    </span>
                  </div>
                </div>
                {active && (
                  <span className="bg-[#1B2A36] px-2 py-0.5 font-mono text-xs font-semibold text-[#FAF8F4]">
                    {dpe}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* GES */}
      <div className="border border-[#1B2A36]/13 bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#1B2A36]">
            GES - Climat
          </span>
          <span className="font-mono text-xs text-[#55626E]">
            {gesValue} kg CO2/m²/an
          </span>
        </div>
        <div className="space-y-1.5">
          {CLASSES.map((letter) => {
            const active = letter === ges;
            const cfg = GES_SCALE[letter];
            return (
              <div key={letter} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <div
                    style={{ width: cfg.width, backgroundColor: cfg.color }}
                    className={`flex h-6 items-center justify-between px-2.5 font-mono text-xs font-semibold ${
                      letter === "A" || letter === "B"
                        ? "text-[#16212B]"
                        : "text-white"
                    } ${active ? "ring-2 ring-[#1B2A36] ring-offset-1" : "opacity-80"}`}
                  >
                    <span>{letter}</span>
                    <span className="text-[10px] font-normal opacity-90">
                      {cfg.range}
                    </span>
                  </div>
                </div>
                {active && (
                  <span className="bg-[#1B2A36] px-2 py-0.5 font-mono text-xs font-semibold text-[#FAF8F4]">
                    {ges}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
