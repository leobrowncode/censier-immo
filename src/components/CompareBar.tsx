"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Scale, Trash2, X } from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import {
  formatPrice,
  formatPricePerSqm,
  getStatusLabel,
} from "@/data/properties";
import { calculateMortgage, formatEuros } from "@/lib/finance";

export function CompareBar() {
  const {
    properties,
    compareIds,
    toggleCompare,
    clearCompare,
    compareOpen,
    setCompareOpen,
  } = useProperties();

  const items = compareIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (items.length === 0) return null;

  return (
    <>
      {/* Barre flottante basse */}
      <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 border border-[#C9AA71]/45 bg-[#14202A]/98 px-4 py-3 text-[#FAF8F4] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.65)] backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-x-auto">
            <span className="inline-flex items-center gap-1.5 font-num text-xs uppercase tracking-wider text-[#D6BC88]">
              <Scale className="h-3.5 w-3.5" />
              <span>Comparateur ({items.length}/3)</span>
            </span>

            <div className="flex items-center gap-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 border border-[#FAF8F4]/15 bg-[#1B2A36] py-1 pl-1.5 pr-2"
                >
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="h-7 w-9 object-cover"
                  />
                  <span className="max-w-28 truncate text-xs text-[#FAF8F4]/90">
                    {item.reference}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(item.id)}
                    aria-label={`Retirer ${item.title} du comparateur`}
                    className="text-[#FAF8F4]/55 hover:text-[#FAF8F4]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearCompare}
              aria-label="Vider le comparateur"
              className="border border-[#FAF8F4]/20 p-2 text-[#FAF8F4]/65 transition-colors hover:border-[#FAF8F4]/50 hover:text-[#FAF8F4]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-2 bg-[#B8965A] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#14202A] transition-colors hover:bg-[#D1B684]"
            >
              <span>Comparer</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modale de comparaison côte à côte */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14202A]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Comparaison des biens"
        >
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-[#1B2A36]/25 bg-[#FAF8F4] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#1B2A36]/15 bg-[#1B2A36] px-6 py-4 text-[#FAF8F4]">
              <div className="flex items-center gap-2.5">
                <Scale className="h-4 w-4 text-[#C9AA71]" />
                <h2 className="font-serif text-2xl font-normal">
                  Comparaison côte à côte
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Fermer la comparaison"
                className="border border-[#FAF8F4]/25 p-1.5 text-[#FAF8F4]/80 hover:text-[#FAF8F4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-x-auto p-6">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#1B2A36]/15">
                    <th className="w-40 pb-4 align-bottom font-num text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
                      Critères
                    </th>
                    {items.map((item) => (
                      <th key={item.id} className="px-3 pb-4 align-top">
                        <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#1B2A36]/15">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => toggleCompare(item.id)}
                            aria-label={`Retirer ${item.title}`}
                            className="absolute right-2 top-2 bg-[#14202A]/80 p-1 text-[#FAF8F4]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2 font-num text-[11px] text-[#B8965A]">
                          {item.reference}
                        </p>
                        <p className="mt-0.5 font-serif text-lg font-medium text-[#16212B]">
                          {item.title}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B2A36]/10 text-sm">
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      Prix
                    </td>
                    {items.map((item) => (
                      <td
                        key={item.id}
                        className="px-3 py-3 font-num text-lg font-semibold tracking-[-0.02em] text-[#1B2A36]"
                      >
                        {formatPrice(
                          item.price,
                          item.transaction,
                          item.chargesIncluded
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      Prix / m²
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 font-num text-xs">
                        {formatPricePerSqm(item.price, item.surface)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      Mensualité (20 ans)
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 font-num text-xs">
                        {item.transaction === "vente"
                          ? `${formatEuros(calculateMortgage(item.price).monthlyPayment)} / mois`
                          : "Location"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      Surface
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 font-num text-xs">
                        {item.surface} m²
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      Pièces / Étage
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 text-xs">
                        {item.rooms} p. - {item.floor}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      Quartier & Métro
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 text-xs">
                        <span className="block font-medium text-[#16212B]">
                          {item.quarter}
                        </span>
                        <span className="text-[#55626E]">{item.metro}</span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      DPE / GES
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 font-num text-xs">
                        DPE {item.dpe} ({item.dpeValue}) - GES {item.ges}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-num text-xs uppercase text-[#55626E]">
                      Statut
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 text-xs">
                        {getStatusLabel(item.status)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4" />
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-4">
                        <Link
                          href={`/biens/${item.slug}`}
                          onClick={() => setCompareOpen(false)}
                          className="inline-flex w-full items-center justify-center gap-2 bg-[#1B2A36] px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-[#FAF8F4] hover:bg-[#253847]"
                        >
                          <span>Voir la fiche</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#C9AA71]" />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
