"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useState,
  useSyncExternalStore,
} from "react";
import { INITIAL_PROPERTIES, slugifyTitle } from "@/data/properties";
import {
  EnergyClass,
  Lead,
  LeadKind,
  LeadStatus,
  Property,
  PropertyCategory,
  PropertyStatus,
  TransactionType,
} from "@/types/property";

const STORAGE_KEY = "censier_immobilier_demo_state_v2";

interface PersistedState {
  properties: Property[];
  favorites: string[];
  compareIds: string[];
  leads: Lead[];
}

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

export interface NewLeadInput {
  kind: LeadKind;
  name: string;
  phone: string;
  email: string;
  subject: string;
  propertyRef?: string;
  propertyTitle?: string;
  details?: string;
}

interface PropertiesContextValue {
  properties: Property[];
  favorites: string[];
  compareIds: string[];
  leads: Lead[];
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  favoritesOpen: boolean;
  setFavoritesOpen: (open: boolean) => void;
  addProperty: (input: NewPropertyInput) => Property;
  updatePrice: (id: string, price: number) => void;
  updateStatus: (id: string, status: PropertyStatus) => void;
  deleteProperty: (id: string) => void;
  toggleFavorite: (id: string) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  addLead: (input: NewLeadInput) => Lead;
  updateLeadStatus: (id: string, status: LeadStatus) => void;
  resetProperties: () => void;
  getBySlug: (slug: string) => Property | undefined;
}

const PropertiesContext = createContext<PropertiesContextValue | null>(null);

const INITIAL_LEADS: Lead[] = [
  {
    id: "lead-101",
    kind: "visite",
    status: "nouveau",
    name: "Sophie Delamare",
    phone: "06 72 18 44 09",
    email: "s.delamare@exemple.fr",
    subject: "En semaine (14h - 19h)",
    propertyRef: "CI-501",
    propertyTitle: "Appartement haussmannien - Rue Mouffetard",
    details: "Financement validé, disponible dès jeudi après-midi.",
    createdAt: "2026-12-15 16:40",
  },
  {
    id: "lead-102",
    kind: "estimation",
    status: "rappele",
    name: "Henri-Paul Vasseur",
    phone: "06 14 90 32 51",
    email: "hp.vasseur@exemple.fr",
    subject: "Appartement - 94 m² - Place Monge",
    details: "4 pièces, 3e étage avec ascenseur, bon état général.",
    createdAt: "2026-12-15 11:15",
  },
  {
    id: "lead-103",
    kind: "contact",
    status: "planifie",
    name: "Cabinet Atelier Bazeilles",
    phone: "01 43 22 19 80",
    email: "direction@atelier-bazeilles.fr",
    subject: "Locaux commerciaux",
    propertyRef: "CI-508",
    propertyTitle: "Boutique avec vitrine - Bas Mouffetard",
    details: "Recherche bail 3/6/9 pour showroom architecture.",
    createdAt: "2026-12-14 17:25",
  },
];

const DEFAULT_STATE: PersistedState = {
  properties: INITIAL_PROPERTIES,
  favorites: [],
  compareIds: [],
  leads: INITIAL_LEADS,
};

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
let cachedParsed: PersistedState = DEFAULT_STATE;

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

function getSnapshot(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_STATE;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    cachedParsed = {
      properties:
        Array.isArray(parsed.properties) && parsed.properties.length > 0
          ? parsed.properties
          : INITIAL_PROPERTIES,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      compareIds: Array.isArray(parsed.compareIds)
        ? parsed.compareIds.slice(0, 3)
        : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : INITIAL_LEADS,
    };
    return cachedParsed;
  } catch {
    cachedParsed = DEFAULT_STATE;
    return cachedParsed;
  }
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_STATE;
}

function writeStore(next: PersistedState) {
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

function formatNowFrench(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PropertiesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [compareOpen, setCompareOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  const addProperty = useCallback((input: NewPropertyInput): Property => {
    const current = getSnapshot();
    const nextNum = 510 + current.properties.length;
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
    writeStore({ ...current, properties: [newProp, ...current.properties] });
    return newProp;
  }, []);

  const updatePrice = useCallback((id: string, price: number) => {
    const current = getSnapshot();
    writeStore({
      ...current,
      properties: current.properties.map((item) =>
        item.id === id ? { ...item, price } : item
      ),
    });
  }, []);

  const updateStatus = useCallback((id: string, status: PropertyStatus) => {
    const current = getSnapshot();
    writeStore({
      ...current,
      properties: current.properties.map((item) =>
        item.id === id ? { ...item, status } : item
      ),
    });
  }, []);

  const deleteProperty = useCallback((id: string) => {
    const current = getSnapshot();
    writeStore({
      ...current,
      properties: current.properties.filter((item) => item.id !== id),
      favorites: current.favorites.filter((fid) => fid !== id),
      compareIds: current.compareIds.filter((cid) => cid !== id),
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    const current = getSnapshot();
    const exists = current.favorites.includes(id);
    writeStore({
      ...current,
      favorites: exists
        ? current.favorites.filter((fid) => fid !== id)
        : [id, ...current.favorites],
    });
  }, []);

  const toggleCompare = useCallback((id: string) => {
    const current = getSnapshot();
    const exists = current.compareIds.includes(id);
    if (exists) {
      writeStore({
        ...current,
        compareIds: current.compareIds.filter((cid) => cid !== id),
      });
      return;
    }
    const next = [...current.compareIds, id].slice(-3);
    writeStore({ ...current, compareIds: next });
  }, []);

  const clearCompare = useCallback(() => {
    const current = getSnapshot();
    writeStore({ ...current, compareIds: [] });
  }, []);

  const addLead = useCallback((input: NewLeadInput): Lead => {
    const current = getSnapshot();
    const lead: Lead = {
      id: `lead-${Date.now()}`,
      kind: input.kind,
      status: "nouveau",
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      subject: input.subject.trim(),
      propertyRef: input.propertyRef,
      propertyTitle: input.propertyTitle,
      details: input.details?.trim(),
      createdAt: formatNowFrench(),
    };
    writeStore({ ...current, leads: [lead, ...current.leads] });
    return lead;
  }, []);

  const updateLeadStatus = useCallback((id: string, status: LeadStatus) => {
    const current = getSnapshot();
    writeStore({
      ...current,
      leads: current.leads.map((l) => (l.id === id ? { ...l, status } : l)),
    });
  }, []);

  const resetProperties = useCallback(() => {
    cachedRaw = null;
    cachedParsed = DEFAULT_STATE;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignorer
    }
    emitChange();
  }, []);

  const getBySlug = useCallback(
    (slug: string) => state.properties.find((item) => item.slug === slug),
    [state.properties]
  );

  return (
    <PropertiesContext.Provider
      value={{
        properties: state.properties,
        favorites: state.favorites,
        compareIds: state.compareIds,
        leads: state.leads,
        compareOpen,
        setCompareOpen,
        favoritesOpen,
        setFavoritesOpen,
        addProperty,
        updatePrice,
        updateStatus,
        deleteProperty,
        toggleFavorite,
        toggleCompare,
        clearCompare,
        addLead,
        updateLeadStatus,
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
