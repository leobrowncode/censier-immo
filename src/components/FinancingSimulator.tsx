"use client";

import React, { useMemo, useState } from "react";
import { calculateMortgage, formatEuros } from "@/lib/finance";
import { InfoTip } from "./InfoTip";

interface FinancingSimulatorProps {
  initialPrice: number;
  allowPriceEdit?: boolean;
  showYield?: boolean;
  tone?: "light" | "dark";
}

const RANGE_CLASS =
  "h-2 w-full cursor-pointer appearance-none rounded-full outline-none " +
  "[&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[5px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-laiton [&::-webkit-slider-thumb]:shadow-[0_4px_14px_-4px_rgba(18,28,36,0.5)] [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110 " +
  "[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[5px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-laiton [&::-moz-range-thumb]:shadow-[0_4px_14px_-4px_rgba(18,28,36,0.5)]";

function formatRate(rate: number) {
  return rate.toFixed(2).replace(".", ",");
}

export function FinancingSimulator({
  initialPrice,
  allowPriceEdit = false,
  showYield = false,
  tone = "light",
}: FinancingSimulatorProps) {
  const [price, setPrice] = useState(initialPrice);
  const [downPercent, setDownPercent] = useState(20);
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(3.4);
  const [expectedRent, setExpectedRent] = useState(
    Math.max(950, Math.round((initialPrice * 0.036) / 12 / 50) * 50)
  );

  const isDark = tone === "dark";

  const sim = useMemo(
    () => calculateMortgage(price, downPercent, years, rate, 7.5),
    [price, downPercent, years, rate]
  );

  const grossYield = useMemo(() => {
    if (!price || !expectedRent) return 0;
    return ((expectedRent * 12) / price) * 100;
  }, [price, expectedRent]);

  const totalCost = sim.downPaymentAmount + sim.loanAmount + sim.totalInterest;
  const segments = [
    { label: "Apport", value: sim.downPaymentAmount, color: "bg-laiton" },
    {
      label: "Capital emprunté",
      value: sim.loanAmount,
      color: isDark ? "bg-craie" : "bg-ardoise",
    },
    {
      label: "Intérêts",
      value: sim.totalInterest,
      color: isDark ? "bg-craie/35" : "bg-ardoise/30",
    },
  ];

  const muted = isDark ? "text-craie/60" : "text-muted";
  const fieldTone = isDark ? "border-white/10 bg-night/50 text-craie" : "";
  const trackColor = isDark ? "rgba(251,249,245,0.14)" : "rgba(27,42,54,0.1)";
  const downFill = ((downPercent - 10) / 50) * 100;

  return (
    <div
      className={`rounded-5xl p-6 sm:p-8 lg:p-10 ${
        isDark ? "bg-ardoise text-craie" : "bg-white text-ink shadow-soft"
      }`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`eyebrow ${isDark ? "text-craie/60" : ""}`}>
              Simulation de financement
            </span>
            <InfoTip
              tone={isDark ? "light" : "dark"}
              text="Estimation indicative hors assurance emprunteur, incluant des frais de notaire dans l'ancien estimés à 7,5 %."
            />
          </div>
          <h3 className="mt-3 font-display text-3xl font-light tracking-tight sm:text-4xl">
            Votre projet, <span className="accent">chiffré</span>.
          </h3>
        </div>
        <span
          className={`inline-flex h-9 items-center rounded-full px-4 text-sm tabular-nums ${
            isDark ? "bg-white/8 text-craie/80" : "bg-pierre text-ink/75"
          }`}
        >
          {years} ans · {formatRate(rate)} %
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-8 lg:col-span-7">
          {allowPriceEdit && (
            <div>
              <label htmlFor="sim-price" className={`field-label ${muted}`}>
                Prix d&apos;acquisition
              </label>
              <div className="relative">
                <input
                  id="sim-price"
                  type="number"
                  min={50000}
                  step={10000}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value) || 0)}
                  className={`field pr-10 tabular-nums ${fieldTone}`}
                />
                <span className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm ${muted}`}>
                  €
                </span>
              </div>
            </div>
          )}

          <div>
            <div className="mb-4 flex items-end justify-between gap-3">
              <label htmlFor="sim-down" className={`text-[13px] font-medium ${muted}`}>
                Apport personnel
              </label>
              <p className="text-right tabular-nums">
                <span className="font-display text-2xl tracking-tight">{downPercent} %</span>
                <span className={`ml-2 text-sm ${muted}`}>
                  {formatEuros(sim.downPaymentAmount)}
                </span>
              </p>
            </div>
            <input
              id="sim-down"
              type="range"
              min={10}
              max={60}
              step={5}
              value={downPercent}
              onChange={(e) => setDownPercent(Number(e.target.value))}
              className={RANGE_CLASS}
              style={{
                background: `linear-gradient(to right, var(--color-laiton) ${downFill}%, ${trackColor} ${downFill}%)`,
              }}
            />
            <div className={`mt-2 flex justify-between text-xs tabular-nums ${muted}`}>
              <span>10 %</span>
              <span>60 %</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <span className={`field-label ${muted}`}>Durée du prêt</span>
              <div
                role="radiogroup"
                aria-label="Durée du prêt"
                className={`grid h-12 grid-cols-3 gap-1 rounded-full p-1 ${
                  isDark ? "bg-night/50" : "bg-pierre"
                }`}
              >
                {[15, 20, 25].map((y) => {
                  const selected = years === y;
                  return (
                    <button
                      key={y}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setYears(y)}
                      className={`rounded-full text-sm tabular-nums transition-all ${
                        selected
                          ? isDark
                            ? "bg-laiton font-medium text-night"
                            : "bg-white font-medium text-ink shadow-soft"
                          : isDark
                            ? "text-craie/65 hover:text-craie"
                            : "text-muted hover:text-ink"
                      }`}
                    >
                      {y} ans
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="sim-rate" className={`field-label ${muted}`}>
                Taux nominal
              </label>
              <div className="relative">
                <input
                  id="sim-rate"
                  type="number"
                  min={1}
                  max={7}
                  step={0.1}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value) || 0)}
                  className={`field pr-10 tabular-nums ${fieldTone}`}
                />
                <span className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm ${muted}`}>
                  %
                </span>
              </div>
            </div>
          </div>

          {showYield && (
            <div>
              <label htmlFor="sim-rent" className={`field-label ${muted}`}>
                Loyer mensuel estimé
              </label>
              <div className="relative">
                <input
                  id="sim-rent"
                  type="number"
                  min={0}
                  step={50}
                  value={expectedRent}
                  onChange={(e) => setExpectedRent(Number(e.target.value) || 0)}
                  className={`field pr-20 tabular-nums ${fieldTone}`}
                />
                <span className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm ${muted}`}>
                  € / mois
                </span>
              </div>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-3">
            <div className={`rounded-3xl px-5 py-4 ${isDark ? "bg-white/6" : "bg-pierre/70"}`}>
              <dt className={`text-xs ${muted}`}>Budget total, frais inclus</dt>
              <dd className="mt-1 font-display text-xl tracking-tight tabular-nums">
                {formatEuros(sim.totalProjectCost)}
              </dd>
            </div>
            <div className={`rounded-3xl px-5 py-4 ${isDark ? "bg-white/6" : "bg-pierre/70"}`}>
              <dt className={`flex items-center gap-1.5 text-xs ${muted}`}>
                Revenus conseillés
                <InfoTip
                  align="right"
                  tone={isDark ? "light" : "dark"}
                  text="Revenus nets mensuels du foyer pour respecter un taux d'endettement de 35 %."
                />
              </dt>
              <dd className="mt-1 font-display text-xl tracking-tight tabular-nums">
                {formatEuros(sim.monthlyPayment / 0.35)}
                <span className={`ml-1 font-sans text-xs ${muted}`}>/ mois</span>
              </dd>
            </div>
          </dl>
        </div>

        <div
          className={`flex flex-col rounded-4xl p-6 sm:p-7 lg:col-span-5 ${
            isDark ? "bg-night/60" : "bg-pierre"
          }`}
        >
          <p className={`text-[13px] font-medium ${muted}`}>Mensualité estimée</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-5xl font-light tracking-tight tabular-nums sm:text-6xl">
              {formatEuros(sim.monthlyPayment)}
            </span>
            <span className={`text-sm ${muted}`}>/ mois</span>
          </p>

          <div className="mt-6">
            <div className="flex h-2.5 w-full gap-1 overflow-hidden rounded-full">
              {segments.map((s) => (
                <span
                  key={s.label}
                  className={`h-full basis-0 rounded-full transition-all duration-500 ${s.color}`}
                  style={{ flexGrow: totalCost ? s.value / totalCost : 1 }}
                />
              ))}
            </div>
            <div className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs ${muted}`}>
              {segments.map((s) => (
                <span key={s.label} className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${s.color}`} />
                  {s.label}
                </span>
              ))}
            </div>
          </div>

          <dl className="mt-6 space-y-3 text-sm tabular-nums">
            <div className="flex justify-between gap-4">
              <dt className={muted}>Frais de notaire (7,5 %)</dt>
              <dd className="font-medium">{formatEuros(sim.notaryFees)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className={muted}>Capital emprunté</dt>
              <dd className="font-medium">{formatEuros(sim.loanAmount)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className={muted}>Coût du crédit</dt>
              <dd className="font-medium">{formatEuros(sim.totalInterest)}</dd>
            </div>
          </dl>

          {showYield && (
            <div
              className={`mt-6 flex items-center justify-between rounded-2xl px-4 py-3 ${
                isDark ? "bg-laiton/15 text-laiton-soft" : "bg-laiton/12 text-ink"
              }`}
            >
              <span className="text-sm">Rendement brut</span>
              <span className="font-display text-2xl tabular-nums">
                {grossYield.toFixed(2).replace(".", ",")} %
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
