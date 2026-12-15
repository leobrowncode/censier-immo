"use client";

import React, { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { calculateMortgage, formatEuros } from "@/lib/finance";
import { InfoTip } from "./InfoTip";

interface FinancingSimulatorProps {
  initialPrice: number;
  allowPriceEdit?: boolean;
  showYield?: boolean;
  tone?: "light" | "dark";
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

  const cardClass = isDark
    ? "border border-[#FAF8F4]/12 bg-[#182632] text-[#FAF8F4]"
    : "border border-[#1B2A36]/13 bg-white text-[#16212B]";

  const mutedText = isDark ? "text-[#FAF8F4]/65" : "text-[#55626E]";
  const inputClass = isDark
    ? "h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 font-num text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
    : "h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-num text-sm text-[#16212B] focus:border-[#1B2A36] focus:outline-none";

  return (
    <div className={`${cardClass} p-6`}>
      <div className="flex items-center justify-between border-b pb-4 border-current/12">
        <div className="flex items-center gap-2.5">
          <Calculator className="h-4 w-4 text-[#C9AA71]" />
          <h3 className="font-serif text-2xl font-normal">
            Simulation de financement
          </h3>
          <InfoTip
            tone={isDark ? "light" : "dark"}
            text="Estimation indicative hors assurance emprunteur, incluant des frais de notaire dans l'ancien estimés à 7,5 %."
          />
        </div>
        <span className="font-num text-xs font-medium uppercase tracking-[0.12em] text-[#C9AA71]">
          {years} ans - {rate.toFixed(2).replace(".", ",")} %
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {allowPriceEdit && (
            <div>
              <label
                htmlFor="sim-price"
                className={`mb-1 block text-[11px] uppercase tracking-[0.12em] ${mutedText}`}
              >
                Prix d&apos;acquisition (€)
              </label>
              <input
                id="sim-price"
                type="number"
                min={50000}
                step={10000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="sim-down"
                className={`text-[11px] uppercase tracking-[0.12em] ${mutedText}`}
              >
                Apport personnel
              </label>
              <span className="font-num text-xs font-medium">
                {downPercent} % ({formatEuros(sim.downPaymentAmount)})
              </span>
            </div>
            <input
              id="sim-down"
              type="range"
              min={10}
              max={60}
              step={5}
              value={downPercent}
              onChange={(e) => setDownPercent(Number(e.target.value))}
              className="w-full accent-[#B8965A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span
                className={`mb-1.5 block text-[11px] uppercase tracking-[0.12em] ${mutedText}`}
              >
                Durée
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[15, 20, 25].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setYears(y)}
                    className={`h-10 border font-num text-xs font-medium transition-colors ${
                      years === y
                        ? isDark
                          ? "border-[#C9AA71] bg-[#C9AA71] text-[#14202A] font-medium"
                          : "border-[#1B2A36] bg-[#1B2A36] text-[#FAF8F4]"
                        : isDark
                          ? "border-[#FAF8F4]/16 bg-[#111B24] text-[#FAF8F4]/75 hover:border-[#FAF8F4]/40"
                          : "border-[#1B2A36]/18 bg-[#FAF8F4] text-[#55626E] hover:border-[#1B2A36]"
                    }`}
                  >
                    {y} ans
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="sim-rate"
                className={`mb-1.5 block text-[11px] uppercase tracking-[0.12em] ${mutedText}`}
              >
                Taux nominal (%)
              </label>
              <input
                id="sim-rate"
                type="number"
                min={1}
                max={7}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>
          </div>

          {showYield && (
            <div>
              <label
                htmlFor="sim-rent"
                className={`mb-1 block text-[11px] uppercase tracking-[0.12em] ${mutedText}`}
              >
                Loyer mensuel estimé (€ / mois)
              </label>
              <input
                id="sim-rent"
                type="number"
                min={0}
                step={50}
                value={expectedRent}
                onChange={(e) => setExpectedRent(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>
          )}
        </div>

        <div
          className={`flex flex-col justify-between border p-5 lg:col-span-5 ${
            isDark
              ? "border-[#C9AA71]/35 bg-[#111B24]"
              : "border-[#1B2A36]/15 bg-[#F3EFE6]"
          }`}
        >
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#B8965A]">
              Mensualité estimée
            </p>
            <p className="mt-1.5 font-num text-[2.1rem] font-semibold leading-none tracking-[-0.015em]">
              {formatEuros(sim.monthlyPayment)}
              <span className={`ml-1.5 text-xs font-normal tracking-normal ${mutedText}`}>
                / mois
              </span>
            </p>
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-current/12 pt-4 font-num text-xs">
            <div className="flex justify-between">
              <dt className={mutedText}>Frais de notaire (7,5 %)</dt>
              <dd className="font-medium">{formatEuros(sim.notaryFees)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className={mutedText}>Capital emprunté</dt>
              <dd className="font-medium">{formatEuros(sim.loanAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className={mutedText}>Coût du crédit</dt>
              <dd className="font-medium">{formatEuros(sim.totalInterest)}</dd>
            </div>
            {showYield && (
              <div className="flex justify-between border-t border-current/12 pt-2.5 text-[#D6BC88]">
                <dt>Rendement brut</dt>
                <dd className="font-semibold">{grossYield.toFixed(2).replace(".", ",")} %</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
