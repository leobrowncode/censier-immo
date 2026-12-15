"use client";

import React from "react";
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

  if (!favoritesOpen) return null;

  const saved = favorites
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#14202A]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Biens sauvegardés"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#1B2A36]/20 bg-[#FAF8F4] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#FAF8F4]/15 bg-[#1B2A36] px-6 py-5 text-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 text-[#C9AA71]" />
            <h2 className="font-serif text-2xl font-normal">
              Sélection ({saved.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setFavoritesOpen(false)}
            aria-label="Fermer la sélection"
            className="border border-[#FAF8F4]/25 p-1.5 text-[#FAF8F4]/80 hover:text-[#FAF8F4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {saved.length === 0 ? (
            <div className="border border-[#1B2A36]/13 bg-white p-8 text-center">
              <p className="font-serif text-2xl text-[#16212B]">
                Aucun bien sauvegardé
              </p>
              <Link
                href="/biens"
                onClick={() => setFavoritesOpen(false)}
                className="mt-5 inline-flex items-center gap-2 bg-[#1B2A36] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#FAF8F4]"
              >
                <span>Parcourir les biens</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#C9AA71]" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {saved.map((item) => {
                const inCompare = compareIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex gap-3.5 border border-[#1B2A36]/13 bg-white p-3"
                  >
                    <Link
                      href={`/biens/${item.slug}`}
                      onClick={() => setFavoritesOpen(false)}
                      className="h-20 w-24 shrink-0 overflow-hidden bg-[#1B2A36]/5"
                    >
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <Link
                          href={`/biens/${item.slug}`}
                          onClick={() => setFavoritesOpen(false)}
                          className="block truncate font-serif text-lg text-[#16212B] hover:text-[#B8965A]"
                        >
                          {item.title}
                        </Link>
                        <p className="font-mono text-xs text-[#1B2A36]">
                          {formatPrice(
                            item.price,
                            item.transaction,
                            item.chargesIncluded
                          )}
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#55626E]">
                          {item.surface} m² - {item.quarter}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCompare(item.id)}
                            aria-label="Comparer"
                            className={`border p-1 transition-colors ${
                              inCompare
                                ? "border-[#B8965A] bg-[#B8965A] text-[#14202A]"
                                : "border-[#1B2A36]/18 text-[#55626E] hover:text-[#1B2A36]"
                            }`}
                          >
                            <Scale className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            aria-label="Retirer des favoris"
                            className="border border-[#1B2A36]/18 p-1 text-[#55626E] hover:border-red-700 hover:text-red-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {saved.length >= 2 && (
          <div className="border-t border-[#1B2A36]/13 bg-white p-5">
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
              className="flex w-full items-center justify-center gap-2 bg-[#1B2A36] py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#253847]"
            >
              <Scale className="h-4 w-4 text-[#C9AA71]" />
              <span>Comparer ma sélection</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
