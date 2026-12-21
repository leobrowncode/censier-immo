"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  Calculator,
  Check,
  Edit3,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  List,
  Mail,
  Map as MapIcon,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import {
  formatPrice,
  formatPricePerSqm,
  getStatusLabel,
} from "@/data/properties";
import { formatCompactPrice } from "@/lib/finance";
import {
  EnergyClass,
  IMAGE_PRESETS,
  LeadKind,
  LeadStatus,
  PARIS_5_QUARTERS,
  PropertyCategory,
  PropertyStatus,
  TransactionType,
} from "@/types/property";
import { Paris5InteractiveMap } from "@/components/Paris5InteractiveMap";
import { FinancingSimulator } from "@/components/FinancingSimulator";
import { InfoTip } from "@/components/InfoTip";

type CockpitTab = "overview" | "listings" | "map" | "demandes" | "financement";

const QUARTER_COORDS: Record<string, { x: number; y: number; metro: string }> = {
  "Rue Mouffetard": { x: 43, y: 54, metro: "Censier-Daubenton (L7)" },
  "Censier-Daubenton": { x: 54, y: 66, metro: "Censier-Daubenton (L7)" },
  "Jardin des Plantes": { x: 75, y: 52, metro: "Jussieu (L7, L10)" },
  "Place Monge": { x: 56, y: 46, metro: "Place Monge (L7)" },
  "Port-Royal": { x: 25, y: 74, metro: "Les Gobelins (L7)" },
  "Rue Claude Bernard": { x: 35, y: 72, metro: "Censier-Daubenton (L7)" },
  "Saint-Médard": { x: 48, y: 74, metro: "Censier-Daubenton (L7)" },
  "Val-de-Grâce": { x: 24, y: 60, metro: "Port-Royal (RER B)" },
};

const ACTIVITY_14D = [
  { label: "J-13", value: 18 },
  { label: "J-12", value: 24 },
  { label: "J-11", value: 21 },
  { label: "J-10", value: 29 },
  { label: "J-9", value: 33 },
  { label: "J-8", value: 27 },
  { label: "J-7", value: 36 },
  { label: "J-6", value: 41 },
  { label: "J-5", value: 38 },
  { label: "J-4", value: 45 },
  { label: "J-3", value: 42 },
  { label: "J-2", value: 51 },
  { label: "Hier", value: 48 },
  { label: "Auj.", value: 56 },
];

const LEAD_KIND_LABEL: Record<LeadKind, string> = {
  visite: "Visite",
  estimation: "Estimation",
  contact: "Contact",
};

const LEAD_STATUS_STYLE: Record<LeadStatus, string> = {
  nouveau: "border-[#C9AA71]/50 bg-[#C9AA71]/15 text-[#D6BC88]",
  rappele: "border-sky-400/35 bg-sky-400/12 text-sky-200",
  planifie: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
};

