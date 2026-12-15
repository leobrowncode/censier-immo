"use client";

import React from "react";
import { Property } from "@/types/property";
import { formatCompactPrice } from "@/lib/finance";

interface Paris5InteractiveMapProps {
  properties: Property[];
  selectedId: string | null;
  onSelect: (property: Property) => void;
  tone?: "light" | "dark";
}

export function Paris5InteractiveMap({
  properties,
  selectedId,
  onSelect,
  tone = "light",
}: Paris5InteractiveMapProps) {
  const isDark = tone === "dark";

  const bg = isDark ? "#111B24" : "#F3EFE6";
  const seine = isDark ? "#192B3A" : "#DCE5EC";
  const park = isDark ? "#1B2F28" : "#DCE4D7";
  const parkText = isDark ? "#7EA691" : "#354A3E";
  const road = isDark ? "#FAF8F4" : "#1B2A36";
  const roadOpacity = isDark ? 0.14 : 0.2;
  const labelColor = isDark ? "#8A9AA8" : "#55626E";

  return (
    <div
      className={`relative overflow-hidden border ${
        isDark
          ? "border-[#FAF8F4]/12 bg-[#111B24]"
          : "border-[#1B2A36]/15 bg-[#F3EFE6]"
      }`}
    >
      <div className="relative aspect-[16/10] w-full select-none">
        <svg
          viewBox="0 0 800 500"
          className="h-full w-full block"
          role="img"
          aria-label="Carte interactive des biens dans le 5e arrondissement de Paris"
        >
          <rect width="800" height="500" fill={bg} />

          {/* Quadrillage discret cartographique */}
          <g stroke={road} strokeOpacity={isDark ? 0.04 : 0.05} strokeWidth="1">
            {[100, 200, 300, 400, 500, 600, 700].map((x) => (
              <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={500} />
            ))}
            {[100, 200, 300, 400].map((y) => (
              <line key={`hy-${y}`} x1={0} y1={y} x2={800} y2={y} />
            ))}
          </g>

          {/* La Seine */}
          <path
            d="M0 48 C 220 36, 460 68, 800 116 L 800 0 L 0 0 Z"
            fill={seine}
          />
          <path
            d="M0 48 C 220 36, 460 68, 800 116"
            fill="none"
            stroke={road}
            strokeOpacity={roadOpacity}
            strokeWidth="1.5"
          />
          <text
            x="160"
            y="26"
            fill={labelColor}
            fontSize="11"
            fontFamily="var(--font-mono)"
            letterSpacing="0.2em"
          >
            LA SEINE
          </text>

          {/* Jardin des Plantes */}
          <polygon
            points="530,136 710,164 684,292 508,264"
            fill={park}
            stroke={road}
            strokeOpacity={roadOpacity}
            strokeWidth="1.2"
          />
          <text
            x="608"
            y="218"
            textAnchor="middle"
            fill={parkText}
            fontSize="12"
            fontFamily="var(--font-sans)"
            fontWeight="500"
            letterSpacing="0.1em"
          >
            JARDIN DES PLANTES
          </text>

          {/* Arènes de Lutèce */}
          <ellipse
            cx="470"
            cy="152"
            rx="24"
            ry="15"
            fill={park}
            stroke={road}
            strokeOpacity={roadOpacity}
            strokeWidth="1"
          />

          {/* Grands axes Paris 5e */}
          <g
            stroke={road}
            strokeOpacity={roadOpacity}
            strokeWidth="2.2"
            fill="none"
          >
            {/* Bd Saint-Germain */}
            <path d="M36 92 Q 260 112 530 136" strokeWidth="3" />
            {/* Rue Monge */}
            <path d="M400 108 L 444 208 L 456 336 L 436 456" strokeWidth="3" />
            {/* Rue Mouffetard */}
            <path d="M348 176 L 388 296 L 412 392" strokeWidth="2.6" />
            {/* Rue Censier / Rue de Bazeilles */}
            <path d="M364 292 L 530 280" strokeWidth="2.4" />
            {/* Rue Claude Bernard */}
            <path d="M180 352 L 452 308" strokeWidth="2.2" />
            {/* Bd de Port-Royal */}
            <path d="M72 368 L 436 412" strokeWidth="3" />
            {/* Av des Gobelins */}
            <path d="M436 412 L 444 496" strokeWidth="3.2" />
            {/* Rue Saint-Jacques */}
            <path d="M220 76 L 238 250 L 210 460" strokeWidth="2" />
          </g>

          {/* Repères quartiers */}
          <g
            fill={labelColor}
            fontSize="12"
            fontFamily="var(--font-sans)"
            letterSpacing="0.06em"
          >
            <text x="242" y="160">
              Panthéon
            </text>
            <text x="372" y="192">
              Place Monge
            </text>
            <text x="236" y="274">
              Rue Mouffetard
            </text>
            <text x="112" y="396">
              Port-Royal
            </text>
            <text x="462" y="458">
              Gobelins
            </text>
          </g>

          {/* Stations de métro */}
          {[
            { x: 462, y: 292, label: "Censier-Daubenton L7" },
            { x: 444, y: 204, label: "Place Monge L7" },
            { x: 522, y: 146, label: "Jussieu L7/L10" },
            { x: 438, y: 422, label: "Les Gobelins L7" },
          ].map((m) => (
            <g key={m.label} transform={`translate(${m.x}, ${m.y})`}>
              <circle
                r="7"
                fill={isDark ? "#1B2A36" : "#FAF8F4"}
                stroke={isDark ? "#C9AA71" : "#1B2A36"}
                strokeWidth="1.4"
              />
              <text
                y="3"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill={isDark ? "#FAF8F4" : "#1B2A36"}
                fontFamily="var(--font-mono)"
              >
                M
              </text>
            </g>
          ))}

          {/* Agence 2 rue de Bazeilles */}
          <g transform="translate(422, 304)">
            <circle r="10" fill="#B8965A" fillOpacity="0.22" />
            <circle
              r="5.5"
              fill="#1B2A36"
              stroke="#D6BC88"
              strokeWidth="2"
            />
            <line
              x1="6"
              y1="10"
              x2="40"
              y2="36"
              stroke="#B8965A"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            <rect
              x="40"
              y="26"
              width="136"
              height="20"
              rx="2"
              fill={isDark ? "#FAF8F4" : "#1B2A36"}
            />
            <text
              x="108"
              y="39"
              textAnchor="middle"
              fill={isDark ? "#14202A" : "#FAF8F4"}
              fontSize="9.5"
              fontWeight="500"
              fontFamily="var(--font-mono)"
            >
              Agence - 2 rue Bazeilles
            </text>
          </g>
        </svg>

        {/* Bulles prix interactives positionnées en pourcentage */}
        {properties.map((prop) => {
          const isSelected = prop.id === selectedId;
          const isClosed = prop.status === "vendu" || prop.status === "loue";
          const isExclu = prop.status === "exclusivite";

          let pillClass =
            "bg-[#1B2A36] text-[#FAF8F4] border-[#FAF8F4]/30 hover:bg-[#253847]";
          if (isSelected) {
            pillClass =
              "bg-[#B8965A] text-[#14202A] border-[#14202A] scale-110 z-30 shadow-lg";
          } else if (isClosed) {
            pillClass =
              "bg-[#55626E]/85 text-[#FAF8F4]/90 border-[#FAF8F4]/20 z-10";
          } else if (isExclu) {
            pillClass = isDark
              ? "bg-[#FAF8F4] text-[#14202A] border-[#B8965A] z-20"
              : "bg-[#14202A] text-[#D6BC88] border-[#C9AA71] z-20";
          } else if (isDark) {
            pillClass =
              "bg-[#253847] text-[#FAF8F4] border-[#FAF8F4]/25 hover:border-[#C9AA71] z-10";
          }

          return (
            <button
              key={prop.id}
              type="button"
              onClick={() => onSelect(prop)}
              style={{
                left: `${prop.coordinates.x}%`,
                top: `${prop.coordinates.y}%`,
              }}
              aria-label={`${prop.title} - ${formatCompactPrice(prop.price, prop.transaction)}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 border px-2.5 py-1 font-mono text-[11px] font-medium tracking-tight transition-all duration-150 ${pillClass}`}
            >
              <span>{formatCompactPrice(prop.price, prop.transaction)}</span>
            </button>
          );
        })}

        {/* Légende compacte */}
        <div
          className={`absolute bottom-3 left-3 flex flex-wrap items-center gap-3 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider ${
            isDark
              ? "border-[#FAF8F4]/12 bg-[#14202A]/90 text-[#FAF8F4]/75"
              : "border-[#1B2A36]/15 bg-[#FAF8F4]/95 text-[#55626E]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 bg-[#1B2A36] border border-[#FAF8F4]/30" />
            Disponible
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 bg-[#B8965A]" />
            Sélection / Exclusivité
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 bg-[#55626E]" />
            Vendu / Loué
          </span>
        </div>
      </div>
    </div>
  );
}
