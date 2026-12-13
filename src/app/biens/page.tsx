"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import { PropertyCard } from "@/components/PropertyCard";
import { InfoTip } from "@/components/InfoTip";

type SortKey = "recent" | "price-asc" | "price-desc" | "surface-desc";

function BiensCatalogContent() {
  const searchParams = useSearchParams();
  const { properties } = useProperties();

  const [transaction, setTransaction] = useState<string>(
    searchParams.get("transaction") || "tous"
  );
  const [category, setCategory] = useState<string>(
    searchParams.get("category") || "tous"
  );
  const [propertyType, setPropertyType] = useState<string>(
    searchParams.get("type") || "tous"
  );
  const [minRooms, setMinRooms] = useState<string>("0");
  const [minSurface, setMinSurface] = useState<string>("");
  const [maxBudget, setMaxBudget] = useState<string>(
    searchParams.get("budgetMax") || ""
  );
  const [sortBy, setSortBy] = useState<SortKey>("recent");

  const filtered = useMemo(() => {
    const minSurfNum = Number(minSurface) || 0;
    const maxBudgetNum = Number(maxBudget) || 0;
    const minRoomsNum = Number(minRooms) || 0;

    const list = properties.filter((item) => {
      if (transaction !== "tous" && item.transaction !== transaction) {
        return false;
      }
      if (category !== "tous" && item.category !== category) {
        return false;
      }
      if (propertyType !== "tous" && item.propertyType !== propertyType) {
        return false;
      }
      if (minRoomsNum > 0 && item.rooms < minRoomsNum) {
        return false;
      }
      if (minSurfNum > 0 && item.surface < minSurfNum) {
        return false;
      }
      if (maxBudgetNum > 0 && item.price > maxBudgetNum) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "surface-desc") return b.surface - a.surface;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    properties,
    transaction,
    category,
    propertyType,
    minRooms,
    minSurface,
    maxBudget,
    sortBy,
  ]);

  const hasFilters =
    transaction !== "tous" ||
    category !== "tous" ||
    propertyType !== "tous" ||
    minRooms !== "0" ||
    minSurface !== "" ||
    maxBudget !== "";

  function resetFilters() {
    setTransaction("tous");
    setCategory("tous");
    setPropertyType("tous");
    setMinRooms("0");
    setMinSurface("");
    setMaxBudget("");
    setSortBy("recent");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#1B2A36]/13 pb-6 sm:flex-row sm:items-end">
        <div className="flex items-center gap-2.5">
          <h1 className="font-serif text-4xl font-normal tracking-tight text-[#16212B] sm:text-5xl">
            Catalogue des biens
          </h1>
          <InfoTip text="Les annonces créées ou modifiées depuis l'Espace agence apparaissent immédiatement dans ce catalogue." />
        </div>

        <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#55626E]">
          {filtered.length} {filtered.length > 1 ? "biens" : "bien"} - Paris 5e
        </span>
      </div>

      {/* Barre de filtres dynamiques */}
      <div className="mt-8 border border-[#1B2A36]/13 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#1B2A36]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#B8965A]" />
            <span>Filtres</span>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-[#55626E] transition-colors hover:text-[#1B2A36]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label
              htmlFor="f-transaction"
              className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
            >
              Transaction
            </label>
            <select
              id="f-transaction"
              value={transaction}
              onChange={(e) => setTransaction(e.target.value)}
              className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 text-sm text-[#16212B] focus:border-[#1B2A36] focus:outline-none"
            >
              <option value="tous">Vente et location</option>
              <option value="vente">Vente</option>
              <option value="location">Location</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="f-category"
              className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
            >
              Catégorie
            </label>
            <select
              id="f-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 text-sm text-[#16212B] focus:border-[#1B2A36] focus:outline-none"
            >
              <option value="tous">Toutes</option>
              <option value="habitation">Habitation</option>
              <option value="commercial">Local commercial</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="f-rooms"
              className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
            >
              Pièces min
            </label>
            <select
              id="f-rooms"
              value={minRooms}
              onChange={(e) => setMinRooms(e.target.value)}
              className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 font-mono text-sm text-[#16212B] focus:border-[#1B2A36] focus:outline-none"
            >
              <option value="0">Toutes</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="f-surface"
              className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
            >
              Surface min (m²)
            </label>
            <input
              id="f-surface"
              type="number"
              min={0}
              step={5}
              placeholder="Ex. 45"
              value={minSurface}
              onChange={(e) => setMinSurface(e.target.value)}
              className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 font-mono text-sm text-[#16212B] placeholder:text-[#55626E]/60 focus:border-[#1B2A36] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="f-budget"
              className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
            >
              Budget max (€)
            </label>
            <input
              id="f-budget"
              type="number"
              min={0}
              step={10000}
              placeholder="Sans limite"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 font-mono text-sm text-[#16212B] placeholder:text-[#55626E]/60 focus:border-[#1B2A36] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="f-sort"
              className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
            >
              Trier par
            </label>
            <select
              id="f-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 text-sm text-[#16212B] focus:border-[#1B2A36] focus:outline-none"
            >
              <option value="recent">Plus récents</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
              <option value="surface-desc">Surface décroissante</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grille des résultats */}
      {filtered.length === 0 ? (
        <div className="mt-12 border border-[#1B2A36]/13 bg-white p-12 text-center">
          <p className="font-serif text-2xl text-[#16212B]">
            Aucun bien ne correspond à ces critères
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 bg-[#1B2A36] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#FAF8F4] transition-colors hover:bg-[#253847]"
          >
            Afficher tous les biens
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BiensPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#55626E]">
          Chargement du catalogue...
        </div>
      }
    >
      <BiensCatalogContent />
    </Suspense>
  );
}
