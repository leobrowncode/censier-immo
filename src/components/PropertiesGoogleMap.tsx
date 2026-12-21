"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Footprints,
  Hand,
  LocateFixed,
  MapPinned,
  Minus,
  Plus,
  X,
} from "lucide-react";
import type { Property } from "@/types/property";
import { formatCompactPrice } from "@/lib/finance";
import { formatPrice } from "@/data/properties";
import {
  AGENCY_GEO,
  fitView,
  getPropertyGeo,
  googleEmbedUrl,
  projectOffset,
  walkingMinutes,
} from "@/lib/geo";
import { FountainEmblem } from "./CensierLogo";

interface PropertiesGoogleMapProps {
  properties: Property[];
  selectedId: string | null;
  onSelect: (property: Property) => void;
  tone?: "light" | "dark";
  showPreview?: boolean;
  className?: string;
}

const MAP_FILTER = {
  light: "saturate(0.22) sepia(0.12) contrast(1.03) brightness(1.01)",
  dark: "invert(0.9) hue-rotate(180deg) saturate(0.35) brightness(0.95) contrast(0.9)",
};

export function PropertiesGoogleMap({
  properties,
  selectedId,
  onSelect,
  tone = "light",
  showPreview = true,
  className = "h-[640px]",
}: PropertiesGoogleMapProps) {
  const isDark = tone === "dark";
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [zoomDelta, setZoomDelta] = useState(0);
  const [exploring, setExploring] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [previewClosed, setPreviewClosed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let frame = 0;
    const observer = new ResizeObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
      });
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const placed = useMemo(
    () => properties.map((p) => ({ property: p, geo: getPropertyGeo(p) })),
    [properties]
  );

  const selected = placed.find((p) => p.property.id === selectedId) ?? null;

  const base = useMemo(() => {
    if (!size) return null;
    const compact = size.w < 640;
    return fitView([...placed.map((p) => p.geo), AGENCY_GEO], size.w, size.h, {
      top: compact ? 76 : 80,
      right: compact ? 40 : 56,
      bottom: showPreview && compact ? 150 : 40,
      left: compact ? 40 : 56,
    });
  }, [placed, size, showPreview]);

  const zoom = Math.min(18, Math.max(12, (base?.zoom ?? 15) + zoomDelta));
  const center =
    zoomDelta > 0 && selected ? selected.geo : (base?.center ?? AGENCY_GEO);
  const src = base ? googleEmbedUrl(center, zoom) : null;
  const loading = src !== loadedSrc;

  function isVisible(dx: number, dy: number) {
    if (!size) return false;
    return Math.abs(dx) < size.w / 2 - 20 && Math.abs(dy) < size.h / 2 - 16;
  }

  const agencyOffset = projectOffset(AGENCY_GEO, center, zoom);

  return (
    <div
      ref={containerRef}
      className={`relative isolate w-full overflow-hidden rounded-4xl ${
        isDark ? "bg-[#1a232b]" : "bg-sable"
      } ${className}`}
    >
      {src && (
        <iframe
          key={src}
          src={src}
          title="Carte Google Maps des biens Censier Immobilier dans le 5e arrondissement"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setLoadedSrc(src)}
          className="absolute inset-0 h-full w-full border-0 transition-opacity duration-500"
          style={{
            filter: MAP_FILTER[tone],
            pointerEvents: exploring ? "auto" : "none",
            opacity: loading ? 0.35 : 1,
          }}
        />
      )}

      {loading && (
        <div className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-br from-white/10 via-transparent to-white/10" />
      )}

      {!exploring && (
        <>
          <div
            className={`pointer-events-none absolute inset-0 ${
              isDark
                ? "bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(14,23,30,0.55))]"
                : "bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(244,240,233,0.55))]"
            }`}
          />

          {isVisible(agencyOffset.x, agencyOffset.y) && (
            <div
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `calc(50% + ${agencyOffset.x}px)`,
                top: `calc(50% + ${agencyOffset.y}px)`,
              }}
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-laiton/40" />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-ardoise text-laiton-soft shadow-float">
                <FountainEmblem className="h-5 w-6" />
              </span>
              <span className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-ardoise px-2.5 py-1 text-[11px] font-medium text-craie shadow-soft">
                L&apos;agence · 2 rue de Bazeilles
              </span>
            </div>
          )}

          {placed.map(({ property, geo }) => {
            const o = projectOffset(geo, center, zoom);
            if (!isVisible(o.x, o.y)) return null;
            const isSelected = property.id === selectedId;
            const isClosed = property.status === "vendu" || property.status === "loue";
            const isExclu = property.status === "exclusivite";

            let pill = isDark
              ? "bg-night/85 text-craie border-white/15 hover:bg-ardoise"
              : "bg-ardoise text-craie border-ardoise hover:bg-night";
            let tail = isDark ? "bg-night/85" : "bg-ardoise";
            if (isSelected) {
              pill = "bg-laiton text-night border-laiton scale-110";
              tail = "bg-laiton";
            } else if (isClosed) {
              pill = isDark
                ? "bg-night/70 text-craie/60 border-white/10"
                : "bg-white text-muted border-white";
              tail = isDark ? "bg-night/70" : "bg-white";
            }

            return (
              <button
                key={property.id}
                type="button"
                onClick={() => {
                  setPreviewClosed(false);
                  onSelect(property);
                }}
                style={{
                  left: `calc(50% + ${o.x}px)`,
                  top: `calc(50% + ${o.y}px)`,
                }}
                aria-label={`${property.title} - ${formatCompactPrice(property.price, property.transaction)}`}
                aria-pressed={isSelected}
                className={`absolute -translate-x-1/2 -translate-y-[calc(100%+6px)] ${
                  isSelected ? "z-30" : "z-10 hover:z-30"
                }`}
              >
                <span
                  className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[13px] font-semibold tabular-nums shadow-[0_8px_24px_-10px_rgba(14,23,30,0.55)] transition-all duration-200 hover:scale-105 ${pill}`}
                >
                  {isExclu && !isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-laiton" />
                  )}
                  {formatCompactPrice(property.price, property.transaction)}
                  {property.transaction === "location" && (
                    <span className="text-[11px] font-normal opacity-60">/mois</span>
                  )}
                  <span
                    className={`absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 ${tail}`}
                  />
                </span>
              </button>
            );
          })}
        </>
      )}

      <div className="absolute left-3 top-3 z-40 flex items-center gap-2 sm:left-4 sm:top-4">
        <span
          className={`hidden h-10 items-center gap-2 rounded-full px-4 text-[13px] font-medium sm:inline-flex ${
            isDark ? "glass-dark text-craie" : "glass text-ink shadow-soft"
          }`}
        >
          <MapPinned className="h-4 w-4 text-laiton" />
          {exploring
            ? "Navigation libre Google Maps"
            : properties.length === 0
              ? "Censier Immobilier · 2 rue de Bazeilles"
              : `${properties.length} ${properties.length > 1 ? "biens" : "bien"} · Paris 5e`}
        </span>
      </div>

      <div
        className={`absolute right-3 top-3 z-40 flex items-center gap-1 rounded-full p-1 sm:right-4 sm:top-4 ${
          isDark ? "glass-dark text-craie" : "glass text-ink shadow-soft"
        }`}
      >
        {!exploring && (
          <>
            <MapButton label="Dézoomer" dark={isDark} onClick={() => setZoomDelta((d) => d - 1)}>
              <Minus className="h-4 w-4" />
            </MapButton>
            <MapButton label="Zoomer" dark={isDark} onClick={() => setZoomDelta((d) => d + 1)}>
              <Plus className="h-4 w-4" />
            </MapButton>
            <MapButton label="Recentrer" dark={isDark} onClick={() => setZoomDelta(0)}>
              <LocateFixed className="h-4 w-4" />
            </MapButton>
          </>
        )}
        <button
          type="button"
          onClick={() => setExploring((v) => !v)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors ${
            exploring
              ? isDark
                ? "bg-laiton text-night"
                : "bg-ardoise text-craie"
              : isDark
                ? "hover:bg-white/10"
                : "hover:bg-white"
          }`}
        >
          <Hand className="h-4 w-4" />
          {exploring ? "Revenir aux annonces" : "Explorer"}
        </button>
      </div>

      {showPreview && selected && !exploring && !previewClosed && (
        <PreviewCard
          property={selected.property}
          minutes={walkingMinutes(AGENCY_GEO, selected.geo)}
          dark={isDark}
          onClose={() => setPreviewClosed(true)}
        />
      )}
    </div>
  );
}

function MapButton({
  children,
  label,
  onClick,
  dark,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  dark: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
        dark ? "hover:bg-white/10" : "hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}

function PreviewCard({
  property,
  minutes,
  dark,
  onClose,
}: {
  property: Property;
  minutes: number;
  dark: boolean;
  onClose: () => void;
}) {
  const isClosed = property.status === "vendu" || property.status === "loue";
  return (
    <div
      className={`absolute bottom-3 left-3 right-3 z-40 flex animate-fade-up gap-3 rounded-3xl p-2.5 pr-4 sm:bottom-4 sm:left-4 sm:right-auto sm:w-[400px] ${
        dark ? "glass-dark text-craie" : "glass text-ink shadow-float"
      }`}
    >
      <div className="relative h-[5.5rem] w-[5.5rem] shrink-0 overflow-hidden rounded-2xl sm:h-32 sm:w-32">
        <img
          src={property.images[0]}
          alt={property.title}
          className={`h-full w-full object-cover ${isClosed ? "grayscale-[40%]" : ""}`}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-xs ${dark ? "text-craie/60" : "text-muted"}`}>
            {property.quarter} · {property.reference}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'aperçu"
            className={`-mr-1.5 -mt-0.5 rounded-full p-1 ${dark ? "hover:bg-white/10" : "hover:bg-white"}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-0.5 line-clamp-1 font-display text-base leading-snug tracking-tight sm:line-clamp-2 sm:text-[17px]">
          {property.title.split(" - ")[0]}
        </p>
        <p className="mt-0.5 text-sm font-semibold tabular-nums sm:mt-1 sm:text-[15px]">
          {formatPrice(property.price, property.transaction, property.chargesIncluded)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5 sm:pt-2">
          <span
            className={`inline-flex items-center gap-1 whitespace-nowrap text-xs ${dark ? "text-craie/60" : "text-muted"}`}
          >
            <Footprints className="h-3.5 w-3.5" />
            {minutes} min<span className="hidden sm:inline">&nbsp;de l&apos;agence</span>
          </span>
          <Link
            href={`/biens/${property.slug}`}
            className={`inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-medium underline-offset-4 hover:underline ${
              dark ? "text-laiton-soft" : "text-ardoise"
            }`}
          >
            Voir le bien
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
