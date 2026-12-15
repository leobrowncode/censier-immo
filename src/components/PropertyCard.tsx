"use client";

import React from "react";
import Link from "next/link";
import { DoorOpen, Heart, MapPin, Maximize2, Scale } from "lucide-react";
import { Property } from "@/types/property";
import {
  formatPrice,
  formatPricePerSqm,
  getStatusLabel,
} from "@/data/properties";
import { calculateMortgage, formatEuros } from "@/lib/finance";
import { useProperties } from "@/context/PropertiesContext";

const DPE_COLORS: Record<Property["dpe"], string> = {
  A: "bg-[#1f8a5b] text-white",
  B: "bg-[#43a352] text-white",
  C: "bg-[#8ab83e] text-[#16212B]",
  D: "bg-[#e7c63a] text-[#16212B]",
  E: "bg-[#e58d2e] text-white",
  F: "bg-[#d9532f] text-white",
  G: "bg-[#b82828] text-white",
};

interface PropertyCardProps {
  property: Property;
  layout?: "grid" | "list";
}

export function PropertyCard({
  property,
  layout = "grid",
}: PropertyCardProps) {
  const { favorites, toggleFavorite, compareIds, toggleCompare } =
    useProperties();

  const isClosed = property.status === "vendu" || property.status === "loue";
  const isFav = favorites.includes(property.id);
  const isComparing = compareIds.includes(property.id);
  const monthlyEstimate =
    property.transaction === "vente"
      ? calculateMortgage(property.price).monthlyPayment
      : null;

  function onFavClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(property.id);
  }

  function onCompareClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(property.id);
  }

  const isList = layout === "list";

  return (
    <Link
      href={`/biens/${property.slug}`}
      className={`group flex overflow-hidden border border-[#1B2A36]/13 bg-white transition-all duration-300 hover:border-[#1B2A36]/35 hover:shadow-[0_14px_34px_-18px_rgba(27,42,54,0.3)] ${
        isList ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      <div
        className={`relative overflow-hidden bg-[#1B2A36]/5 ${
          isList
            ? "aspect-[4/3] w-full shrink-0 sm:aspect-auto sm:w-72"
            : "aspect-[4/3] w-full"
        }`}
      >
        <img
          src={property.images[0]}
          alt={property.title}
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
            isClosed ? "opacity-80 grayscale-[20%]" : ""
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14202A]/50 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex max-w-[70%] flex-wrap items-center gap-1.5">
          <span className="bg-[#1B2A36] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#FAF8F4]">
            {property.transaction === "vente" ? "Vente" : "Location"}
          </span>

          {property.category === "commercial" && (
            <span className="bg-[#FAF8F4]/95 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#1B2A36]">
              Commerce
            </span>
          )}

          {property.status === "exclusivite" && (
            <span className="bg-[#B8965A] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#14202A]">
              Exclusivité
            </span>
          )}

          {property.status === "sous-offre" && (
            <span className="bg-[#253847] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#FAF8F4]">
              Sous offre
            </span>
          )}

          {isClosed && (
            <span className="bg-[#14202A] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6BC88]">
              {getStatusLabel(property.status)}
            </span>
          )}
        </div>

        {/* Actions rapides Favori + Comparer */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCompareClick}
            aria-label={
              isComparing
                ? `Retirer ${property.title} du comparateur`
                : `Comparer ${property.title}`
            }
            title="Comparer"
            className={`inline-flex h-8 w-8 items-center justify-center border backdrop-blur-xs transition-colors ${
              isComparing
                ? "border-[#B8965A] bg-[#B8965A] text-[#14202A]"
                : "border-[#FAF8F4]/30 bg-[#14202A]/65 text-[#FAF8F4] hover:bg-[#14202A]"
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onFavClick}
            aria-label={
              isFav
                ? `Retirer ${property.title} des favoris`
                : `Ajouter ${property.title} aux favoris`
            }
            title="Sauvegarder"
            className={`inline-flex h-8 w-8 items-center justify-center border backdrop-blur-xs transition-colors ${
              isFav
                ? "border-[#B8965A] bg-[#FAF8F4] text-[#B8965A]"
                : "border-[#FAF8F4]/30 bg-[#14202A]/65 text-[#FAF8F4] hover:bg-[#14202A]"
            }`}
          >
            <Heart
              className="h-3.5 w-3.5"
              fill={isFav ? "currentColor" : "none"}
            />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span className="font-num text-[11px] font-medium tracking-[0.06em] text-[#FAF8F4]/92">
            {property.reference}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 font-num text-[11px] font-semibold ${DPE_COLORS[property.dpe]}`}
          >
            DPE {property.dpe}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.08em] text-[#55626E]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#B8965A]" />
            <span>{property.quarter} - Paris 5e</span>
          </span>
          <span className="font-num text-xs font-medium normal-case tracking-normal text-[#55626E]">
            {formatPricePerSqm(property.price, property.surface)}
          </span>
        </div>

        <h3 className="mt-2 font-serif text-[1.22rem] font-normal leading-snug text-[#16212B] transition-colors group-hover:text-[#1B2A36]">
          {property.title}
        </h3>

        {isList && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#55626E]">
            {property.description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[#1B2A36]/10 pt-3.5">
            <span
              className={`font-num text-[1.32rem] font-semibold tracking-[-0.01em] ${
                isClosed ? "text-[#55626E] line-through" : "text-[#1B2A36]"
              }`}
            >
              {formatPrice(
                property.price,
                property.transaction,
                property.chargesIncluded
              )}
            </span>

            {monthlyEstimate && !isClosed && (
              <span className="font-num text-xs text-[#55626E]">
                ~{formatEuros(monthlyEstimate)} / mois
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 font-num text-xs font-medium text-[#55626E]">
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-[#B8965A]" />
              {property.surface} m²
            </span>
            <span className="inline-flex items-center gap-1.5">
              <DoorOpen className="h-3.5 w-3.5 text-[#B8965A]" />
              {property.category === "commercial"
                ? property.floor
                : `${property.rooms} ${property.rooms > 1 ? "pièces" : "pièce"}`}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
