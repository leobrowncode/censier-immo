import React from "react";

interface Paris5MapProps {
  highlight?: {
    x: number;
    y: number;
    label: string;
  };
  showAgency?: boolean;
}

export function Paris5Map({ highlight, showAgency = true }: Paris5MapProps) {
  return (
    <div className="relative overflow-hidden border border-[#1B2A36]/13 bg-[#F3EFE6]">
      <svg
        viewBox="0 0 400 250"
        className="h-auto w-full block"
        role="img"
        aria-label="Plan schématique du 5e arrondissement de Paris"
      >
        {/* Fond pierre parisienne */}
        <rect width="400" height="250" fill="#F3EFE6" />

        {/* La Seine (nord-est) */}
        <path
          d="M0 24 C 110 18, 230 34, 400 58 L 400 0 L 0 0 Z"
          fill="#DDE5EA"
        />
        <path
          d="M0 24 C 110 18, 230 34, 400 58"
          fill="none"
          stroke="#1B2A36"
          strokeOpacity="0.2"
          strokeWidth="1"
        />

        {/* Jardin des Plantes */}
        <polygon
          points="265,68 355,82 342,146 254,132"
          fill="#DCE4D7"
          stroke="#1B2A36"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <text
          x="304"
          y="110"
          textAnchor="middle"
          fill="#354A3E"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.06em"
        >
          JARDIN DES PLANTES
        </text>

        {/* Axes principaux Paris 5e */}
        <g stroke="#1B2A36" strokeOpacity="0.2" strokeWidth="1.2" fill="none">
          {/* Boulevard Saint-Germain */}
          <path d="M18 46 Q 130 56 265 68" />
          {/* Rue Monge */}
          <path d="M200 54 L 222 104 L 228 168 L 218 228" strokeWidth="1.6" />
          {/* Rue Mouffetard */}
          <path d="M174 88 L 194 148 L 206 196" strokeWidth="1.5" />
          {/* Rue Censier / Rue de Bazeilles */}
          <path d="M182 146 L 265 140" strokeWidth="1.4" />
          {/* Rue Claude Bernard */}
          <path d="M90 176 L 226 154" />
          {/* Boulevard de Port-Royal */}
          <path d="M36 184 L 218 206" strokeWidth="1.6" />
          {/* Avenue des Gobelins */}
          <path d="M218 206 L 222 248" strokeWidth="1.8" />
        </g>

        {/* Repères de quartier */}
        <g
          fill="#55626E"
          fontSize="8"
          fontFamily="var(--font-sans)"
          letterSpacing="0.04em"
        >
          <text x="112" y="80">
            Panthéon
          </text>
          <text x="196" y="95">
            Place Monge
          </text>
          <text x="102" y="138">
            Rue Mouffetard
          </text>
          <text x="64" y="198">
            Port-Royal
          </text>
          <text x="232" y="232">
            Gobelins
          </text>
        </g>

        {/* Station Métro Censier-Daubenton */}
        <g transform="translate(230, 146)">
          <circle r="5" fill="#FAF8F4" stroke="#1B2A36" strokeWidth="1.2" />
          <text
            y="2.6"
            textAnchor="middle"
            fontSize="6.5"
            fontWeight="600"
            fill="#1B2A36"
            fontFamily="var(--font-sans)"
          >
            M
          </text>
          <text
            x="9"
            y="3"
            fontSize="7.5"
            fill="#1B2A36"
            fontFamily="var(--font-sans)"
          >
            Censier-Daubenton (L7)
          </text>
        </g>

        {/* Agence 2 rue de Bazeilles */}
        {showAgency && (
          <g transform="translate(210, 152)">
            <circle r="6" fill="#1B2A36" />
            <circle r="2.2" fill="#D6BC88" />
            <rect
              x="-74"
              y="10"
              width="148"
              height="18"
              rx="1"
              fill="#1B2A36"
            />
            <text
              x="0"
              y="22"
              textAnchor="middle"
              fill="#FAF8F4"
              fontSize="7.5"
              fontFamily="var(--font-sans)"
            >
              Agence - 2 rue de Bazeilles
            </text>
          </g>
        )}

        {/* Position du bien */}
        {highlight && (
          <g
            transform={`translate(${(highlight.x / 100) * 400}, ${(highlight.y / 100) * 250})`}
          >
            <circle r="13" fill="#B8965A" fillOpacity="0.22" />
            <circle
              r="6"
              fill="#B8965A"
              stroke="#14202A"
              strokeWidth="1.5"
            />
            <rect
              x="-52"
              y="-28"
              width="104"
              height="17"
              rx="1"
              fill="#FAF8F4"
              stroke="#1B2A36"
              strokeOpacity="0.3"
            />
            <text
              x="0"
              y="-17"
              textAnchor="middle"
              fill="#16212B"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              {highlight.label}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
