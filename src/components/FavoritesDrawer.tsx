"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Scale, X } from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import { formatPrice } from "@/data/properties";

export function FavoritesDrawer() {
  const {
    properties,
    favorites,
    favoritesOpen,
    setFavoritesOpen,
    toggleFavorite,
    toggleCompare,
    compareIds,
    setCompareOpen,
  } = useProperties();

  useEffect(() => {
    if (!favoritesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFavoritesOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [favoritesOpen, setFavoritesOpen]);

  if (!favoritesOpen) return null;

  const saved = favorites
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-night/45 p-2 backdrop-blur-sm sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Biens sauvegardés"
      onClick={() => setFavoritesOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md animate-fade-up flex-col overflow-hidden rounded-4xl bg-craie shadow-float [animation-duration:0.5s]"
      >
        <div className="flex items-start justify-between gap-4 px-6 pb-5 pt-6 sm:px-7 sm:pt-7">
          <div>
            <span className="eyebrow">Ma sélection</span>
            <h2 className="mt-2 font-display text-3xl font-light tracking-tight">
              Vos <span className="accent">favoris</span>
              <span className="ml-2 align-middle text-base font-normal text-muted tabular-nums">
                {saved.length}
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setFavoritesOpen(false)}
            aria-label="Fermer la sélection"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-soft transition-colors hover:bg-pierre"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4 sm:px-5">
          {saved.length === 0 ? (
            <div className="flex flex-col items-center rounded-4xl bg-pierre px-8 py-12 text-center">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-laiton shadow-soft">
                <Heart className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-5 font-display text-2xl tracking-tight text-ink">
                Aucun bien sauvegardé
              </p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                Touchez le cœur d&apos;une annonce pour la retrouver ici et la comparer
                plus tard.
              </p>
              <Link
                href="/biens"
                onClick={() => setFavoritesOpen(false)}
                className="btn btn-primary btn-sm mt-6"
              >
                Parcourir les biens
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {saved.map((item) => {
                const inCompare = compareIds.includes(item.id);
                return (
                  <li
                    key={item.id}
                    className="group flex gap-4 rounded-3xl bg-white p-2.5 pr-3 shadow-soft transition-shadow hover:shadow-float"
                  >
                    <Link
                      href={`/biens/${item.slug}`}
                      onClick={() => setFavoritesOpen(false)}
                      className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-sable"
                    >
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 gap-2 py-1">
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="min-w-0">
                          <p className="truncate text-xs text-muted">
                            {item.quarter} · {item.surface} m²
                          </p>
                          <Link
                            href={`/biens/${item.slug}`}
                            onClick={() => setFavoritesOpen(false)}
                            className="mt-0.5 line-clamp-2 font-display text-[17px] leading-snug tracking-tight text-ink transition-colors hover:text-laiton"
                          >
                            {item.title.split(" - ")[0]}
                          </Link>
                        </div>
                        <span className="mt-2 text-[15px] font-semibold tabular-nums text-ink">
                          {formatPrice(item.price, item.transaction, item.chargesIncluded)}
                        </span>
                      </div>

                      <div className="flex shrink-0 flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.id)}
                          aria-label={inCompare ? "Retirer du comparateur" : "Comparer"}
                          aria-pressed={inCompare}
                          title={inCompare ? "Retirer du comparateur" : "Comparer"}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            inCompare
                              ? "bg-laiton text-night"
                              : "bg-pierre text-muted hover:bg-sable hover:text-ink"
                          }`}
                        >
                          <Scale className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.id)}
                          aria-label="Retirer des favoris"
                          title="Retirer des favoris"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-pierre text-muted transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {saved.length >= 2 && (
          <div className="p-4 pt-0 sm:p-5 sm:pt-0">
            <button
              type="button"
              onClick={() => {
                saved.slice(0, 3).forEach((item) => {
                  if (!compareIds.includes(item.id)) {
                    toggleCompare(item.id);
                  }
                });
                setFavoritesOpen(false);
                setCompareOpen(true);
              }}
              className="btn btn-primary w-full"
            >
              <Scale className="h-4 w-4 text-laiton-soft" />
              Comparer ma sélection
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
