"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, Scale } from "lucide-react";
import { Property } from "@/types/property";
import { formatPrice, formatPricePerSqm, getStatusLabel } from "@/data/properties";
import { calculateMortgage, formatEuros } from "@/lib/finance";
import { useProperties } from "@/context/PropertiesContext";

const DPE_COLORS: Record<Property["dpe"], string> = {
  A: "bg-[#1f8a5b]",
  B: "bg-[#43a352]",
  C: "bg-[#8ab83e]",
  D: "bg-[#e7c63a]",
  E: "bg-[#e58d2e]",
  F: "bg-[#d9532f]",
  G: "bg-[#b82828]",
};

interface PropertyCardProps {
  property: Property;
  layout?: "grid" | "list";
  className?: string;
}

export function PropertyCard({
  property,
  layout = "grid",
  className = "",
}: PropertyCardProps) {
  const { favorites, toggleFavorite, compareIds, toggleCompare } = useProperties();

  const isClosed = property.status === "vendu" || property.status === "loue";
  const isFav = favorites.includes(property.id);
  const isComparing = compareIds.includes(property.id);
  const monthlyEstimate =
    property.transaction === "vente"
      ? calculateMortgage(property.price).monthlyPayment
      : null;
  const isList = layout === "list";
  const [shortTitle] = property.title.split(" - ");

  function stop(e: React.MouseEvent, action: () => void) {
    e.preventDefault();
    e.stopPropagation();
    action();
  }

  const badge =
    property.status === "exclusivite"
      ? { label: "Exclusivité", cls: "bg-laiton text-night" }
      : property.status === "sous-offre"
        ? { label: "Sous offre", cls: "bg-white/90 text-ink" }
        : isClosed
          ? { label: getStatusLabel(property.status), cls: "bg-night/80 text-craie" }
          : null;

  return (
    <Link
      href={`/biens/${property.slug}`}
      className={`group relative flex rounded-4xl bg-craie p-2 shadow-soft ring-1 ring-ink/5 transition-all duration-500 hover:-translate-y-1 hover:shadow-float ${
        isList ? "flex-col gap-2 sm:flex-row" : "flex-col"
      } ${className}`}
    >
      <div
        className={`relative overflow-hidden rounded-[1.5rem] bg-sable ${
          isList ? "aspect-[4/3] w-full shrink-0 sm:aspect-auto sm:w-80" : "aspect-[5/4] w-full"
        }`}
      >
        <img
          src={property.images[0]}
          alt={property.title}
          className={`h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06] ${
            isClosed ? "grayscale-[35%]" : ""
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night/25 via-transparent to-night/10" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="glass rounded-full px-3 py-1 text-xs font-medium text-ink">
            {property.category === "commercial"
              ? "Commerce"
              : property.transaction === "vente"
                ? "À vendre"
                : "À louer"}
          </span>
          {badge && (
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${badge.cls}`}>
              {badge.label}
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => stop(e, () => toggleCompare(property.id))}
            aria-label={
              isComparing
                ? `Retirer ${property.title} du comparateur`
                : `Comparer ${property.title}`
            }
            title="Comparer"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
              isComparing
                ? "bg-laiton text-night"
                : "glass text-ink opacity-0 group-hover:opacity-100 focus:opacity-100 max-sm:opacity-100"
            }`}
          >
            <Scale className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={(e) => stop(e, () => toggleFavorite(property.id))}
            aria-label={
              isFav
                ? `Retirer ${property.title} des favoris`
                : `Ajouter ${property.title} aux favoris`
            }
            title="Sauvegarder"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isFav ? "bg-white text-[#c2410c]" : "glass text-ink hover:bg-white"
            }`}
          >
            <Heart className="h-4 w-4" strokeWidth={1.75} fill={isFav ? "currentColor" : "none"} />
          </button>
        </div>

        <span className="glass absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 text-[11px] font-medium text-ink">
          <span
            className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white ${DPE_COLORS[property.dpe]}`}
          >
            {property.dpe}
          </span>
          DPE
        </span>
      </div>

      <div className={`flex flex-1 flex-col px-3 pb-3 ${isList ? "pt-3 sm:py-4 sm:pl-4" : "pt-4"}`}>
        <div className="flex items-center justify-between gap-2 text-[13px] text-muted">
          <span>{property.quarter}</span>
          <span className="tabular-nums">{property.reference}</span>
        </div>

        <h3 className="mt-1.5 font-display text-[1.375rem] leading-[1.15] tracking-tight text-ink">
          {shortTitle}
        </h3>

        <p className="mt-2 text-sm text-muted">
          {property.surface} m²
          <span className="mx-2 text-ink/20">/</span>
          {property.category === "commercial"
            ? property.floor
            : `${property.rooms} ${property.rooms > 1 ? "pièces" : "pièce"}`}
          {property.category !== "commercial" && property.bedrooms ? (
            <>
              <span className="mx-2 text-ink/20">/</span>
              {property.bedrooms} ch.
            </>
          ) : null}
        </p>

        {isList && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
            {property.description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p
              className={`font-display text-2xl tracking-tight tabular-nums ${
                isClosed ? "text-muted line-through decoration-1" : "text-ink"
              }`}
            >
              {formatPrice(property.price, property.transaction, property.chargesIncluded)}
            </p>
            <p className="mt-0.5 text-xs text-muted tabular-nums">
              {monthlyEstimate && !isClosed
                ? `≈ ${formatEuros(monthlyEstimate)} / mois · ${formatPricePerSqm(property.price, property.surface)}`
                : property.transaction === "location"
                  ? `${Math.round(property.price / property.surface)} € / m² / mois`
                  : formatPricePerSqm(property.price, property.surface)}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ardoise/6 text-ink transition-all duration-300 group-hover:bg-ardoise group-hover:text-craie">
            <ArrowUpRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </div>
      </div>
    </Link>
  );
}
