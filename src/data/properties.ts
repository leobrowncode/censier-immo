import { Property } from "@/types/property";

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: "prop-501",
    slug: "haussmannien-rue-mouffetard",
    reference: "CI-501",
    title: "Appartement haussmannien - Rue Mouffetard",
    transaction: "vente",
    category: "habitation",
    propertyType: "Appartement",
    status: "exclusivite",
    price: 1180000,
    surface: 88,
    rooms: 4,
    bedrooms: 2,
    floor: "4e étage avec ascenseur",
    quarter: "Rue Mouffetard",
    streetHint: "Haut de la rue Mouffetard, 75005 Paris",
    metro: "Place Monge / Censier-Daubenton (L7)",
    dpe: "C",
    dpeValue: 142,
    ges: "C",
    gesValue: 22,
    featured: true,
    createdAt: "2026-12-10",
    images: [
      "/images/biens/paris-haussmann-salon.jpg",
      "/images/biens/paris-dining.jpg",
      "/images/biens/kitchen-1.jpg",
      "/images/biens/paris-chambre.jpg",
    ],
    features: [
      "Parquet point de Hongrie",
      "Cheminées en marbre",
      "Hauteur sous plafond 3,05 m",
      "Double séjour sur rue",
      "Cave voûtée",
      "Gardien",
    ],
    description:
      "Au quatrième étage d'un immeuble pierre de taille fin XIXe, appartement de réception aux volumes préservés. Entrée en étoile desservant un double séjour exposé sud-ouest, une cuisine dînatoire équipée, deux chambres au calme sur cour et une salle d'eau en marbre.",
    coordinates: { x: 46, y: 55 },
  },
  {
    id: "prop-502",
    slug: "familial-jardin-des-plantes",
    reference: "CI-502",
    title: "Appartement familial - Jardin des Plantes",
    transaction: "vente",
    category: "habitation",
    propertyType: "Appartement",
    status: "disponible",
    price: 1490000,
    surface: 112,
    rooms: 5,
    bedrooms: 3,
    floor: "3e étage avec ascenseur",
    quarter: "Jardin des Plantes",
    streetHint: "Rue Cuvier / Face au Jardin des Plantes, 75005 Paris",
    metro: "Jussieu (L7, L10) / Censier-Daubenton (L7)",
    dpe: "D",
    dpeValue: 196,
    ges: "C",
    gesValue: 28,
    featured: true,
    createdAt: "2026-12-08",
    images: [
      "/images/biens/living-2.jpg",
      "/images/biens/paris-atelier.jpg",
      "/images/biens/paris-chambre-2.jpg",
      "/images/biens/bath-1.jpg",
    ],
    features: [
      "Vue dégagée sur verdure",
      "Trois vraies chambres",
      "Plan traversant est-ouest",
      "Balcon filant",
      "Local vélos",
      "Cave saine",
    ],
    description:
      "À deux pas des grilles du Jardin des Plantes, grand cinq-pièces traversant baigné de lumière. Séjour d'angle, salle à manger attenante, cuisine aménagée, suite parentale avec salle de bains et deux chambres d'enfants sur cour arborée.",
    coordinates: { x: 75, y: 44 },
  },
  {
    id: "prop-503",
    slug: "duplex-atelier-port-royal",
    reference: "CI-503",
    title: "Duplex esprit atelier - Port-Royal",
    transaction: "vente",
    category: "habitation",
    propertyType: "Duplex",
    status: "exclusivite",
    price: 965000,
    surface: 76,
    rooms: 3,
    bedrooms: 2,
    floor: "5e et 6e étages",
    quarter: "Port-Royal",
    streetHint: "Boulevard de Port-Royal, 75005 Paris",
    metro: "Port-Royal (RER B) / Les Gobelins (L7)",
    dpe: "C",
    dpeValue: 135,
    ges: "B",
    gesValue: 9,
    featured: true,
    createdAt: "2026-12-06",
    images: [
      "/images/biens/paris-studio-2.jpg",
      "/images/biens/haussmann-2.jpg",
      "/images/biens/paris-chambre.jpg",
      "/images/biens/kitchen-1.jpg",
    ],
    features: [
      "Derniers étages",
      "Grande verrière atelier",
      "Double exposition",
      "Bibliothèque sur mesure",
      "Climatisation réversible",
      "Calme absolu",
    ],
    description:
      "En derniers étages sur cour végétalisée, duplex d'architecte réunissant le charme de la brique et une hauteur de verrière remarquable. Pièce de vie de 38 m² avec cuisine ouverte, deux chambres à l'étage et nombreux rangements intégrés.",
    coordinates: { x: 26, y: 74 },
  },
  {
    id: "prop-504",
    slug: "deux-pieces-place-monge",
    reference: "CI-504",
    title: "Deux-pièces sur parquet - Place Monge",
    transaction: "vente",
    category: "habitation",
    propertyType: "Appartement",
    status: "disponible",
    price: 585000,
    surface: 46,
    rooms: 2,
    bedrooms: 1,
    floor: "2e étage",
    quarter: "Place Monge",
    streetHint: "Rue Monge, proximité marché, 75005 Paris",
    metro: "Place Monge (L7)",
    dpe: "D",
    dpeValue: 214,
    ges: "D",
    gesValue: 38,
    featured: true,
    createdAt: "2026-12-04",
    images: [
      "/images/biens/apt-bright.jpg",
      "/images/biens/paris-salon-classic.jpg",
      "/images/biens/bath-1.jpg",
    ],
    features: [
      "Parquet chêne massif",
      "Fenêtres double vitrage",
      "Cuisine séparée",
      "Copropriété ravalée",
      "Pied-à-terre idéal",
    ],
    description:
      "À quelques mètres du marché de la Place Monge et des Arènes de Lutèce, deux-pièces au plan optimisé sans perte d'espace. Séjour lumineux sur parquet en chevrons, chambre spacieuse sur cour, cuisine indépendante et salle d'eau rénovée.",
    coordinates: { x: 56, y: 39 },
  },
  {
    id: "prop-505",
    slug: "studio-censier-daubenton",
    reference: "CI-505",
    title: "Studio rénové au calme - Censier-Daubenton",
    transaction: "location",
    category: "habitation",
    propertyType: "Studio",
    status: "disponible",
    price: 1190,
    chargesIncluded: true,
    monthlyCharges: 95,
    surface: 26,
    rooms: 1,
    bedrooms: 0,
    floor: "3e étage sur cour",
    quarter: "Censier-Daubenton",
    streetHint: "Rue Censier, 75005 Paris",
    metro: "Censier-Daubenton (L7)",
    dpe: "C",
    dpeValue: 158,
    ges: "B",
    gesValue: 7,
    featured: true,
    createdAt: "2026-12-11",
    images: [
      "/images/biens/studio-1.jpg",
      "/images/biens/bath-1.jpg",
      "/images/biens/apt-classic.jpg",
    ],
    features: [
      "Refait à neuf",
      "Cuisine équipée",
      "Exposition ouest",
      "Digicode et interphone",
      "Proche Sorbonne Nouvelle",
    ],
    description:
      "Au coeur du quartier Censier-Daubenton, studio intégralement rénové donnant sur une cour claire et calme. Pièce principale lumineuse avec coin cuisine aménagé, rangements intégrés et salle d'eau contemporaine.",
    coordinates: { x: 59, y: 58 },
  },
  {
    id: "prop-506",
    slug: "trois-pieces-claude-bernard",
    reference: "CI-506",
    title: "Trois-pièces de caractère - Rue Claude Bernard",
    transaction: "location",
    category: "habitation",
    propertyType: "Appartement",
    status: "disponible",
    price: 2450,
    chargesIncluded: true,
    monthlyCharges: 180,
    surface: 68,
    rooms: 3,
    bedrooms: 2,
    floor: "4e étage avec ascenseur",
    quarter: "Rue Claude Bernard",
    streetHint: "Rue Claude Bernard, 75005 Paris",
    metro: "Censier-Daubenton (L7) / Port-Royal (RER B)",
    dpe: "D",
    dpeValue: 205,
    ges: "D",
    gesValue: 34,
    featured: false,
    createdAt: "2026-12-03",
    images: [
      "/images/biens/apt-classic.jpg",
      "/images/biens/paris-chambre-2.jpg",
      "/images/biens/kitchen-1.jpg",
    ],
    features: [
      "Bibliothèques intégrées",
      "Chauffage collectif",
      "Deux chambres séparées",
      "Ascenseur",
      "Cave",
    ],
    description:
      "Dans un bel immeuble ancien de la rue Claude Bernard, trois-pièces lumineux en parfait état. Séjour avec bibliothèques menuisées, deux chambres confortables, cuisine équipée et salle de bains avec fenêtre.",
    coordinates: { x: 40, y: 66 },
  },
  {
    id: "prop-507",
    slug: "trois-pieces-traversant-gobelins",
    reference: "CI-507",
    title: "Trois-pièces traversant - Gobelins",
    transaction: "vente",
    category: "habitation",
    propertyType: "Appartement",
    status: "vendu",
    price: 740000,
    surface: 62,
    rooms: 3,
    bedrooms: 2,
    floor: "5e étage avec ascenseur",
    quarter: "Gobelins",
    streetHint: "Avenue des Gobelins, 75005 Paris",
    metro: "Les Gobelins (L7)",
    dpe: "C",
    dpeValue: 164,
    ges: "C",
    gesValue: 19,
    featured: false,
    createdAt: "2026-11-20",
    images: [
      "/images/biens/living-3.jpg",
      "/images/biens/paris-salon-classic.jpg",
      "/images/biens/paris-chambre.jpg",
    ],
    features: [
      "Vue dégagée sur toits",
      "Parquet massif",
      "Vendu en 18 jours",
      "Ascenseur",
    ],
    description:
      "Appartement traversant en étage élevé bénéficiant d'une vue dégagée et d'une belle lumière tout au long de la journée. Transaction réalisée par Censier Immobilier.",
    coordinates: { x: 54, y: 82 },
  },
  {
    id: "prop-508",
    slug: "boutique-angle-bas-mouffetard",
    reference: "CI-508",
    title: "Boutique avec vitrine - Bas Mouffetard",
    transaction: "location",
    category: "commercial",
    propertyType: "Local commercial",
    status: "exclusivite",
    price: 3900,
    chargesIncluded: false,
    monthlyCharges: 260,
    surface: 64,
    rooms: 2,
    floor: "Rez-de-chaussée + sous-sol",
    quarter: "Rue Mouffetard",
    streetHint: "Bas Mouffetard / Rue de Bazeilles, 75005 Paris",
    metro: "Censier-Daubenton (L7)",
    dpe: "C",
    dpeValue: 148,
    ges: "B",
    gesValue: 10,
    featured: true,
    createdAt: "2026-12-09",
    images: [
      "/images/biens/commerce-1.jpg",
      "/images/biens/paris5-mouffetard.jpg",
    ],
    features: [
      "Linéaire vitrine 6,5 m",
      "Flux piéton soutenu",
      "Réserve en sous-sol 18 m²",
      "Bail commercial 3/6/9",
      "Point d'eau et sanitaires",
    ],
    description:
      "Emplacement commerçant recherché à proximité immédiate du métro Censier-Daubenton et de la rue Mouffetard. Surface de vente de 46 m² de plain-pied complétée par une réserve accessible de 18 m². Idéal prêt-à-porter, galerie, librairie ou bureau de services.",
    coordinates: { x: 51, y: 61 },
  },
  {
    id: "prop-509",
    slug: "local-commercial-murs-censier",
    reference: "CI-509",
    title: "Local commercial avec mezzanine - Censier",
    transaction: "vente",
    category: "commercial",
    propertyType: "Local commercial",
    status: "disponible",
    price: 890000,
    surface: 82,
    rooms: 2,
    floor: "Rez-de-chaussée + mezzanine",
    quarter: "Censier-Daubenton",
    streetHint: "Rue Monge / Axe Censier-Daubenton, 75005 Paris",
    metro: "Censier-Daubenton (L7)",
    dpe: "D",
    dpeValue: 221,
    ges: "C",
    gesValue: 24,
    featured: false,
    createdAt: "2026-12-01",
    images: [
      "/images/biens/commerce-2.jpg",
      "/images/biens/commerce-1.jpg",
    ],
    features: [
      "Murs commerciaux libres",
      "Hauteur sous plafond 4,10 m",
      "Façade sur axe passant",
      "Extraction possible sous accord",
      "Accès PMR",
    ],
    description:
      "Murs commerciaux vendus libres sur un axe commerçant majeur du 5e arrondissement. Bel espace ouvert de 58 m² en rez-de-chaussée bénéficiant d'une grande hauteur sous plafond et d'une mezzanine de 24 m².",
    coordinates: { x: 62, y: 52 },
  },
];

export function formatPrice(
  price: number,
  transaction: "vente" | "location",
  chargesIncluded?: boolean
): string {
  const formatted = new Intl.NumberFormat("fr-FR").format(Math.round(price));
  if (transaction === "location") {
    return `${formatted} € / mois${chargesIncluded ? " CC" : " HC"}`;
  }
  return `${formatted} €`;
}

export function formatPricePerSqm(price: number, surface: number): string {
  if (!surface) return "";
  const val = Math.round(price / surface);
  return `${new Intl.NumberFormat("fr-FR").format(val)} € / m²`;
}

export function getStatusLabel(status: Property["status"]): string {
  switch (status) {
    case "disponible":
      return "Disponible";
    case "exclusivite":
      return "Exclusivité";
    case "sous-offre":
      return "Sous offre";
    case "vendu":
      return "Vendu";
    case "loue":
      return "Loué";
  }
}

export function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) +
    "-" +
    Math.floor(100 + Math.random() * 900)
  );
}
