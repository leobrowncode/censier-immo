"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Heart,
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import { PropertyCard } from "@/components/PropertyCard";
import { Paris5InteractiveMap } from "@/components/Paris5InteractiveMap";
import { InfoTip } from "@/components/InfoTip";
import { PARIS_5_QUARTERS } from "@/types/property";
import { formatPrice, formatPricePerSqm } from "@/data/properties";

type SortKey = "recent" | "price-asc" | "price-desc" | "surface-desc";
type ViewMode = "grid" | "list" | "map";
type StatusPill = "tous" | "actifs" | "exclusivite" | "clos" | "favoris";

function BiensCatalogContent() {
  const searchParams = useSearchParams();
  const {
    properties,
    favorites,
    toggleFavorite,
    compareIds,
    toggleCompare,
  } = useProperties();

  const initialView: ViewMode =
    searchParams.get("vue") === "carte"
      ? "map"
      : searchParams.get("vue") === "liste"
        ? "list"
        : "grid";

  const initialStatus: StatusPill =
    searchParams.get("status") === "exclusivite" ? "exclusivite" : "tous";

  const [view, setView] = useState<ViewMode>(initialView);
  const [searchText, setSearchText] = useState<string>(
    searchParams.get("q") || ""
  );
  const [statusPill, setStatusPill] = useState<StatusPill>(initialStatus);
  const [transaction, setTransaction] = useState<string>(
    searchParams.get("transaction") || "tous"
  );
  const [category, setCategory] = useState<string>(
    searchParams.get("category") || "tous"
  );
  const [quarter, setQuarter] = useState<string>(
    searchParams.get("quarter") || "tous"
  );
  const [propertyType, setPropertyType] = useState<string>(
    searchParams.get("type") || "tous"
  );
  const [minRooms, setMinRooms] = useState<string>("0");
  const [minSurface, setMinSurface] = useState<string>("");
  const [maxBudget, setMaxBudget] = useState<string>(
    searchParams.get("budgetMax") || ""
  );
  const [dpeFilter, setDpeFilter] = useState<string>("tous");
  const [sortBy, setSortBy] = useState<SortKey>("recent");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const minSurfNum = Number(minSurface) || 0;
    const maxBudgetNum = Number(maxBudget) || 0;
    const minRoomsNum = Number(minRooms) || 0;
    const needle = searchText.trim().toLowerCase();

    const list = properties.filter((item) => {
      if (statusPill === "actifs") {
        if (item.status === "vendu" || item.status === "loue") return false;
      } else if (statusPill === "exclusivite") {
        if (item.status !== "exclusivite") return false;
      } else if (statusPill === "clos") {
        if (item.status !== "vendu" && item.status !== "loue") return false;
      } else if (statusPill === "favoris") {
        if (!favorites.includes(item.id)) return false;
      }

      if (needle) {
        const hay =
          `${item.title} ${item.quarter} ${item.streetHint} ${item.reference} ${item.metro}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }

      if (transaction !== "tous" && item.transaction !== transaction) {
        return false;
      }
      if (category !== "tous" && item.category !== category) {
        return false;
      }
      if (quarter !== "tous" && item.quarter !== quarter) {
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
      if (dpeFilter === "A-C" && !["A", "B", "C"].includes(item.dpe)) {
        return false;
      }
      if (dpeFilter === "A-D" && !["A", "B", "C", "D"].includes(item.dpe)) {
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
    favorites,
    statusPill,
    searchText,
    transaction,
    category,
    quarter,
    propertyType,
    minRooms,
    minSurface,
    maxBudget,
    dpeFilter,
    sortBy,
  ]);

  const activeMapProperty = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((p) => p.id === selectedMapId) || filtered[0];
  }, [filtered, selectedMapId]);

  const hasFilters =
    searchText !== "" ||
    statusPill !== "tous" ||
    transaction !== "tous" ||
    category !== "tous" ||
    quarter !== "tous" ||
    propertyType !== "tous" ||
    minRooms !== "0" ||
    minSurface !== "" ||
    maxBudget !== "" ||
    dpeFilter !== "tous";

  function resetFilters() {
    setSearchText("");
    setStatusPill("tous");
    setTransaction("tous");
    setCategory("tous");
    setQuarter("tous");
    setPropertyType("tous");
    setMinRooms("0");
    setMinSurface("");
    setMaxBudget("");
    setDpeFilter("tous");
    setSortBy("recent");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* En-tête + recherche + sélecteur de vue */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1B2A36]/13 pb-6 lg:flex-row lg:items-end">
        <div className="flex items-center gap-2.5">
          <h1 className="font-serif text-4xl font-normal tracking-tight text-[#16212B] sm:text-5xl">
            Catalogue des biens
          </h1>
          <InfoTip text="Basculez entre Grille, Liste et Carte interactive du 5e. Synchronisé en temps réel avec l'Espace agence." />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#55626E]" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Rue, quartier, réf..."
              aria-label="Rechercher un bien"
              className="h-10 w-full border border-[#1B2A36]/18 bg-white pl-9 pr-3 text-sm text-[#16212B] placeholder:text-[#55626E]/60 focus:border-[#1B2A36] focus:outline-none"
            />
          </div>

          <select
            aria-label="Trier les biens"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="h-10 border border-[#1B2A36]/18 bg-white px-3 text-xs uppercase tracking-[0.08em] text-[#16212B] focus:border-[#1B2A36] focus:outline-none"
          >
            <option value="recent">Plus récents</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
            <option value="surface-desc">Surface décroissante</option>
          </select>

          <div
            className="inline-flex border border-[#1B2A36]/18 bg-white"
            role="group"
            aria-label="Mode d'affichage"
          >
            {(
              [
                { id: "grid", label: "Grille", icon: LayoutGrid },
                { id: "list", label: "Liste", icon: List },
                { id: "map", label: "Carte", icon: MapIcon },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setView(v.id)}
                  className={`inline-flex h-10 items-center gap-1.5 px-3 text-xs uppercase tracking-[0.08em] transition-colors ${
                    view === v.id
                      ? "bg-[#1B2A36] text-[#FAF8F4]"
                      : "text-[#55626E] hover:text-[#1B2A36]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pills de statut rapides + compteur */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "tous", label: "Tous" },
              { id: "actifs", label: "Disponibles" },
              { id: "exclusivite", label: "Exclusivités" },
              { id: "clos", label: "Vendus / Loués" },
              {
                id: "favoris",
                label: `Favoris (${favorites.length})`,
              },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setStatusPill(pill.id)}
              className={`border px-3.5 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
                statusPill === pill.id
                  ? "border-[#1B2A36] bg-[#1B2A36] text-[#FAF8F4]"
                  : "border-[#1B2A36]/16 bg-white text-[#55626E] hover:border-[#1B2A36]/40 hover:text-[#1B2A36]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-[#1B2A36]/18 bg-white px-3 py-1.5 text-xs uppercase tracking-[0.1em] text-[#1B2A36] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#B8965A]" />
            <span>Filtres</span>
          </button>

          <span className="font-num text-xs uppercase tracking-[0.12em] text-[#55626E]">
            {filtered.length} {filtered.length > 1 ? "biens" : "bien"}
          </span>
        </div>
      </div>

      {/* Corps principal : Sidebar filtres + Contenu */}
      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        <aside
          className={`lg:col-span-3 ${
            mobileFiltersOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="sticky top-28 space-y-5 border border-[#1B2A36]/13 bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#1B2A36]/12 pb-3">
              <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#1B2A36]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#B8965A]" />
                <span>Filtres</span>
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] text-[#55626E] hover:text-[#1B2A36]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Effacer</span>
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="f-transaction"
                className="mb-1.5 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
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
                className="mb-1.5 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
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
                htmlFor="f-quarter"
                className="mb-1.5 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Quartier Paris 5e
              </label>
              <select
                id="f-quarter"
                value={quarter}
                onChange={(e) => setQuarter(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 text-sm text-[#16212B] focus:border-[#1B2A36] focus:outline-none"
              >
                <option value="tous">Tout le 5e</option>
                {PARIS_5_QUARTERS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1.5 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]">
                Pièces min
              </span>
              <div className="grid grid-cols-5 gap-1">
                {["0", "1", "2", "3", "4"].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMinRooms(val)}
                    className={`h-9 border font-num text-xs transition-colors ${
                      minRooms === val
                        ? "border-[#1B2A36] bg-[#1B2A36] text-[#FAF8F4]"
                        : "border-[#1B2A36]/16 bg-[#FAF8F4] text-[#55626E] hover:border-[#1B2A36]"
                    }`}
                  >
                    {val === "0" ? "Tous" : `${val}+`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="f-surface"
                  className="mb-1.5 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                >
                  Surface min
                </label>
                <input
                  id="f-surface"
                  type="number"
                  min={0}
                  step={5}
                  placeholder="m²"
                  value={minSurface}
                  onChange={(e) => setMinSurface(e.target.value)}
                  className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 font-num text-sm text-[#16212B] placeholder:text-[#55626E]/60 focus:border-[#1B2A36] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="f-budget"
                  className="mb-1.5 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                >
                  Budget max
                </label>
                <input
                  id="f-budget"
                  type="number"
                  min={0}
                  step={10000}
                  placeholder="€"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2.5 font-num text-sm text-[#16212B] placeholder:text-[#55626E]/60 focus:border-[#1B2A36] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]">
                Performance DPE
              </span>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: "tous", label: "Tous" },
                    { id: "A-C", label: "A - C" },
                    { id: "A-D", label: "A - D" },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDpeFilter(d.id)}
                    className={`h-9 border font-num text-xs transition-colors ${
                      dpeFilter === d.id
                        ? "border-[#1B2A36] bg-[#1B2A36] text-[#FAF8F4]"
                        : "border-[#1B2A36]/16 bg-[#FAF8F4] text-[#55626E] hover:border-[#1B2A36]"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Zone résultats */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="border border-[#1B2A36]/13 bg-white p-12 text-center">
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
          ) : view === "map" ? (
            <div className="space-y-5">
              <Paris5InteractiveMap
                properties={filtered}
                selectedId={activeMapProperty?.id || null}
                onSelect={(prop) => setSelectedMapId(prop.id)}
                tone="light"
              />

              {activeMapProperty && (
                <div className="grid grid-cols-1 gap-5 border border-[#1B2A36]/15 bg-white p-4 sm:grid-cols-12">
                  <div className="aspect-[16/10] overflow-hidden sm:col-span-5">
                    <img
                      src={activeMapProperty.images[0]}
                      alt={activeMapProperty.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-between sm:col-span-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-num text-xs uppercase tracking-wider text-[#B8965A]">
                          {activeMapProperty.reference} -{" "}
                          {activeMapProperty.quarter}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCompare(activeMapProperty.id)}
                            aria-label="Comparer ce bien"
                            className={`border p-1.5 ${
                              compareIds.includes(activeMapProperty.id)
                                ? "border-[#B8965A] bg-[#B8965A] text-[#14202A]"
                                : "border-[#1B2A36]/18 text-[#55626E]"
                            }`}
                          >
                            <Scale className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(activeMapProperty.id)}
                            aria-label="Sauvegarder ce bien"
                            className={`border p-1.5 ${
                              favorites.includes(activeMapProperty.id)
                                ? "border-[#B8965A] text-[#B8965A]"
                                : "border-[#1B2A36]/18 text-[#55626E]"
                            }`}
                          >
                            <Heart
                              className="h-3.5 w-3.5"
                              fill={
                                favorites.includes(activeMapProperty.id)
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>
                        </div>
                      </div>

                      <h2 className="mt-1.5 font-serif text-2xl text-[#16212B]">
                        {activeMapProperty.title}
                      </h2>

                      <p className="mt-2 font-num text-2xl font-semibold tracking-[-0.01em] text-[#1B2A36]">
                        {formatPrice(
                          activeMapProperty.price,
                          activeMapProperty.transaction,
                          activeMapProperty.chargesIncluded
                        )}
                        <span className="ml-3 font-num text-xs font-normal text-[#55626E]">
                          {formatPricePerSqm(
                            activeMapProperty.price,
                            activeMapProperty.surface
                          )}
                        </span>
                      </p>

                      <p className="mt-2 font-num text-xs text-[#55626E]">
                        {activeMapProperty.surface} m² -{" "}
                        {activeMapProperty.rooms} p. - {activeMapProperty.floor}{" "}
                        - DPE {activeMapProperty.dpe}
                      </p>
                    </div>

                    <div className="mt-4">
                      <Link
                        href={`/biens/${activeMapProperty.slug}`}
                        className="inline-flex items-center gap-2 bg-[#1B2A36] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#253847]"
                      >
                        <span>Voir la fiche complète</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#C9AA71]" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : view === "list" ? (
            <div className="space-y-4">
              {filtered.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  layout="list"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filtered.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  layout="grid"
                />
              ))}
            </div>
          )}
        </div>
      </div>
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
