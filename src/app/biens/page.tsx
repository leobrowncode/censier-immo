"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertiesGoogleMap } from "@/components/PropertiesGoogleMap";
import { PARIS_5_QUARTERS, Property } from "@/types/property";
import { formatPrice } from "@/data/properties";

type SortKey = "recent" | "price-asc" | "price-desc" | "surface-desc";
type ViewMode = "grid" | "list" | "map";
type StatusPill = "tous" | "actifs" | "exclusivite" | "clos" | "favoris";

function ChipGroup<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={`chip !h-10 ${value === o.id ? "chip-active" : ""}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function BiensCatalogContent() {
  const searchParams = useSearchParams();
  const { properties, favorites } = useProperties();

  const initialView: ViewMode =
    searchParams.get("vue") === "carte"
      ? "map"
      : searchParams.get("vue") === "liste"
        ? "list"
        : "grid";

  const [view, setView] = useState<ViewMode>(initialView);
  const [searchText, setSearchText] = useState(searchParams.get("q") || "");
  const [statusPill, setStatusPill] = useState<StatusPill>(
    searchParams.get("status") === "exclusivite" ? "exclusivite" : "tous"
  );
  const [transaction, setTransaction] = useState(searchParams.get("transaction") || "tous");
  const [category, setCategory] = useState(searchParams.get("category") || "tous");
  const [quarter, setQuarter] = useState(searchParams.get("quarter") || "tous");
  const [propertyType, setPropertyType] = useState(searchParams.get("type") || "tous");
  const [minRooms, setMinRooms] = useState("0");
  const [minSurface, setMinSurface] = useState("");
  const [maxBudget, setMaxBudget] = useState(searchParams.get("budgetMax") || "");
  const [dpeFilter, setDpeFilter] = useState("tous");
  const [sortBy, setSortBy] = useState<SortKey>("recent");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const minSurfNum = Number(minSurface) || 0;
    const maxBudgetNum = Number(maxBudget) || 0;
    const minRoomsNum = Number(minRooms) || 0;
    const needle = searchText.trim().toLowerCase();

    const list = properties.filter((item) => {
      if (statusPill === "actifs" && (item.status === "vendu" || item.status === "loue"))
        return false;
      if (statusPill === "exclusivite" && item.status !== "exclusivite") return false;
      if (statusPill === "clos" && item.status !== "vendu" && item.status !== "loue")
        return false;
      if (statusPill === "favoris" && !favorites.includes(item.id)) return false;
      if (needle) {
        const hay =
          `${item.title} ${item.quarter} ${item.streetHint} ${item.reference} ${item.metro}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (transaction !== "tous" && item.transaction !== transaction) return false;
      if (category !== "tous" && item.category !== category) return false;
      if (quarter !== "tous" && item.quarter !== quarter) return false;
      if (propertyType !== "tous" && item.propertyType !== propertyType) return false;
      if (minRoomsNum > 0 && item.rooms < minRoomsNum) return false;
      if (minSurfNum > 0 && item.surface < minSurfNum) return false;
      if (maxBudgetNum > 0 && item.price > maxBudgetNum) return false;
      if (dpeFilter === "A-C" && !["A", "B", "C"].includes(item.dpe)) return false;
      if (dpeFilter === "A-D" && !["A", "B", "C", "D"].includes(item.dpe)) return false;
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

  const activeMapProperty =
    filtered.find((p) => p.id === selectedMapId) ?? filtered[0] ?? null;

  const activeFilterCount = [
    transaction !== "tous",
    category !== "tous",
    quarter !== "tous",
    propertyType !== "tous",
    minRooms !== "0",
    minSurface !== "",
    maxBudget !== "",
    dpeFilter !== "tous",
  ].filter(Boolean).length;

  const hasFilters = activeFilterCount > 0 || searchText !== "" || statusPill !== "tous";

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
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-10 sm:px-8 sm:pt-14 lg:px-12">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow">Catalogue · Paris 5e</p>
          <h1 className="mt-4 font-display text-5xl font-light leading-[0.95] tracking-[-0.04em] sm:text-7xl">
            Trouver <span className="accent">son adresse.</span>
          </h1>
          <p className="mt-4 text-muted tabular-nums">
            {filtered.length} {filtered.length > 1 ? "biens correspondent" : "bien correspond"} à
            votre recherche
          </p>
        </div>

        <div
          className="inline-flex self-start rounded-full bg-white/70 p-1 ring-1 ring-ink/8 lg:self-auto"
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
                aria-pressed={view === v.id}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-all ${
                  view === v.id ? "bg-ardoise text-craie shadow-soft" : "text-muted hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                {v.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Barre d'outils */}
      <div className="sticky top-[88px] z-30 mt-10 flex flex-col gap-3 rounded-[1.75rem] bg-pierre/85 py-2 backdrop-blur-lg md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Rue, quartier, métro, référence…"
            aria-label="Rechercher un bien"
            className="field !h-12 !rounded-full !pl-12"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className={`btn flex-1 md:flex-none ${filtersOpen ? "btn-primary" : "btn-light ring-1 ring-ink/8"}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filtres
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-laiton px-1.5 text-[11px] font-semibold text-night">
                {activeFilterCount}
              </span>
            )}
          </button>
          <select
            aria-label="Trier les biens"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="field !h-12 !w-auto !rounded-full"
          >
            <option value="recent">Plus récents</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
            <option value="surface-desc">Plus grandes surfaces</option>
          </select>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {(
          [
            { id: "tous", label: "Tous" },
            { id: "actifs", label: "Disponibles" },
            { id: "exclusivite", label: "Exclusivités" },
            { id: "clos", label: "Vendus & loués" },
            { id: "favoris", label: `Favoris · ${favorites.length}` },
          ] as const
        ).map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setStatusPill(pill.id)}
            className={`chip shrink-0 ${statusPill === pill.id ? "chip-active" : ""}`}
          >
            {pill.label}
          </button>
        ))}
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex shrink-0 items-center gap-1.5 px-3 text-sm text-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </button>
        )}
      </div>

      {filtersOpen && (
        <div className="surface mt-4 animate-fade-up p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            <ChipGroup
              label="Transaction"
              value={transaction}
              onChange={setTransaction}
              options={[
                { id: "tous", label: "Toutes" },
                { id: "vente", label: "Vente" },
                { id: "location", label: "Location" },
              ]}
            />
            <ChipGroup
              label="Catégorie"
              value={category}
              onChange={setCategory}
              options={[
                { id: "tous", label: "Toutes" },
                { id: "habitation", label: "Habitation" },
                { id: "commercial", label: "Commerce" },
              ]}
            />
            <ChipGroup
              label="Pièces minimum"
              value={minRooms}
              onChange={setMinRooms}
              options={[
                { id: "0", label: "Tous" },
                { id: "1", label: "1+" },
                { id: "2", label: "2+" },
                { id: "3", label: "3+" },
                { id: "4", label: "4+" },
              ]}
            />
            <div>
              <label htmlFor="f-quarter" className="field-label">
                Quartier
              </label>
              <select
                id="f-quarter"
                value={quarter}
                onChange={(e) => setQuarter(e.target.value)}
                className="field"
              >
                <option value="tous">Tout le 5e</option>
                {PARIS_5_QUARTERS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="f-surface" className="field-label">
                  Surface min
                </label>
                <div className="relative">
                  <input
                    id="f-surface"
                    type="number"
                    min={0}
                    step={5}
                    placeholder="40"
                    value={minSurface}
                    onChange={(e) => setMinSurface(e.target.value)}
                    className="field pr-10 tabular-nums"
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                    m²
                  </span>
                </div>
              </div>
              <div>
                <label htmlFor="f-budget" className="field-label">
                  Budget max
                </label>
                <div className="relative">
                  <input
                    id="f-budget"
                    type="number"
                    min={0}
                    step={10000}
                    placeholder="900000"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    className="field pr-9 tabular-nums"
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                    €
                  </span>
                </div>
              </div>
            </div>
            <ChipGroup
              label="Performance énergétique"
              value={dpeFilter}
              onChange={setDpeFilter}
              options={[
                { id: "tous", label: "Toutes" },
                { id: "A-C", label: "DPE A à C" },
                { id: "A-D", label: "DPE A à D" },
              ]}
            />
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-ink/6 pt-6">
            <button type="button" onClick={resetFilters} className="btn btn-outline btn-sm">
              Tout effacer
            </button>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="btn btn-primary btn-sm tabular-nums"
            >
              Voir {filtered.length} {filtered.length > 1 ? "biens" : "bien"}
            </button>
          </div>
        </div>
      )}

      {/* Résultats */}
      <div className="mt-8">
        {filtered.length === 0 ? (
          <div className="surface flex flex-col items-center px-6 py-20 text-center">
            <p className="font-display text-3xl tracking-tight">
              Aucun bien ne correspond <span className="accent">pour l&apos;instant.</span>
            </p>
            <p className="mt-3 max-w-md text-muted">
              Élargissez vos critères, ou confiez-nous votre recherche : nos biens partent
              souvent avant publication.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={resetFilters} className="btn btn-primary">
                Afficher tous les biens
              </button>
              <Link href="/contact" className="btn btn-outline">
                Confier ma recherche
              </Link>
            </div>
          </div>
        ) : view === "map" ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div className="no-scrollbar space-y-3 lg:max-h-[calc(100svh-200px)] lg:overflow-y-auto lg:pr-1">
                {filtered.map((p) => (
                  <MapListItem
                    key={p.id}
                    property={p}
                    active={activeMapProperty?.id === p.id}
                    onSelect={() => setSelectedMapId(p.id)}
                  />
                ))}
              </div>
            </div>
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="lg:sticky lg:top-[172px]">
                <PropertiesGoogleMap
                  properties={filtered}
                  selectedId={activeMapProperty?.id ?? null}
                  onSelect={(p) => setSelectedMapId(p.id)}
                  className="h-[560px] lg:h-[calc(100svh-200px)]"
                />
              </div>
            </div>
          </div>
        ) : view === "list" ? (
          <div className="space-y-4">
            {filtered.map((property) => (
              <PropertyCard key={property.id} property={property} layout="list" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((property) => (
              <PropertyCard key={property.id} property={property} className="h-full" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MapListItem({
  property,
  active,
  onSelect,
}: {
  property: Property;
  active: boolean;
  onSelect: () => void;
}) {
  const isClosed = property.status === "vendu" || property.status === "loue";
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group flex cursor-pointer gap-4 rounded-3xl p-2 pr-4 transition-all duration-300 ${
        active
          ? "bg-craie shadow-float ring-2 ring-ardoise"
          : "bg-craie/60 ring-1 ring-ink/5 hover:bg-craie hover:shadow-soft"
      }`}
    >
      <div className="h-28 w-32 shrink-0 overflow-hidden rounded-2xl bg-sable sm:w-40">
        <img
          src={property.images[0]}
          alt={property.title}
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
            isClosed ? "grayscale-[35%]" : ""
          }`}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1.5">
        <p className="text-xs text-muted">
          {property.quarter} · {property.reference}
          {property.status === "exclusivite" && (
            <span className="ml-2 rounded-full bg-laiton/15 px-2 py-0.5 text-[11px] font-medium text-[#7a5f33]">
              Exclusivité
            </span>
          )}
        </p>
        <p className="mt-1 truncate font-display text-lg tracking-tight">
          {property.title.split(" - ")[0]}
        </p>
        <p className="text-sm text-muted">
          {property.surface} m² · {property.rooms} p.
        </p>
        <div className="mt-auto flex items-center justify-between">
          <p
            className={`font-semibold tabular-nums ${isClosed ? "text-muted line-through" : ""}`}
          >
            {formatPrice(property.price, property.transaction, property.chargesIncluded)}
          </p>
          <Link
            href={`/biens/${property.slug}`}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Voir ${property.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ardoise/6 transition-colors hover:bg-ardoise hover:text-craie"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function BiensCatalogKeyed() {
  const searchParams = useSearchParams();
  return <BiensCatalogContent key={searchParams.toString()} />;
}

export default function BiensPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-4 py-24 text-muted sm:px-8 lg:px-12">
          Chargement du catalogue…
        </div>
      }
    >
      <BiensCatalogKeyed />
    </Suspense>
  );
}
