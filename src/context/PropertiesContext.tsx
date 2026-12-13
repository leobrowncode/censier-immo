"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { INITIAL_PROPERTIES, slugifyTitle } from "@/data/properties";
import {
  EnergyClass,
  Property,
  PropertyCategory,
  PropertyStatus,
  TransactionType,
} from "@/types/property";

const STORAGE_KEY = "censier_immobilier_demo_properties_v1";

export interface NewPropertyInput {
  title: string;
  transaction: TransactionType;
  category: PropertyCategory;
  propertyType: string;
  status: PropertyStatus;
  price: number;
  surface: number;
  rooms: number;
  bedrooms?: number;
  floor: string;
  quarter: string;
  streetHint: string;
  metro: string;
  dpe: EnergyClass;
  ges: EnergyClass;
  image: string;
  description: string;
  features: string[];
}

interface PropertiesContextValue {
  properties: Property[];
  addProperty: (input: NewPropertyInput) => Property;
  updatePrice: (id: string, price: number) => void;
  updateStatus: (id: string, status: PropertyStatus) => void;
  deleteProperty: (id: string) => void;
  resetProperties: () => void;
  getBySlug: (slug: string) => Property | undefined;
}

const PropertiesContext = createContext<PropertiesContextValue | null>(null);

const DPE_MIDPOINTS: Record<EnergyClass, number> = {
  A: 55,
  B: 92,
  C: 145,
  D: 210,
  E: 285,
  F: 370,
  G: 455,
};

const GES_MIDPOINTS: Record<EnergyClass, number> = {
  A: 4,
  B: 9,
  C: 21,
  D: 38,
  E: 58,
  F: 82,
  G: 112,
};

const QUARTER_COORDS: Record<string, { x: number; y: number }> = {
  "Rue Mouffetard": { x: 48, y: 57 },
  "Censier-Daubenton": { x: 58, y: 56 },
  "Place Monge": { x: 56, y: 40 },
  "Jardin des Plantes": { x: 74, y: 45 },
  "Rue Claude Bernard": { x: 41, y: 66 },
  "Port-Royal": { x: 27, y: 74 },
  Gobelins: { x: 54, y: 81 },
  Panthéon: { x: 35, y: 34 },
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: Property[] = INITIAL_PROPERTIES;

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getSnapshot(): Property[] {
  if (typeof window === "undefined") return INITIAL_PROPERTIES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = INITIAL_PROPERTIES;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Property[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      cachedParsed = parsed;
      return cachedParsed;
    }
  } catch {
    // Retour aux annonces initiales en cas d'erreur de lecture
  }
  cachedParsed = INITIAL_PROPERTIES;
  return cachedParsed;
}

function getServerSnapshot(): Property[] {
  return INITIAL_PROPERTIES;
}

function writeStore(next: Property[]) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedParsed = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignorer les erreurs de quota
  }
  emitChange();
}

export function PropertiesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const properties = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addProperty = useCallback(
    (input: NewPropertyInput): Property => {
      const current = getSnapshot();
      const nextNum = 510 + current.length;
      const newProp: Property = {
        id: `prop-${Date.now()}`,
        slug: slugifyTitle(input.title),
        reference: `CI-${nextNum}`,
        title: input.title.trim(),
        transaction: input.transaction,
        category: input.category,
        propertyType: input.propertyType,
        status: input.status,
        price: input.price,
        chargesIncluded: input.transaction === "location",
        surface: input.surface,
        rooms: input.rooms,
        bedrooms: input.bedrooms,
        floor: input.floor.trim() || "Étage courant",
        quarter: input.quarter,
        streetHint: input.streetHint.trim() || `${input.quarter}, 75005 Paris`,
        metro: input.metro.trim() || "Censier-Daubenton (L7)",
        dpe: input.dpe,
        dpeValue: DPE_MIDPOINTS[input.dpe],
        ges: input.ges,
        gesValue: GES_MIDPOINTS[input.ges],
        featured: true,
        createdAt: new Date().toISOString().slice(0, 10),
        images: [input.image || "/images/biens/paris-haussmann-salon.jpg"],
        features:
          input.features.length > 0
            ? input.features
            : ["Paris 5e", "Mandat Censier Immobilier"],
        description:
          input.description.trim() ||
          "Bien sélectionné par Censier Immobilier au coeur du 5e arrondissement de Paris.",
        coordinates: QUARTER_COORDS[input.quarter] || { x: 52, y: 55 },
      };
      writeStore([newProp, ...current]);
      return newProp;
    },
    []
  );

  const updatePrice = useCallback((id: string, price: number) => {
    const current = getSnapshot();
    writeStore(
      current.map((item) => (item.id === id ? { ...item, price } : item))
    );
  }, []);

  const updateStatus = useCallback((id: string, status: PropertyStatus) => {
    const current = getSnapshot();
    writeStore(
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );
  }, []);

  const deleteProperty = useCallback((id: string) => {
    const current = getSnapshot();
    writeStore(current.filter((item) => item.id !== id));
  }, []);

  const resetProperties = useCallback(() => {
    cachedRaw = null;
    cachedParsed = INITIAL_PROPERTIES;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignorer
    }
    emitChange();
  }, []);

  const getBySlug = useCallback(
    (slug: string) => properties.find((item) => item.slug === slug),
    [properties]
  );

  return (
    <PropertiesContext.Provider
      value={{
        properties,
        addProperty,
        updatePrice,
        updateStatus,
        deleteProperty,
        resetProperties,
        getBySlug,
      }}
    >
      {children}
    </PropertiesContext.Provider>
  );
}

export function useProperties() {
  const ctx = useContext(PropertiesContext);
  if (!ctx) {
    throw new Error("useProperties doit être utilisé dans PropertiesProvider");
  }
  return ctx;
}
