"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus, Scale, Trash2, X } from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import {
  formatPrice,
  formatPricePerSqm,
  getStatusLabel,
} from "@/data/properties";
import { calculateMortgage, formatEuros } from "@/lib/finance";
import { EnergyBadge } from "./EnergyLabel";

const MAX_COMPARE = 3;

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

  useEffect(() => {
    if (!compareOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCompareOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compareOpen, setCompareOpen]);

  if (items.length === 0) return null;

  const sameTransaction = items.every((i) => i.transaction === items[0].transaction);
  const bestSqmId =
    items.length > 1 && sameTransaction
      ? items.reduce((best, i) =>
          i.price / i.surface < best.price / best.surface ? i : best
        ).id
      : null;

  const rows: { label: string; render: (item: (typeof items)[number]) => React.ReactNode }[] = [
    {
      label: "Prix",
      render: (item) => (
        <span className="font-display text-xl tracking-tight tabular-nums text-ink sm:text-2xl">
          {formatPrice(item.price, item.transaction, item.chargesIncluded)}
        </span>
      ),
    },
    {
      label: "Prix / m²",
      render: (item) => (
        <span className="inline-flex flex-wrap items-center gap-2 tabular-nums">
          {formatPricePerSqm(item.price, item.surface)}
          {item.id === bestSqmId && (
            <span className="rounded-full bg-laiton/15 px-2.5 py-0.5 text-[11px] font-medium text-ink">
              Le plus avantageux
            </span>
          )}
        </span>
      ),
    },
    {
      label: "Mensualité (20 ans)",
      render: (item) =>
        item.transaction === "vente" ? (
          <span className="tabular-nums">
            {formatEuros(calculateMortgage(item.price).monthlyPayment)} / mois
          </span>
        ) : (
          <span className="text-muted">Location</span>
        ),
    },
    {
      label: "Surface",
      render: (item) => <span className="tabular-nums">{item.surface} m²</span>,
    },
    {
      label: "Pièces · étage",
      render: (item) => (
        <span className="tabular-nums">
          {item.rooms} p. · {item.floor}
        </span>
      ),
    },
    {
      label: "Quartier & métro",
      render: (item) => (
        <>
          <span className="block font-medium text-ink">{item.quarter}</span>
          <span className="text-muted">{item.metro}</span>
        </>
      ),
    },
    {
      label: "DPE · GES",
      render: (item) => (
        <span className="inline-flex items-center gap-2">
          <EnergyBadge value={item.dpe} kind="dpe" />
          <EnergyBadge value={item.ges} kind="ges" />
          <span className="text-xs text-muted tabular-nums">{item.dpeValue} kWh</span>
        </span>
      ),
    },
    {
      label: "Statut",
      render: (item) => (
        <span className="inline-flex rounded-full bg-pierre px-3 py-1 text-xs font-medium text-ink">
          {getStatusLabel(item.status)}
        </span>
      ),
    },
  ];

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6">
        <div className="glass-dark pointer-events-auto flex bg-night/85 max-w-full animate-fade-up items-center gap-2 rounded-full py-2 pl-2 pr-2 text-craie shadow-float sm:gap-3 sm:pl-4">
          <span className="hidden items-center gap-2 pr-1 text-sm sm:inline-flex">
            <Scale className="h-4 w-4 text-laiton-soft" />
            <span>Comparateur</span>
            <span className="tabular-nums text-craie/55">
              {items.length}/{MAX_COMPARE}
            </span>
          </span>

          <div className="flex items-center gap-1.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="group flex items-center gap-2 rounded-full bg-white/10 p-1 pr-1.5"
              >
                <img
                  src={item.images[0]}
                  alt={item.title}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <span className="hidden max-w-24 truncate text-xs text-craie/85 md:inline">
                  {item.reference}
                </span>
                <button
                  type="button"
                  onClick={() => toggleCompare(item.id)}
                  aria-label={`Retirer ${item.title} du comparateur`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-craie/55 transition-colors hover:bg-white/15 hover:text-craie"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {Array.from({ length: MAX_COMPARE - items.length }).map((_, i) => (
              <span
                key={`slot-${i}`}
                aria-hidden
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-dashed border-white/20 text-craie/35 sm:inline-flex"
              >
                <Plus className="h-3.5 w-3.5" />
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={clearCompare}
            aria-label="Vider le comparateur"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-craie/60 transition-colors hover:bg-white/10 hover:text-craie"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="btn btn-laiton btn-sm shrink-0"
          >
            Comparer
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {compareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-night/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Comparaison des biens"
          onClick={() => setCompareOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-6xl animate-fade-up flex-col overflow-hidden rounded-5xl bg-craie shadow-float"
          >
            <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6 sm:px-10 sm:pt-9">
              <div>
                <span className="eyebrow">
                  {items.length} bien{items.length > 1 ? "s" : ""} sélectionné
                  {items.length > 1 ? "s" : ""}
                </span>
                <h2 className="mt-2 font-display text-3xl font-light tracking-tight sm:text-5xl">
                  Comparer <span className="accent">côte à côte</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Fermer la comparaison"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-soft transition-colors hover:bg-pierre"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-auto px-4 pb-5 sm:hidden">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="w-[85%] shrink-0 snap-center rounded-4xl bg-white p-2.5 shadow-soft"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-sable">
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleCompare(item.id)}
                      aria-label={`Retirer ${item.title}`}
                      className="glass absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="px-2.5 pb-2 pt-4">
                    <p className="text-xs text-muted">{item.reference}</p>
                    <p className="mt-1 font-display text-lg leading-snug tracking-tight text-ink">
                      {item.title.split(" - ")[0]}
                    </p>
                    <dl className="mt-4 space-y-1">
                      {rows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-start justify-between gap-4 rounded-2xl px-3 py-2.5 text-sm odd:bg-pierre/70"
                        >
                          <dt className="shrink-0 text-[13px] text-muted">{row.label}</dt>
                          <dd className="text-right text-ink/85">{row.render(item)}</dd>
                        </div>
                      ))}
                    </dl>
                    <Link
                      href={`/biens/${item.slug}`}
                      onClick={() => setCompareOpen(false)}
                      className="btn btn-primary btn-sm mt-4 w-full"
                    >
                      Voir la fiche
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="hidden overflow-auto px-3 pb-6 sm:block sm:px-7 sm:pb-9">
              <table className="w-full min-w-[680px] border-separate border-spacing-0 text-left text-sm">
                <thead>
                  <tr>
                    <th className="w-44 px-3 pb-5 align-bottom text-[13px] font-medium text-muted">
                      Critères
                    </th>
                    {items.map((item) => (
                      <th key={item.id} className="px-3 pb-5 align-top font-normal">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-sable">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => toggleCompare(item.id)}
                            aria-label={`Retirer ${item.title}`}
                            className="glass absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-4 text-xs text-muted">{item.reference}</p>
                        <p className="mt-1 font-display text-lg leading-snug tracking-tight text-ink">
                          {item.title}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.label}
                      className="[&>td:first-child]:rounded-l-2xl [&>td:last-child]:rounded-r-2xl odd:[&>td]:bg-pierre/70"
                    >
                      <td className="px-4 py-3.5 text-[13px] text-muted">{row.label}</td>
                      {items.map((item) => (
                        <td key={item.id} className="px-3 py-3.5 align-middle text-ink/85">
                          {row.render(item)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="pt-5" />
                    {items.map((item) => (
                      <td key={item.id} className="px-3 pt-5">
                        <Link
                          href={`/biens/${item.slug}`}
                          onClick={() => setCompareOpen(false)}
                          className="btn btn-primary btn-sm w-full"
                        >
                          Voir la fiche
                          <ArrowUpRight className="h-4 w-4" />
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