function EspaceAgenceContent() {
  const searchParams = useSearchParams();
  const {
    properties,
    addProperty,
    updatePrice,
    updateStatus,
    deleteProperty,
    leads,
    updateLeadStatus,
    resetProperties,
  } = useProperties();

  const initialTab = ((): CockpitTab => {
    const t = searchParams.get("tab");
    if (
      t === "listings" ||
      t === "map" ||
      t === "demandes" ||
      t === "financement"
    ) {
      return t;
    }
    return "overview";
  })();

  const [activeTab, setActiveTab] = useState<CockpitTab>(initialTab);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Filtres onglet Annonces
  const [listingSearch, setListingSearch] = useState("");
  const [listingStatusFilter, setListingStatusFilter] = useState<
    "tous" | "actifs" | "exclusivite" | "clos"
  >("tous");
  const [listingView, setListingView] = useState<"table" | "grid">("table");

  // Filtre onglet Demandes
  const [leadFilter, setLeadFilter] = useState<"tous" | LeadKind>("tous");

  // Sélection carte
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);

  // Édition inline du prix
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<string>("");

  // État formulaire d'ajout
  const [title, setTitle] = useState("");
  const [transaction, setTransaction] = useState<TransactionType>("vente");
  const [category, setCategory] = useState<PropertyCategory>("habitation");
  const [propertyType, setPropertyType] = useState<string>("Appartement");
  const [quarter, setQuarter] = useState<string>(PARIS_5_QUARTERS[0]);
  const [streetHint, setStreetHint] = useState("");
  const [price, setPrice] = useState("");
  const [surface, setSurface] = useState("");
  const [rooms, setRooms] = useState("3");
  const [floor, setFloor] = useState("3e étage");
  const [dpe, setDpe] = useState<EnergyClass>("C");
  const [status, setStatus] = useState<PropertyStatus>("disponible");
  const [description, setDescription] = useState("");
  const [photoPreset, setPhotoPreset] = useState<string>(IMAGE_PRESETS[0].url);
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");

  function flash(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3200);
  }

  // Métriques calculées en direct
  const metrics = useMemo(() => {
    const active = properties.filter(
      (p) => p.status !== "vendu" && p.status !== "loue"
    );
    const activeSales = active.filter((p) => p.transaction === "vente");
    const portfolioVolume = activeSales.reduce((acc, p) => acc + p.price, 0);
    const sqmList = activeSales
      .filter((p) => p.surface > 0)
      .map((p) => Math.round(p.price / p.surface))
      .sort((a, b) => a - b);
    const medianSqm =
      sqmList.length > 0 ? sqmList[Math.floor(sqmList.length / 2)] : 0;
    const newLeads = leads.filter((l) => l.status === "nouveau").length;
    return {
      total: properties.length,
      activeCount: active.length,
      portfolioVolume,
      medianSqm,
      totalLeads: leads.length,
      newLeads,
    };
  }, [properties, leads]);

  // Répartition par quartier pour le graphique SVG
  const quarterBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of properties) {
      map.set(p.quarter, (map.get(p.quarter) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [properties]);

  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return properties.filter((p) => {
      if (listingStatusFilter === "actifs") {
        if (p.status === "vendu" || p.status === "loue") return false;
      } else if (listingStatusFilter === "exclusivite") {
        if (p.status !== "exclusivite") return false;
      } else if (listingStatusFilter === "clos") {
        if (p.status !== "vendu" && p.status !== "loue") return false;
      }
      if (q) {
        const hay =
          `${p.title} ${p.reference} ${p.quarter} ${p.streetHint}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, listingSearch, listingStatusFilter]);

  const filteredLeads = useMemo(() => {
    if (leadFilter === "tous") return leads;
    return leads.filter((l) => l.kind === leadFilter);
  }, [leads, leadFilter]);

  const activeMapProperty = useMemo(() => {
    if (properties.length === 0) return null;
    return properties.find((p) => p.id === selectedMapId) || properties[0];
  }, [properties, selectedMapId]);

  function startEditPrice(id: string, currentPrice: number) {
    setEditingPriceId(id);
    setEditingPriceValue(String(currentPrice));
  }

  function commitEditPrice(id: string) {
    const parsed = Number(editingPriceValue);
    if (!Number.isNaN(parsed) && parsed > 0) {
      updatePrice(id, Math.round(parsed));
      flash("Prix mis à jour sur le site vitrine.");
    }
    setEditingPriceId(null);
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = Number(price);
    const parsedSurface = Number(surface);
    const parsedRooms = Number(rooms) || 1;
    if (!title.trim() || parsedPrice <= 0 || parsedSurface <= 0) return;

    const coords = QUARTER_COORDS[quarter] || {
      x: 50,
      y: 60,
      metro: "Censier-Daubenton (L7)",
    };

    const chosenImage = customPhotoUrl.trim() || photoPreset;

    const created = addProperty({
      title: title.trim(),
      transaction,
      category,
      propertyType: category === "commercial" ? "Local commercial" : propertyType,
      status,
      price: Math.round(parsedPrice),
      surface: Math.round(parsedSurface),
      rooms: parsedRooms,
      bedrooms:
        category === "commercial"
          ? 0
          : Math.max(0, parsedRooms > 1 ? parsedRooms - 1 : 0),
      floor: floor.trim() || "RDC",
      quarter,
      streetHint: streetHint.trim() || `${quarter}, Paris 5e`,
      metro: coords.metro,
      dpe,
      ges: dpe === "B" ? "B" : "C",
      description:
        description.trim() ||
        `Bien situé ${quarter} dans le 5e arrondissement, proposé par Censier Immobilier.`,
      features: ["Paris 5e", quarter, `DPE ${dpe}`, floor.trim() || "Étage"],
      image: chosenImage,
    });

    setTitle("");
    setStreetHint("");
    setPrice("");
    setSurface("");
    setDescription("");
    setCustomPhotoUrl("");
    setShowForm(false);
    setActiveTab("listings");
    flash(`Annonce ${created.reference} publiée en ligne.`);
  }

  function handleReset() {
    resetProperties();
    flash("Données de démonstration réinitialisées.");
  }

  // Géométrie du graphique SVG 14 jours
  const chartPoints = useMemo(() => {
    const w = 520;
    const h = 150;
    const padX = 16;
    const padY = 18;
    const maxVal = 65;
    const pts = ACTIVITY_14D.map((d, i) => {
      const x = padX + (i / (ACTIVITY_14D.length - 1)) * (w - padX * 2);
      const y = h - padY - (d.value / maxVal) * (h - padY * 2);
      return { x, y, ...d };
    });
    const linePath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${
      h - padY
    } L${pts[0].x.toFixed(1)},${h - padY} Z`;
    return { w, h, padY, pts, linePath, areaPath };
  }, []);

  const navItems: {
    id: CockpitTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "overview", label: "Vue globale", icon: LayoutDashboard },
    {
      id: "listings",
      label: "Annonces",
      icon: Building2,
      badge: properties.length,
    },
    { id: "map", label: "Carte du parc", icon: MapIcon },
    {
      id: "demandes",
      label: "Demandes",
      icon: Inbox,
      badge: metrics.newLeads > 0 ? metrics.newLeads : undefined,
    },
    { id: "financement", label: "Financement", icon: Calculator },
  ];

  const tabTitle: Record<CockpitTab, string> = {
    overview: "Tableau de bord agence",
    listings: "Gestion des annonces",
    map: "Carte du portefeuille",
    demandes: "Demandes & visites",
    financement: "Simulateur financement",
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#111B24] text-[#FAF8F4]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar fixe façon Fredy */}
        <aside className="border-b border-[#FAF8F4]/10 bg-[#14202A] lg:min-h-[calc(100vh-5rem)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="p-4 lg:p-6">
            <div className="hidden items-center justify-between border-b border-[#FAF8F4]/10 pb-4 lg:flex">
              <div>
                <p className="font-num text-[10px] uppercase tracking-[0.18em] text-[#C9AA71]">
                  Cockpit Agence
                </p>
                <p className="mt-1 font-serif text-xl text-[#FAF8F4]">
                  Paris 5e
                </p>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>

            <nav
              aria-label="Navigation Espace agence"
              className="flex gap-1.5 overflow-x-auto pb-1 lg:mt-5 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center justify-between gap-2.5 border px-3.5 py-2.5 text-left text-xs uppercase tracking-[0.11em] transition-colors ${
                      active
                        ? "border-[#C9AA71]/50 bg-[#1B2A36] text-[#FAF8F4]"
                        : "border-transparent text-[#FAF8F4]/68 hover:bg-[#1B2A36]/55 hover:text-[#FAF8F4]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 ${
                          active ? "text-[#C9AA71]" : "text-[#FAF8F4]/50"
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 font-num text-[10px] ${
                          item.id === "demandes"
                            ? "bg-[#C9AA71] font-semibold text-[#14202A]"
                            : "bg-[#FAF8F4]/10 text-[#FAF8F4]/80"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 hidden space-y-2 border-t border-[#FAF8F4]/10 pt-5 lg:block">
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#C9AA71] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#14202A] transition-colors hover:bg-[#D6BC88]"
              >
                <Plus className="h-4 w-4" />
                <span>Publier un bien</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex w-full items-center justify-center gap-2 border border-[#FAF8F4]/15 px-4 py-2 text-[11px] uppercase tracking-[0.12em] text-[#FAF8F4]/72 transition-colors hover:border-[#FAF8F4]/40 hover:text-[#FAF8F4]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Réinitialiser démo</span>
              </button>

              <Link
                href="/biens"
                className="inline-flex w-full items-center justify-center gap-1.5 pt-2 font-num text-[11px] text-[#D6BC88]/80 hover:text-[#D6BC88]"
              >
                <span>Voir le site public</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Contenu principal du cockpit */}
        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {/* Barre supérieure */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#FAF8F4]/12 pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <h1 className="font-serif text-3xl font-normal tracking-tight text-[#FAF8F4] sm:text-4xl">
                {tabTitle[activeTab]}
              </h1>
              <InfoTip
                tone="light"
                text="Espace de démonstration synchronisé en direct avec le site public (localStorage). Toute modification de prix, de statut ou nouvelle annonce est immédiatement visible sur la vitrine."
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="inline-flex items-center gap-2 bg-[#C9AA71] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.13em] text-[#14202A] transition-colors hover:bg-[#D6BC88]"
              >
                {showForm ? (
                  <>
                    <X className="h-4 w-4" />
                    <span>Fermer</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Publier une annonce</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 border border-[#FAF8F4]/18 px-3.5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#FAF8F4]/80 transition-colors hover:border-[#FAF8F4]/45 hover:text-[#FAF8F4] lg:hidden"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>

          {notice && (
            <div className="mt-5 flex items-center gap-2 border border-[#C9AA71]/50 bg-[#C9AA71]/12 px-4 py-3 text-sm text-[#FAF8F4]">
              <Check className="h-4 w-4 shrink-0 text-[#C9AA71]" />
              <span>{notice}</span>
            </div>
          )}

          {/* Formulaire rapide de publication (accessible depuis tous les onglets) */}
          {showForm && (
            <form
              onSubmit={handleAdd}
              className="mt-6 border border-[#C9AA71]/40 bg-[#182632] p-5 sm:p-6"
            >
              <div className="mb-5 flex items-center justify-between border-b border-[#FAF8F4]/12 pb-3">
                <h2 className="font-serif text-2xl font-normal text-[#FAF8F4]">
                  Nouvelle annonce
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  aria-label="Fermer le formulaire"
                  className="text-[#FAF8F4]/60 hover:text-[#FAF8F4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2 lg:col-span-2">
                  <label
                    htmlFor="a-title"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Titre du bien
                  </label>
                  <input
                    id="a-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex. Appartement 3 pièces vue jardin - Rue Monge"
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="a-transaction"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Transaction
                  </label>
                  <select
                    id="a-transaction"
                    value={transaction}
                    onChange={(e) =>
                      setTransaction(e.target.value as TransactionType)
                    }
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  >
                    <option value="vente">Vente</option>
                    <option value="location">Location</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="a-cat"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Catégorie
                  </label>
                  <select
                    id="a-cat"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as PropertyCategory)
                    }
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  >
                    <option value="habitation">Habitation</option>
                    <option value="commercial">Local commercial</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="a-type"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Type
                  </label>
                  <select
                    id="a-type"
                    value={
                      category === "commercial"
                        ? "Local commercial"
                        : propertyType
                    }
                    disabled={category === "commercial"}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none disabled:opacity-50"
                  >
                    <option value="Appartement">Appartement</option>
                    <option value="Studio">Studio</option>
                    <option value="Duplex">Duplex</option>
                    <option value="Local commercial">Local commercial</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="a-quarter"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Quartier Paris 5e
                  </label>
                  <select
                    id="a-quarter"
                    value={quarter}
                    onChange={(e) => setQuarter(e.target.value)}
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  >
                    {PARIS_5_QUARTERS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="a-price"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    {transaction === "vente" ? "Prix (€)" : "Loyer (€ / mois)"}
                  </label>
                  <input
                    id="a-price"
                    type="number"
                    min={1}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder={transaction === "vente" ? "890000" : "2200"}
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 font-num text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="a-surface"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Surface (m²)
                  </label>
                  <input
                    id="a-surface"
                    type="number"
                    min={1}
                    required
                    value={surface}
                    onChange={(e) => setSurface(e.target.value)}
                    placeholder="72"
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 font-num text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="a-rooms"
                      className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                    >
                      Pièces
                    </label>
                    <input
                      id="a-rooms"
                      type="number"
                      min={1}
                      value={rooms}
                      onChange={(e) => setRooms(e.target.value)}
                      className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-2.5 font-num text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="a-dpe"
                      className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                    >
                      DPE
                    </label>
                    <select
                      id="a-dpe"
                      value={dpe}
                      onChange={(e) => setDpe(e.target.value as EnergyClass)}
                      className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-2.5 font-num text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                    >
                      {(["A", "B", "C", "D", "E"] as EnergyClass[]).map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="a-street"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Rue / emplacement
                  </label>
                  <input
                    id="a-street"
                    type="text"
                    value={streetHint}
                    onChange={(e) => setStreetHint(e.target.value)}
                    placeholder="Ex. Rue Monge, Paris 5e"
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="a-floor"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Étage
                  </label>
                  <input
                    id="a-floor"
                    type="text"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="a-status"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Statut initial
                  </label>
                  <select
                    id="a-status"
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as PropertyStatus)
                    }
                    className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="exclusivite">Exclusivité</option>
                    <option value="sous-offre">Sous offre</option>
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <span className="mb-2 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65">
                    Photo principale
                  </span>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {IMAGE_PRESETS.slice(0, 6).map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => {
                          setPhotoPreset(preset.url);
                          setCustomPhotoUrl("");
                        }}
                        className={`overflow-hidden border text-left transition-all ${
                          photoPreset === preset.url && !customPhotoUrl
                            ? "border-[#C9AA71] ring-1 ring-[#C9AA71]"
                            : "border-[#FAF8F4]/15 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <span className="block truncate px-1.5 py-1 text-[10px] text-[#FAF8F4]/80">
                          {preset.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  <input
                    type="url"
                    value={customPhotoUrl}
                    onChange={(e) => setCustomPhotoUrl(e.target.value)}
                    placeholder="Ou coller une URL photo externe (https://...)"
                    className="mt-2.5 h-9 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-xs text-[#FAF8F4] placeholder:text-[#FAF8F4]/40 focus:border-[#C9AA71] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label
                    htmlFor="a-desc"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/65"
                  >
                    Descriptif court
                  </label>
                  <textarea
                    id="a-desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Parquet point de Hongrie, cheminée, vue dégagée..."
                    className="w-full border border-[#FAF8F4]/18 bg-[#111B24] p-3 text-sm text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-[#FAF8F4]/20 px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#FAF8F4]/80"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-[#C9AA71] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#14202A] hover:bg-[#D6BC88]"
                >
                  Publier sur le site
                </button>
              </div>
            </form>
          )}

          {/* ONGLET 1 : VUE GLOBALE (FAÇON FREDY) */}
          {activeTab === "overview" && (
            <div className="mt-6 space-y-6">
              {/* Rangée Dernières annonces */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-num text-xs uppercase tracking-[0.16em] text-[#D6BC88]">
                    Dernières annonces
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("listings")}
                    className="font-num text-[11px] uppercase tracking-[0.12em] text-[#FAF8F4]/65 hover:text-[#D6BC88]"
                  >
                    Tout voir ({properties.length})
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {properties.slice(0, 4).map((item) => (
                    <Link
                      key={item.id}
                      href={`/biens/${item.slug}`}
                      className="group overflow-hidden border border-[#FAF8F4]/12 bg-[#182632] transition-colors hover:border-[#C9AA71]/55"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute right-2 top-2 bg-[#111B24]/85 px-2 py-0.5 font-num text-[10px] text-[#FAF8F4]">
                          {item.surface} m²
                        </span>
                        <span className="absolute left-2 top-2 bg-[#C9AA71] px-2 py-0.5 font-num text-[10px] font-medium uppercase text-[#14202A]">
                          {getStatusLabel(item.status)}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <p className="font-num text-[10px] uppercase tracking-wider text-[#D6BC88]">
                          {item.quarter}
                        </p>
                        <p className="mt-1 line-clamp-1 font-serif text-lg text-[#FAF8F4]">
                          {item.title}
                        </p>
                        <div className="mt-2.5 flex items-baseline justify-between border-t border-[#FAF8F4]/10 pt-2">
                          <span className="font-num text-sm font-semibold text-[#FAF8F4]">
                            {formatPrice(
                              item.price,
                              item.transaction,
                              item.chargesIncluded
                            )}
                          </span>
                          <span className="font-num text-[10px] text-[#FAF8F4]/60">
                            {formatPricePerSqm(item.price, item.surface)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* 4 KPI analytiques */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="border border-[#FAF8F4]/12 bg-[#182632] p-5">
                  <p className="font-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAF8F4]/60">
                    Annonces actives
                  </p>
                  <p className="mt-3 font-num text-[2.1rem] font-medium leading-none tracking-[-0.015em] text-[#FAF8F4]">
                    {metrics.activeCount}
                    <span className="ml-1.5 text-sm font-normal tracking-normal text-[#FAF8F4]/45">
                      / {metrics.total}
                    </span>
                  </p>
                </div>

                <div className="border border-[#FAF8F4]/12 bg-[#182632] p-5">
                  <p className="font-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAF8F4]/60">
                    Volume en vente
                  </p>
                  <p className="mt-3 font-num text-[2.1rem] font-medium leading-none tracking-[-0.015em] text-[#D6BC88]">
                    {formatCompactPrice(metrics.portfolioVolume, "vente")}
                  </p>
                </div>

                <div className="border border-[#FAF8F4]/12 bg-[#182632] p-5">
                  <p className="font-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAF8F4]/60">
                    Prix médian / m²
                  </p>
                  <p className="mt-3 font-num text-[2.1rem] font-medium leading-none tracking-[-0.015em] text-[#FAF8F4]">
                    {new Intl.NumberFormat("fr-FR").format(metrics.medianSqm)} €
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("demandes")}
                  className="border border-[#C9AA71]/35 bg-[#182632] p-5 text-left transition-colors hover:border-[#C9AA71]"
                >
                  <p className="font-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#D6BC88]">
                    Demandes entrantes
                  </p>
                  <p className="mt-3 flex items-center gap-2 font-num text-[2.1rem] font-medium leading-none tracking-[-0.015em] text-[#FAF8F4]">
                    <span>{metrics.totalLeads}</span>
                    {metrics.newLeads > 0 && (
                      <span className="bg-[#C9AA71] px-1.5 py-0.5 font-num text-[10px] font-semibold uppercase tracking-[0.06em] text-[#14202A]">
                        +{metrics.newLeads} nouv.
                      </span>
                    )}
                  </p>
                </button>
              </div>

              {/* 2 graphiques SVG façon Fredy */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Courbe d'activité 14 jours */}
                <div className="border border-[#FAF8F4]/12 bg-[#182632] p-5 lg:col-span-7">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-num text-xs uppercase tracking-[0.14em] text-[#D6BC88]">
                      Consultations & demandes - 14 jours
                    </span>
                    <span className="font-num text-xs text-emerald-300">
                      +18 %
                    </span>
                  </div>

                  <svg
                    viewBox={`0 0 ${chartPoints.w} ${chartPoints.h}`}
                    className="h-44 w-full"
                    role="img"
                    aria-label="Courbe d'activité sur 14 jours"
                  >
                    <defs>
                      <linearGradient
                        id="censierGoldArea"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#C9AA71"
                          stopOpacity="0.34"
                        />
                        <stop
                          offset="100%"
                          stopColor="#C9AA71"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    {[0.25, 0.5, 0.75].map((ratio) => {
                      const y =
                        chartPoints.padY +
                        ratio * (chartPoints.h - chartPoints.padY * 2);
                      return (
                        <line
                          key={ratio}
                          x1={16}
                          y1={y}
                          x2={chartPoints.w - 16}
                          y2={y}
                          stroke="#FAF8F4"
                          strokeOpacity="0.08"
                          strokeDasharray="3 4"
                        />
                      );
                    })}

                    <path
                      d={chartPoints.areaPath}
                      fill="url(#censierGoldArea)"
                    />
                    <path
                      d={chartPoints.linePath}
                      fill="none"
                      stroke="#C9AA71"
                      strokeWidth="2.2"
                    />

                    {chartPoints.pts.map((p, idx) => (
                      <g key={p.label}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={idx === chartPoints.pts.length - 1 ? 4 : 2.2}
                          fill="#D6BC88"
                        />
                        {idx % 3 === 0 || idx === chartPoints.pts.length - 1 ? (
                          <text
                            x={p.x}
                            y={chartPoints.h - 3}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#FAF8F4"
                            fillOpacity="0.48"
                            fontFamily="var(--font-sans)"
                          >
                            {p.label}
                          </text>
                        ) : null}
                      </g>
                    ))}
                  </svg>
                </div>

                {/* Répartition live par quartier */}
                <div className="border border-[#FAF8F4]/12 bg-[#182632] p-5 lg:col-span-5">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-num text-xs uppercase tracking-[0.14em] text-[#D6BC88]">
                      Parc par quartier - Paris 5e
                    </span>
                    <span className="font-num text-[11px] text-[#FAF8F4]/55">
                      {properties.length} biens
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {quarterBreakdown.map((row) => {
                      const pct = Math.max(
                        12,
                        Math.round(
                          (row.count / Math.max(1, properties.length)) * 100
                        )
                      );
                      return (
                        <div key={row.name}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="text-[#FAF8F4]/85">
                              {row.name}
                            </span>
                            <span className="font-num text-[#D6BC88]">
                              {row.count}
                            </span>
                          </div>
                          <div className="h-2 w-full bg-[#111B24]">
                            <div
                              className="h-full bg-[#C9AA71]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ONGLET 2 : ANNONCES (TABLEAU + GRILLE + EDITION INLINE) */}
          {activeTab === "listings" && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "tous", label: "Tous" },
                      { id: "actifs", label: "Actifs" },
                      { id: "exclusivite", label: "Exclusivités" },
                      { id: "clos", label: "Vendus / Loués" },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setListingStatusFilter(pill.id)}
                      className={`border px-3 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
                        listingStatusFilter === pill.id
                          ? "border-[#C9AA71] bg-[#C9AA71] text-[#14202A]"
                          : "border-[#FAF8F4]/15 bg-[#182632] text-[#FAF8F4]/72 hover:border-[#FAF8F4]/35"
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-56 sm:flex-none">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#FAF8F4]/45" />
                    <input
                      type="text"
                      value={listingSearch}
                      onChange={(e) => setListingSearch(e.target.value)}
                      placeholder="Rechercher réf, rue..."
                      aria-label="Filtrer les annonces"
                      className="h-9 w-full border border-[#FAF8F4]/18 bg-[#182632] pl-9 pr-3 text-xs text-[#FAF8F4] placeholder:text-[#FAF8F4]/40 focus:border-[#C9AA71] focus:outline-none"
                    />
                  </div>

                  <div className="inline-flex border border-[#FAF8F4]/18 bg-[#182632]">
                    <button
                      type="button"
                      onClick={() => setListingView("table")}
                      aria-label="Vue tableau"
                      className={`p-2 ${
                        listingView === "table"
                          ? "bg-[#C9AA71] text-[#14202A]"
                          : "text-[#FAF8F4]/65"
                      }`}
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setListingView("grid")}
                      aria-label="Vue grille"
                      className={`p-2 ${
                        listingView === "grid"
                          ? "bg-[#C9AA71] text-[#14202A]"
                          : "text-[#FAF8F4]/65"
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {listingView === "table" ? (
                <div className="overflow-x-auto border border-[#FAF8F4]/12 bg-[#182632]">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead className="border-b border-[#FAF8F4]/12 bg-[#14202A] text-[11px] uppercase tracking-[0.12em] text-[#FAF8F4]/60">
                      <tr>
                        <th className="px-4 py-3.5 font-medium">Bien</th>
                        <th className="px-4 py-3.5 font-medium">Quartier</th>
                        <th className="px-4 py-3.5 font-medium">
                          Prix (édition directe)
                        </th>
                        <th className="px-4 py-3.5 font-medium">Statut</th>
                        <th className="px-4 py-3.5 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#FAF8F4]/10">
                      {filteredListings.map((item) => (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-[#1B2A36]/75"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.images[0]}
                                alt={item.title}
                                className="h-12 w-16 shrink-0 border border-[#FAF8F4]/15 object-cover"
                              />
                              <div className="min-w-0">
                                <p className="font-num text-[10px] text-[#D6BC88]">
                                  {item.reference} -{" "}
                                  {item.transaction === "vente"
                                    ? "Vente"
                                    : "Location"}{" "}
                                  - {item.surface} m²
                                </p>
                                <p className="truncate font-serif text-base text-[#FAF8F4]">
                                  {item.title}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 text-xs text-[#FAF8F4]/75">
                            {item.quarter}
                          </td>

                          <td className="px-4 py-3.5">
                            {editingPriceId === item.id ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={1}
                                  value={editingPriceValue}
                                  onChange={(e) =>
                                    setEditingPriceValue(e.target.value)
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      commitEditPrice(item.id);
                                    }
                                    if (e.key === "Escape") {
                                      setEditingPriceId(null);
                                    }
                                  }}
                                  autoFocus
                                  className="h-8 w-28 border border-[#C9AA71] bg-[#111B24] px-2 font-num text-xs text-[#FAF8F4] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => commitEditPrice(item.id)}
                                  aria-label="Valider le prix"
                                  className="bg-[#C9AA71] p-1.5 text-[#14202A]"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingPriceId(null)}
                                  aria-label="Annuler"
                                  className="border border-[#FAF8F4]/20 p-1.5 text-[#FAF8F4]/70"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  startEditPrice(item.id, item.price)
                                }
                                className="group inline-flex items-center gap-2 font-num text-xs text-[#FAF8F4] hover:text-[#D6BC88]"
                              >
                                <span>
                                  {formatPrice(
                                    item.price,
                                    item.transaction,
                                    item.chargesIncluded
                                  )}
                                </span>
                                <Edit3 className="h-3.5 w-3.5 text-[#FAF8F4]/40 group-hover:text-[#C9AA71]" />
                              </button>
                            )}
                          </td>

                          <td className="px-4 py-3.5">
                            <select
                              aria-label={`Statut de ${item.title}`}
                              value={item.status}
                              onChange={(e) => {
                                updateStatus(
                                  item.id,
                                  e.target.value as PropertyStatus
                                );
                                flash(
                                  `${item.reference} passé en "${getStatusLabel(
                                    e.target.value as PropertyStatus
                                  )}".`
                                );
                              }}
                              className="h-8 border border-[#FAF8F4]/18 bg-[#111B24] px-2 text-xs text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                            >
                              <option value="disponible">Disponible</option>
                              <option value="exclusivite">Exclusivité</option>
                              <option value="sous-offre">
                                Sous offre
                              </option>
                              <option value="vendu">Vendu</option>
                              <option value="loue">Loué</option>
                            </select>
                          </td>

                          <td className="px-4 py-3.5">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                href={`/biens/${item.slug}`}
                                aria-label={`Voir la fiche ${item.reference}`}
                                className="border border-[#FAF8F4]/15 p-2 text-[#FAF8F4]/75 hover:border-[#C9AA71] hover:text-[#D6BC88]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProperty(item.id);
                                  flash(`Annonce ${item.reference} retirée.`);
                                }}
                                aria-label={`Supprimer ${item.reference}`}
                                className="border border-[#FAF8F4]/15 p-2 text-[#FAF8F4]/60 hover:border-red-400/50 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredListings.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col overflow-hidden border border-[#FAF8F4]/12 bg-[#182632]"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2.5 top-2.5 bg-[#111B24]/85 px-2 py-0.5 font-num text-[10px] text-[#D6BC88]">
                          {item.reference}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <p className="font-num text-[10px] uppercase tracking-wider text-[#FAF8F4]/55">
                            {item.quarter} - {item.surface} m² - {item.rooms} p.
                          </p>
                          <h3 className="mt-1 font-serif text-lg text-[#FAF8F4]">
                            {item.title}
                          </h3>
                          <p className="mt-2 font-num text-sm font-semibold text-[#D6BC88]">
                            {formatPrice(
                              item.price,
                              item.transaction,
                              item.chargesIncluded
                            )}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#FAF8F4]/10 pt-3">
                          <select
                            aria-label={`Statut de ${item.title}`}
                            value={item.status}
                            onChange={(e) => {
                              updateStatus(
                                item.id,
                                e.target.value as PropertyStatus
                              );
                              flash(`Statut ${item.reference} mis à jour.`);
                            }}
                            className="h-8 border border-[#FAF8F4]/18 bg-[#111B24] px-2 text-xs text-[#FAF8F4]"
                          >
                            <option value="disponible">Disponible</option>
                            <option value="exclusivite">Exclusivité</option>
                            <option value="sous-compromis">
                              Sous compromis
                            </option>
                            <option value="vendu">Vendu</option>
                            <option value="loue">Loué</option>
                          </select>

                          <Link
                            href={`/biens/${item.slug}`}
                            className="font-num text-[11px] uppercase tracking-wider text-[#D6BC88] hover:underline"
                          >
                            Fiche
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ONGLET 3 : CARTE DU PARC (FAÇON FREDY MAP VIEW) */}
          {activeTab === "map" && (
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <Paris5InteractiveMap
                  properties={properties}
                  selectedId={activeMapProperty?.id || null}
                  onSelect={(p) => setSelectedMapId(p.id)}
                  tone="dark"
                />
              </div>

              <div className="lg:col-span-4">
                {activeMapProperty ? (
                  <div className="border border-[#FAF8F4]/14 bg-[#182632] p-5">
                    <div className="aspect-[16/10] overflow-hidden border border-[#FAF8F4]/12">
                      <img
                        src={activeMapProperty.images[0]}
                        alt={activeMapProperty.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 font-num text-[11px] uppercase tracking-wider text-[#D6BC88]">
                      {activeMapProperty.reference} -{" "}
                      {activeMapProperty.quarter}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl text-[#FAF8F4]">
                      {activeMapProperty.title}
                    </h2>
                    <p className="mt-2 font-num text-lg font-semibold text-[#FAF8F4]">
                      {formatPrice(
                        activeMapProperty.price,
                        activeMapProperty.transaction,
                        activeMapProperty.chargesIncluded
                      )}
                    </p>
                    <p className="mt-1 font-num text-xs text-[#FAF8F4]/55">
                      {activeMapProperty.surface} m² - {activeMapProperty.rooms}{" "}
                      p. - {activeMapProperty.floor} - DPE{" "}
                      {activeMapProperty.dpe}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-[#FAF8F4]/12 pt-4">
                      <div>
                        <label
                          htmlFor="map-status"
                          className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4]/60"
                        >
                          Statut en ligne
                        </label>
                        <select
                          id="map-status"
                          value={activeMapProperty.status}
                          onChange={(e) => {
                            updateStatus(
                              activeMapProperty.id,
                              e.target.value as PropertyStatus
                            );
                            flash(
                              `${activeMapProperty.reference} mis à jour depuis la carte.`
                            );
                          }}
                          className="h-10 w-full border border-[#FAF8F4]/18 bg-[#111B24] px-3 text-xs text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                        >
                          <option value="disponible">Disponible</option>
                          <option value="exclusivite">Exclusivité</option>
                          <option value="sous-offre">Sous offre</option>
                          <option value="vendu">Vendu</option>
                          <option value="loue">Loué</option>
                        </select>
                      </div>

                      <Link
                        href={`/biens/${activeMapProperty.slug}`}
                        className="inline-flex w-full items-center justify-center gap-2 bg-[#C9AA71] py-3 text-xs font-medium uppercase tracking-[0.13em] text-[#14202A] hover:bg-[#D6BC88]"
                      >
                        <span>Ouvrir la fiche vitrine</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* ONGLET 4 : DEMANDES & VISITES (LIVE LEADS) */}
          {activeTab === "demandes" && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "tous", label: `Toutes (${leads.length})` },
                      { id: "visite", label: "Visites" },
                      { id: "estimation", label: "Estimations" },
                      { id: "contact", label: "Contacts" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setLeadFilter(f.id)}
                      className={`border px-3.5 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
                        leadFilter === f.id
                          ? "border-[#C9AA71] bg-[#C9AA71] text-[#14202A]"
                          : "border-[#FAF8F4]/15 bg-[#182632] text-[#FAF8F4]/72 hover:border-[#FAF8F4]/35"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-col justify-between gap-4 border border-[#FAF8F4]/12 bg-[#182632] p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border border-[#FAF8F4]/20 bg-[#111B24] px-2 py-0.5 font-num text-[10px] uppercase tracking-wider text-[#D6BC88]">
                          {LEAD_KIND_LABEL[lead.kind]}
                        </span>
                        <span
                          className={`border px-2 py-0.5 font-num text-[10px] uppercase tracking-wider ${
                            LEAD_STATUS_STYLE[lead.status]
                          }`}
                        >
                          {lead.status === "nouveau"
                            ? "Nouveau"
                            : lead.status === "rappele"
                              ? "Rappelé"
                              : "Planifié"}
                        </span>
                        {lead.propertyRef && (
                          <span className="font-num text-xs text-[#FAF8F4]/65">
                            Réf. {lead.propertyRef}
                          </span>
                        )}
                      </div>

                      <p className="font-serif text-xl text-[#FAF8F4]">
                        {lead.name}
                      </p>

                      <p className="text-sm text-[#FAF8F4]/80">
                        {lead.subject}
                        {lead.propertyTitle ? ` - ${lead.propertyTitle}` : ""}
                      </p>

                      {lead.details && (
                        <p className="text-xs text-[#FAF8F4]/55">
                          {lead.details}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-4 pt-1 font-num text-xs text-[#FAF8F4]/68">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3 w-3 text-[#C9AA71]" />
                          {lead.phone}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3 w-3 text-[#C9AA71]" />
                          {lead.email}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                      <select
                        aria-label={`Statut de la demande de ${lead.name}`}
                        value={lead.status}
                        onChange={(e) => {
                          updateLeadStatus(
                            lead.id,
                            e.target.value as LeadStatus
                          );
                          flash(`Demande de ${lead.name} mise à jour.`);
                        }}
                        className="h-9 border border-[#FAF8F4]/20 bg-[#111B24] px-3 text-xs text-[#FAF8F4] focus:border-[#C9AA71] focus:outline-none"
                      >
                        <option value="nouveau">Nouveau</option>
                        <option value="rappele">Rappelé</option>
                        <option value="planifie">Planifié</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ONGLET 5 : FINANCEMENT & RENDEMENT */}
          {activeTab === "financement" && (
            <div className="mt-6">
              <FinancingSimulator
                initialPrice={965000}
                allowPriceEdit
                showYield
                tone="dark"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EspaceAgencePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#111B24] px-6 py-16 text-sm text-[#FAF8F4]/70">
          Chargement du cockpit agence...
        </div>
      }
    >
      <EspaceAgenceContent />
    </Suspense>
  );
}
