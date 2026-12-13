import React from "react";
import Link from "next/link";
import { MapPin, Maximize2, DoorOpen } from "lucide-react";
import { Property } from "@/types/property";
import { formatPrice, getStatusLabel } from "@/data/properties";

const DPE_COLORS: Record<Property["dpe"], string> = {
  A: "bg-[#1f8a5b] text-white",
  B: "bg-[#43a352] text-white",
  C: "bg-[#8ab83e] text-[#16212B]",
  D: "bg-[#e7c63a] text-[#16212B]",
  E: "bg-[#e58d2e] text-white",
  F: "bg-[#d9532f] text-white",
  G: "bg-[#b82828] text-white",
};

export function PropertyCard({ property }: { property: Property }) {
  const isClosed = property.status === "vendu" || property.status === "loue";

  return (
    <Link
      href={`/biens/${property.slug}`}
      className="group flex flex-col overflow-hidden border border-[#1B2A36]/13 bg-white transition-all duration-300 hover:border-[#1B2A36]/35 hover:shadow-[0_14px_34px_-18px_rgba(27,42,54,0.3)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1B2A36]/5">
        <img
          src={property.images[0]}
          alt={property.title}
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
            isClosed ? "opacity-80 grayscale-[20%]" : ""
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14202A]/45 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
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

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span className="font-mono text-xs tracking-wider text-[#FAF8F4]/90">
            {property.reference}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[11px] font-medium ${DPE_COLORS[property.dpe]}`}
          >
            DPE {property.dpe}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-[#55626E]">
          <MapPin className="h-3.5 w-3.5 text-[#B8965A]" />
          <span>{property.quarter} - Paris 5e</span>
        </div>

        <h3 className="mt-2 font-serif text-xl font-medium leading-snug text-[#16212B] transition-colors group-hover:text-[#1B2A36]">
          {property.title}
        </h3>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between border-t border-[#1B2A36]/10 pt-4">
            <span
              className={`font-serif text-2xl font-semibold tracking-tight ${
                isClosed ? "text-[#55626E] line-through" : "text-[#1B2A36]"
              }`}
            >
              {formatPrice(
                property.price,
                property.transaction,
                property.chargesIncluded
              )}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-4 font-mono text-xs text-[#55626E]">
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
