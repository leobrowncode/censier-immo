"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { InfoTip } from "./InfoTip";

export function DemoBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="bg-[#14202A] text-[#FAF8F4]/85 border-b border-[#FAF8F4]/12">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs tracking-wide">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C9AA71]" />
          <span>Aperçu de démonstration - Annonces fictives</span>
          <InfoTip
            tone="light"
            align="left"
            text="Maquette de présentation réalisée pour Censier Immobilier. Les coordonnées de l'agence sont réelles ; les annonces présentées sont des exemples de démonstration modifiables depuis l'Espace agence."
          />
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Fermer le bandeau"
          className="rounded p-0.5 text-[#FAF8F4]/60 transition-colors hover:text-[#FAF8F4]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
