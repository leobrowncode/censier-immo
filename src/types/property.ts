export type TransactionType = "vente" | "location";

export type PropertyCategory = "habitation" | "commercial";

export type PropertyStatus =
  | "disponible"
  | "exclusivite"
  | "sous-offre"
  | "vendu"
  | "loue";

export type EnergyClass = "A" | "B" | "C" | "D" | "E" | "F" | "G";

export interface Property {
  id: string;
  slug: string;
  reference: string;
  title: string;
  transaction: TransactionType;
  category: PropertyCategory;
  propertyType: string;
  status: PropertyStatus;
  price: number;
  chargesIncluded?: boolean;
  monthlyCharges?: number;
  surface: number;
  rooms: number;
  bedrooms?: number;
  floor: string;
  quarter: string;
  streetHint: string;
  metro: string;
  dpe: EnergyClass;
  dpeValue: number;
  ges: EnergyClass;
  gesValue: number;
  featured: boolean;
  createdAt: string;
  images: string[];
  features: string[];
  description: string;
  coordinates: {
    x: number;
    y: number;
  };
}

export type LeadKind = "visite" | "estimation" | "contact";
export type LeadStatus = "nouveau" | "rappele" | "planifie";

export interface Lead {
  id: string;
  kind: LeadKind;
  status: LeadStatus;
  name: string;
  phone: string;
  email: string;
  subject: string;
  propertyRef?: string;
  propertyTitle?: string;
  details?: string;
  createdAt: string;
}

export const PARIS_5_QUARTERS = [
  "Rue Mouffetard",
  "Censier-Daubenton",
  "Place Monge",
  "Jardin des Plantes",
  "Rue Claude Bernard",
  "Port-Royal",
  "Gobelins",
  "Panthéon",
] as const;

export const PARIS_5_AREAS = [
  {
    quarter: "Rue Mouffetard",
    metro: "Place Monge (L7)",
    image: "/images/biens/paris5-mouffetard.jpg",
  },
  {
    quarter: "Jardin des Plantes",
    metro: "Jussieu (L7, L10)",
    image: "/images/biens/living-2.jpg",
  },
  {
    quarter: "Censier-Daubenton",
    metro: "Censier-Daubenton (L7)",
    image: "/images/biens/studio-1.jpg",
  },
  {
    quarter: "Place Monge",
    metro: "Place Monge (L7)",
    image: "/images/biens/apt-bright.jpg",
  },
  {
    quarter: "Port-Royal",
    metro: "Port-Royal (RER B)",
    image: "/images/biens/paris-studio-2.jpg",
  },
  {
    quarter: "Rue Claude Bernard",
    metro: "Censier-Daubenton (L7)",
    image: "/images/biens/apt-classic.jpg",
  },
] as const;

export const IMAGE_PRESETS = [
  {
    label: "Salon haussmannien bleu ardoise",
    url: "/images/biens/paris-haussmann-salon.jpg",
  },
  {
    label: "Parquet point de Hongrie",
    url: "/images/biens/paris-salon-classic.jpg",
  },
  {
    label: "Séjour lumineux parquet chêne",
    url: "/images/biens/apt-bright.jpg",
  },
  {
    label: "Salon d'angle ensoleillé",
    url: "/images/biens/living-2.jpg",
  },
  {
    label: "Salle à manger avec cheminée",
    url: "/images/biens/paris-dining.jpg",
  },
  {
    label: "Duplex brique et bibliothèque",
    url: "/images/biens/paris-studio-2.jpg",
  },
  {
    label: "Studio lumineux sur cour",
    url: "/images/biens/studio-1.jpg",
  },
  {
    label: "Boutique commerce de détail",
    url: "/images/biens/commerce-1.jpg",
  },
  {
    label: "Local commercial mezzanine",
    url: "/images/biens/commerce-2.jpg",
  },
] as const;
