"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

export function DemoBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="bg-night text-craie/75">
      <div className="mx-auto flex max-w-[1400px] items-center justify-center gap-3 px-4 py-2 text-[13px]">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-laiton" />
        <span className="sm:hidden">Démo · annonces fictives</span>
        <span className="hidden sm:inline">
          Maquette de démonstration. Coordonnées réelles, annonces fictives modifiables
          depuis l&apos;Espace agence.
        </span>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Fermer le bandeau"
          className="ml-1 rounded-full p-1 text-craie/50 transition-colors hover:bg-white/10 hover:text-craie"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
