"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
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
import { PropertiesGoogleMap } from "@/components/PropertiesGoogleMap";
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

const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  nouveau: "Nouveau",
  rappele: "Rappelé",
  planifie: "Planifié",
};

const LEAD_STATUS_STYLE: Record<LeadStatus, string> = {
  nouveau: "bg-laiton/20 text-laiton-soft",
  rappele: "bg-sky-400/15 text-sky-200",
  planifie: "bg-emerald-400/15 text-emerald-200",
};

const STATUS_OPTIONS: { value: PropertyStatus; label: string }[] = [
  { value: "disponible", label: "Disponible" },
  { value: "exclusivite", label: "Exclusivité" },
  { value: "sous-offre", label: "Sous offre" },
  { value: "vendu", label: "Vendu" },
  { value: "loue", label: "Loué" },
];

const STATUS_STYLE: Record<PropertyStatus, string> = {
  disponible: "bg-emerald-400/15 text-emerald-200",
  exclusivite: "bg-laiton/20 text-laiton-soft",
  "sous-offre": "bg-sky-400/15 text-sky-200",
  vendu: "bg-white/[0.07] text-craie/55",
  loue: "bg-white/[0.07] text-craie/55",
};

const STATUS_DOT: Record<PropertyStatus, string> = {
  disponible: "bg-emerald-400",
  exclusivite: "bg-laiton",
  "sous-offre": "bg-sky-400",
  vendu: "bg-craie/40",
  loue: "bg-craie/40",
};

const FIELD =
  "field border-white/10 bg-white/[0.05] text-craie placeholder:text-craie/35 hover:border-white/20 focus:bg-white/[0.07] disabled:opacity-50 [&>option]:bg-ardoise [&>option]:text-craie";
const LABEL = "field-label text-craie/55";
const CARD = "rounded-4xl bg-white/[0.04]";
const ICON_BTN =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-craie/70 transition-colors hover:bg-white/10 hover:text-craie";
const TD =
  "px-4 py-3 align-middle transition-colors first:rounded-l-3xl last:rounded-r-3xl group-hover:bg-white/[0.045]";

function chipClass(active: boolean) {
  return `inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-colors ${
    active
      ? "bg-craie font-medium text-ink"
      : "bg-white/[0.05] text-craie/70 hover:bg-white/10 hover:text-craie"
  }`;
}

function StatusSelect({
  value,
  onChange,
  label,
  id,
  className = "",
}: {
  value: PropertyStatus;
  onChange: (status: PropertyStatus) => void;
  label?: string;
  id?: string;
  className?: string;
}) {
  return (
    <select
      id={id}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as PropertyStatus)}
      className={`h-9 cursor-pointer rounded-full pl-3.5 text-[13px] font-medium transition-colors hover:brightness-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-laiton/60 [&>option]:bg-ardoise [&>option]:text-craie ${STATUS_STYLE[value]} ${className}`}
    >
      {STATUS_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function StatusBadge({ status }: { status: PropertyStatus }) {
  return (
    <span className="glass-dark inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-craie">
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} />
      {getStatusLabel(status)}
    </span>
  );
}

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

  const [listingSearch, setListingSearch] = useState("");
  const [listingStatusFilter, setListingStatusFilter] = useState<
    "tous" | "actifs" | "exclusivite" | "clos"
  >("tous");
  const [listingView, setListingView] = useState<"table" | "grid">("table");

  const [leadFilter, setLeadFilter] = useState<"tous" | LeadKind>("tous");

  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<string>("");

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
      activeSalesCount: activeSales.length,
      portfolioVolume,
      medianSqm,
      totalLeads: leads.length,
      newLeads,
    };
  }, [properties, leads]);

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

  function changeStatus(id: string, reference: string, next: PropertyStatus) {
    updateStatus(id, next);
    flash(`${reference} passé en « ${getStatusLabel(next)} ».`);
  }

  function renderPrice(item: (typeof properties)[number]) {
    if (editingPriceId === item.id) {
      return (
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={1}
            value={editingPriceValue}
            onChange={(e) => setEditingPriceValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                commitEditPrice(item.id);
              }
              if (e.key === "Escape") {
                setEditingPriceId(null);
              }
            }}
            autoFocus
            aria-label={`Nouveau prix de ${item.reference}`}
            className={`${FIELD} h-10 w-32 min-w-0 rounded-full border-laiton/60 px-4 text-sm tabular-nums`}
          />
          <button
            type="button"
            onClick={() => commitEditPrice(item.id)}
            aria-label="Valider le prix"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-laiton text-night transition-colors hover:bg-laiton-soft"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setEditingPriceId(null)}
            aria-label="Annuler"
            className={ICON_BTN}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={() => startEditPrice(item.id, item.price)}
        className="group/price -ml-3 inline-flex flex-col items-start rounded-2xl px-3 py-1.5 text-left transition-colors hover:bg-white/[0.06]"
      >
        <span className="inline-flex items-center gap-2 whitespace-nowrap text-[15px] font-medium tabular-nums">
          {formatPrice(item.price, item.transaction, item.chargesIncluded)}
          <Edit3 className="h-3.5 w-3.5 text-craie/25 transition-colors group-hover/price:text-laiton-soft" />
        </span>
        <span className="text-xs tabular-nums text-craie/40">
          {formatPricePerSqm(item.price, item.surface)}
        </span>
      </button>
    );
  }

  function renderActions(item: (typeof properties)[number]) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <Link
          href={`/biens/${item.slug}`}
          aria-label={`Voir la fiche ${item.reference}`}
          title="Voir la fiche"
          className={ICON_BTN}
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={() => {
            deleteProperty(item.id);
            flash(`Annonce ${item.reference} retirée.`);
          }}
          aria-label={`Supprimer ${item.reference}`}
          title="Supprimer"
          className={`${ICON_BTN} hover:bg-red-400/15 hover:text-red-200`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const chartPoints = useMemo(() => {
    const w = 560;
    const h = 180;
    const padX = 8;
    const padTop = 16;
    const padBottom = 28;
    const maxVal = 65;
    const pts = ACTIVITY_14D.map((d, i) => {
      const x = padX + (i / (ACTIVITY_14D.length - 1)) * (w - padX * 2);
      const y = h - padBottom - (d.value / maxVal) * (h - padTop - padBottom);
      return { x, y, ...d };
    });
    const linePath = pts.reduce((acc, p, i) => {
      if (i === 0) return `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      const prev = pts[i - 1];
      const cx = ((prev.x + p.x) / 2).toFixed(1);
      return `${acc} C${cx},${prev.y.toFixed(1)} ${cx},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }, "");
    const baseY = h - padBottom;
    const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${baseY} L${pts[0].x.toFixed(1)},${baseY} Z`;
    const total = ACTIVITY_14D.reduce((acc, d) => acc + d.value, 0);
    return { w, h, padTop, padBottom, baseY, pts, linePath, areaPath, total };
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

  const tabMeta: Record<
    CockpitTab,
    { title: string; accent: string; intro: string }
  > = {
    overview: {
      title: "Tableau de bord",
      accent: "agence",
      intro: "L'activité du portefeuille et des demandes, en direct.",
    },
    listings: {
      title: "Gestion des",
      accent: "annonces",
      intro: "Modifiez un prix ou un statut : la vitrine se met à jour aussitôt.",
    },
    map: {
      title: "Carte du",
      accent: "portefeuille",
      intro: "Tous les biens du 5e arrondissement, situés rue par rue.",
    },
    demandes: {
      title: "Demandes et",
      accent: "visites",
      intro: "Visites, estimations et prises de contact reçues depuis le site.",
    },
    financement: {
      title: "Simulateur de",
      accent: "financement",
      intro: "Mensualités, frais de notaire et rendement locatif indicatif.",
    },
  };

  const meta = tabMeta[activeTab];

  return (
    <div className="bg-pierre px-2 pb-2 pt-3 sm:px-3 sm:pb-3">
      <div className="relative isolate min-h-[calc(100vh-7rem)] overflow-clip rounded-4xl bg-night text-craie sm:rounded-5xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 -top-48 -z-10 h-[34rem] w-[34rem] rounded-full bg-laiton/[0.09] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-48 top-1/3 -z-10 h-[30rem] w-[30rem] rounded-full bg-ardoise-soft/40 blur-3xl"
        />

        <div className="mx-auto flex max-w-[1480px] flex-col gap-5 p-3 sm:p-5 lg:flex-row lg:gap-8 lg:p-6">
          <aside className="lg:w-[16.5rem] lg:shrink-0">
            <div className="rounded-full bg-white/[0.04] p-1.5 lg:sticky lg:top-24 lg:rounded-4xl lg:p-4">
              <div className="hidden px-2 pb-6 pt-2 lg:block">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-craie/50">Cockpit agence</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-200">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
                      <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </span>
                    En ligne
                  </span>
                </div>
                <p className="mt-1.5 font-display text-[1.75rem] font-light leading-tight tracking-tight">
                  Paris <span className="accent text-laiton-soft">5e</span>
                </p>
              </div>

              <nav
                aria-label="Navigation Espace agence"
                className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        setActiveTab(item.id);
                        e.currentTarget.scrollIntoView({
                          behavior: "smooth",
                          block: "nearest",
                          inline: "center",
                        });
                      }}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-11 shrink-0 items-center justify-between gap-3 rounded-full px-4 text-left text-[15px] transition-all duration-200 ${
                        active
                          ? "bg-craie font-medium text-ink shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]"
                          : "text-craie/65 hover:bg-white/[0.06] hover:text-craie"
                      }`}
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon
                          className={`h-[18px] w-[18px] ${
                            active ? "text-laiton" : "text-craie/45"
                          }`}
                          strokeWidth={1.75}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-medium tabular-nums ${
                            item.id === "demandes"
                              ? "bg-laiton text-night"
                              : active
                                ? "bg-ink/[0.07] text-ink/70"
                                : "bg-white/[0.08] text-craie/70"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-6 hidden space-y-1.5 lg:block">
                <button
                  type="button"
                  onClick={() => setShowForm((v) => !v)}
                  className="btn btn-laiton w-full"
                >
                  {showForm ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>{showForm ? "Fermer le formulaire" : "Publier un bien"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-sm w-full text-craie/60 hover:bg-white/[0.06] hover:text-craie"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Réinitialiser la démo</span>
                </button>

                <Link
                  href="/biens"
                  className="mt-3 flex items-center justify-between rounded-3xl bg-white/[0.04] px-4 py-3.5 text-sm text-craie/70 transition-colors hover:bg-white/[0.07] hover:text-craie"
                >
                  <span>
                    Voir le site public
                    <span className="block text-xs text-craie/40">
                      Synchronisé en direct
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-laiton-soft" />
                </Link>
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1 px-1 pb-6 sm:px-0 lg:py-3 lg:pr-2">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="min-w-0">
                <p className="text-sm text-craie/45">
                  Censier Immobilier · Espace agence
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <h1 className="font-display text-[2.25rem] font-light leading-[1.05] tracking-tight sm:text-5xl">
                    {meta.title}{" "}
                    <span className="accent text-laiton-soft">{meta.accent}</span>
                  </h1>
                  <InfoTip
                    tone="light"
                    text="Espace de démonstration synchronisé en direct avec le site public (localStorage). Toute modification de prix, de statut ou nouvelle annonce est immédiatement visible sur la vitrine."
                  />
                </div>
                <p className="mt-3 max-w-xl text-[15px] text-craie/55">
                  {meta.intro}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm((v) => !v)}
                  className={`btn ${showForm ? "btn-glass" : "btn-laiton"}`}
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
                  aria-label="Réinitialiser la démo"
                  className="btn btn-glass w-12 px-0 lg:hidden"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {showForm && (
              <form
                onSubmit={handleAdd}
                className="mt-8 animate-fade-up rounded-4xl bg-ardoise/80 p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] ring-1 ring-white/[0.06] sm:p-8"
              >
                <div className="mb-7 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-light tracking-tight sm:text-3xl">
                      Nouvelle annonce
                    </h2>
                    <p className="mt-1 text-sm text-craie/50">
                      Publiée instantanément sur la vitrine du site.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    aria-label="Fermer le formulaire"
                    className={ICON_BTN}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2 lg:col-span-2">
                    <label htmlFor="a-title" className={LABEL}>
                      Titre du bien
                    </label>
                    <input
                      id="a-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ex. Appartement 3 pièces vue jardin - Rue Monge"
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <label htmlFor="a-transaction" className={LABEL}>
                      Transaction
                    </label>
                    <select
                      id="a-transaction"
                      value={transaction}
                      onChange={(e) =>
                        setTransaction(e.target.value as TransactionType)
                      }
                      className={FIELD}
                    >
                      <option value="vente">Vente</option>
                      <option value="location">Location</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="a-cat" className={LABEL}>
                      Catégorie
                    </label>
                    <select
                      id="a-cat"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as PropertyCategory)
                      }
                      className={FIELD}
                    >
                      <option value="habitation">Habitation</option>
                      <option value="commercial">Local commercial</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="a-type" className={LABEL}>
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
                      className={FIELD}
                    >
                      <option value="Appartement">Appartement</option>
                      <option value="Studio">Studio</option>
                      <option value="Duplex">Duplex</option>
                      <option value="Local commercial">Local commercial</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="a-quarter" className={LABEL}>
                      Quartier Paris 5e
                    </label>
                    <select
                      id="a-quarter"
                      value={quarter}
                      onChange={(e) => setQuarter(e.target.value)}
                      className={FIELD}
                    >
                      {PARIS_5_QUARTERS.map((q) => (
                        <option key={q} value={q}>
                          {q}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="a-price" className={LABEL}>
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
                      className={`${FIELD} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label htmlFor="a-surface" className={LABEL}>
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
                      className={`${FIELD} tabular-nums`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="a-rooms" className={LABEL}>
                        Pièces
                      </label>
                      <input
                        id="a-rooms"
                        type="number"
                        min={1}
                        value={rooms}
                        onChange={(e) => setRooms(e.target.value)}
                        className={`${FIELD} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor="a-dpe" className={LABEL}>
                        DPE
                      </label>
                      <select
                        id="a-dpe"
                        value={dpe}
                        onChange={(e) => setDpe(e.target.value as EnergyClass)}
                        className={FIELD}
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
                    <label htmlFor="a-street" className={LABEL}>
                      Rue / emplacement
                    </label>
                    <input
                      id="a-street"
                      type="text"
                      value={streetHint}
                      onChange={(e) => setStreetHint(e.target.value)}
                      placeholder="Ex. Rue Monge, Paris 5e"
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <label htmlFor="a-floor" className={LABEL}>
                      Étage
                    </label>
                    <input
                      id="a-floor"
                      type="text"
                      value={floor}
                      onChange={(e) => setFloor(e.target.value)}
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <label htmlFor="a-status" className={LABEL}>
                      Statut initial
                    </label>
                    <select
                      id="a-status"
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as PropertyStatus)
                      }
                      className={FIELD}
                    >
                      <option value="disponible">Disponible</option>
                      <option value="exclusivite">Exclusivité</option>
                      <option value="sous-offre">Sous offre</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <span className={LABEL}>Photo principale</span>
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                      {IMAGE_PRESETS.slice(0, 6).map((preset) => {
                        const selected =
                          photoPreset === preset.url && !customPhotoUrl;
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => {
                              setPhotoPreset(preset.url);
                              setCustomPhotoUrl("");
                            }}
                            aria-pressed={selected}
                            className={`group relative overflow-hidden rounded-2xl text-left transition-all ${
                              selected
                                ? "ring-2 ring-laiton ring-offset-2 ring-offset-ardoise"
                                : "opacity-70 hover:opacity-100"
                            }`}
                          >
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-night/85 to-transparent px-2.5 pb-1.5 pt-5 text-[11px] text-craie">
                              {preset.label}
                            </span>
                            {selected && (
                              <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-laiton text-night">
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="url"
                      value={customPhotoUrl}
                      onChange={(e) => setCustomPhotoUrl(e.target.value)}
                      placeholder="Ou coller une URL photo externe (https://...)"
                      aria-label="URL photo externe"
                      className={`${FIELD} mt-3`}
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label htmlFor="a-desc" className={LABEL}>
                      Descriptif court
                    </label>
                    <textarea
                      id="a-desc"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Parquet point de Hongrie, cheminée, vue dégagée..."
                      className={`${FIELD} resize-none`}
                    />
                  </div>
                </div>

                <div className="mt-8 flex flex-col-reverse justify-end gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="btn text-craie/70 hover:bg-white/[0.06] hover:text-craie"
                  >
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-laiton px-7">
                    <span>Publier sur le site</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}

            {activeTab === "overview" && (
              <div className="mt-8 space-y-10 sm:mt-10">
                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                  <div className={`${CARD} p-5 sm:p-6`}>
                    <p className="text-sm text-craie/55">Annonces actives</p>
                    <p className="mt-6 whitespace-nowrap font-display text-[1.875rem] font-light tabular-nums tracking-tight sm:text-5xl">
                      {metrics.activeCount}
                      <span className="ml-1.5 text-xl text-craie/35 sm:text-2xl">
                        / {metrics.total}
                      </span>
                    </p>
                    <p className="mt-2 text-xs text-craie/40 sm:text-sm">
                      biens en ligne sur la vitrine
                    </p>
                  </div>

                  <div className="rounded-4xl bg-gradient-to-br from-laiton/30 via-laiton/[0.12] to-white/[0.03] p-5 sm:p-6">
                    <p className="text-sm text-laiton-soft/90">Volume en vente</p>
                    <p className="mt-6 whitespace-nowrap font-display text-[1.875rem] font-light tabular-nums tracking-tight text-craie sm:text-5xl">
                      {formatCompactPrice(metrics.portfolioVolume, "vente")}
                    </p>
                    <p className="mt-2 text-xs text-craie/50 sm:text-sm">
                      {metrics.activeSalesCount} biens à la vente
                    </p>
                  </div>

                  <div className={`${CARD} p-5 sm:p-6`}>
                    <p className="text-sm text-craie/55">Prix médian au m²</p>
                    <p className="mt-6 whitespace-nowrap font-display text-[1.875rem] font-light tabular-nums tracking-tight sm:text-5xl">
                      {new Intl.NumberFormat("fr-FR").format(metrics.medianSqm)}
                      <span className="ml-1 text-xl text-craie/35 sm:text-2xl">€</span>
                    </p>
                    <p className="mt-2 text-xs text-craie/40 sm:text-sm">
                      ventes actives, Paris 5e
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab("demandes")}
                    className={`${CARD} group p-5 text-left transition-colors hover:bg-white/[0.07] sm:p-6`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-craie/55">Demandes entrantes</p>
                      <ArrowUpRight className="h-4 w-4 text-craie/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-laiton-soft" />
                    </div>
                    <p className="mt-6 whitespace-nowrap font-display text-[1.875rem] font-light tabular-nums tracking-tight sm:text-5xl">
                      {metrics.totalLeads}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm">
                      {metrics.newLeads > 0 ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-laiton/20 px-2.5 py-0.5 text-laiton-soft">
                          <span className="h-1.5 w-1.5 rounded-full bg-laiton" />
                          {metrics.newLeads} à traiter
                        </span>
                      ) : (
                        <span className="text-craie/40">tout est traité</span>
                      )}
                    </p>
                  </button>
                </div>

                <section>
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-light tracking-tight">
                        Dernières annonces
                      </h2>
                      <p className="mt-1 text-sm text-craie/45">
                        Les quatre biens les plus récents du portefeuille.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("listings")}
                      className="btn btn-sm shrink-0 bg-white/[0.05] text-craie/80 hover:bg-white/10 hover:text-craie"
                    >
                      <span>Tout voir</span>
                      <span className="tabular-nums text-craie/45">
                        {properties.length}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {properties.slice(0, 4).map((item) => (
                      <Link
                        key={item.id}
                        href={`/biens/${item.slug}`}
                        className={`${CARD} group p-2 transition-colors hover:bg-white/[0.07]`}
                      >
                        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                            <StatusBadge status={item.status} />
                            <span className="glass-dark inline-flex h-7 items-center rounded-full px-2.5 text-xs tabular-nums text-craie">
                              {item.surface} m²
                            </span>
                          </div>
                        </div>
                        <div className="px-3 pb-3 pt-4">
                          <p className="text-xs text-craie/45">{item.quarter}</p>
                          <p className="mt-1 line-clamp-1 font-display text-lg tracking-tight">
                            {item.title}
                          </p>
                          <div className="mt-3 flex items-baseline justify-between gap-2">
                            <span className="text-[15px] font-medium tabular-nums">
                              {formatPrice(
                                item.price,
                                item.transaction,
                                item.chargesIncluded
                              )}
                            </span>
                            <span className="text-xs tabular-nums text-craie/40">
                              {formatPricePerSqm(item.price, item.surface)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className={`${CARD} p-5 sm:p-7 lg:col-span-7`}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-craie/55">
                          Consultations et demandes
                        </p>
                        <p className="mt-2 font-display text-4xl font-light tabular-nums tracking-tight">
                          {new Intl.NumberFormat("fr-FR").format(chartPoints.total)}
                          <span className="ml-2 text-base text-craie/40">
                            sur 14 jours
                          </span>
                        </p>
                      </div>
                      <span className="inline-flex h-8 items-center rounded-full bg-emerald-400/15 px-3 text-sm font-medium tabular-nums text-emerald-200">
                        +18 %
                      </span>
                    </div>

                    <svg
                      viewBox={`0 0 ${chartPoints.w} ${chartPoints.h}`}
                      className="mt-6 h-48 w-full overflow-visible"
                      role="img"
                      aria-label="Courbe d'activité sur 14 jours"
                    >
                      <defs>
                        <linearGradient
                          id="censierLaitonArea"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="var(--color-laiton)"
                            stopOpacity="0.32"
                          />
                          <stop
                            offset="100%"
                            stopColor="var(--color-laiton)"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>

                      {[0, 0.5, 1].map((ratio) => {
                        const y =
                          chartPoints.padTop +
                          ratio *
                            (chartPoints.h - chartPoints.padTop - chartPoints.padBottom);
                        return (
                          <line
                            key={ratio}
                            x1={0}
                            y1={y}
                            x2={chartPoints.w}
                            y2={y}
                            stroke="var(--color-craie)"
                            strokeOpacity="0.07"
                          />
                        );
                      })}

                      <path d={chartPoints.areaPath} fill="url(#censierLaitonArea)" />
                      <path
                        d={chartPoints.linePath}
                        fill="none"
                        stroke="var(--color-laiton-soft)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />

                      {chartPoints.pts.map((p, idx) => {
                        const last = idx === chartPoints.pts.length - 1;
                        return (
                          <g key={p.label}>
                            {last && (
                              <>
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r={10}
                                  fill="var(--color-laiton)"
                                  fillOpacity="0.2"
                                />
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r={4.5}
                                  fill="var(--color-craie)"
                                  stroke="var(--color-laiton)"
                                  strokeWidth="2"
                                />
                              </>
                            )}
                            {idx % 3 === 0 || last ? (
                              <text
                                x={p.x}
                                y={chartPoints.h - 6}
                                textAnchor={idx === 0 ? "start" : last ? "end" : "middle"}
                                fontSize="11"
                                fill="var(--color-craie)"
                                fillOpacity="0.4"
                              >
                                {p.label}
                              </text>
                            ) : null}
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className={`${CARD} p-5 sm:p-7 lg:col-span-5`}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-craie/55">Parc par quartier</p>
                        <p className="mt-2 font-display text-4xl font-light tabular-nums tracking-tight">
                          {properties.length}
                          <span className="ml-2 text-base text-craie/40">
                            biens, Paris 5e
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 space-y-4">
                      {quarterBreakdown.map((row) => {
                        const pct = Math.max(
                          12,
                          Math.round(
                            (row.count / Math.max(1, properties.length)) * 100
                          )
                        );
                        return (
                          <div key={row.name}>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="text-craie/80">{row.name}</span>
                              <span className="tabular-nums text-craie/50">
                                {row.count}
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-laiton to-laiton-soft"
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

            {activeTab === "listings" && (
              <div className="mt-8 space-y-5 sm:mt-10">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                  <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
                    {(
                      [
                        { id: "tous", label: "Tous" },
                        { id: "actifs", label: "Actifs" },
                        { id: "exclusivite", label: "Exclusivités" },
                        { id: "clos", label: "Vendus / loués" },
                      ] as const
                    ).map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setListingStatusFilter(pill.id)}
                        className={chipClass(listingStatusFilter === pill.id)}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 md:w-64 md:flex-none">
                      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-craie/40" />
                      <input
                        type="text"
                        value={listingSearch}
                        onChange={(e) => setListingSearch(e.target.value)}
                        placeholder="Rechercher réf, rue..."
                        aria-label="Filtrer les annonces"
                        className={`${FIELD} h-11 rounded-full pl-11 text-sm`}
                      />
                    </div>

                    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white/[0.05] p-1">
                      <button
                        type="button"
                        onClick={() => setListingView("table")}
                        aria-label="Vue tableau"
                        aria-pressed={listingView === "table"}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                          listingView === "table"
                            ? "bg-craie text-ink"
                            : "text-craie/60 hover:text-craie"
                        }`}
                      >
                        <List className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setListingView("grid")}
                        aria-label="Vue grille"
                        aria-pressed={listingView === "grid"}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                          listingView === "grid"
                            ? "bg-craie text-ink"
                            : "text-craie/60 hover:text-craie"
                        }`}
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {filteredListings.length === 0 ? (
                  <div className={`${CARD} px-6 py-16 text-center`}>
                    <p className="font-display text-xl font-light">
                      Aucune annonce ne correspond
                    </p>
                    <p className="mt-1 text-sm text-craie/45">
                      Modifiez le filtre ou la recherche.
                    </p>
                  </div>
                ) : listingView === "table" ? (
                  <>
                  <div className={`${CARD} space-y-1 p-2 md:hidden`}>
                    {filteredListings.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-3xl p-3 transition-colors hover:bg-white/[0.045]"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-14 w-16 shrink-0 rounded-2xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 font-display text-[15px] leading-snug tracking-tight">
                              {item.title}
                            </p>
                            <p className="mt-0.5 truncate text-xs tabular-nums text-craie/45">
                              {item.reference} · {item.quarter} · {item.surface} m²
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 pl-3">
                          {renderPrice(item)}
                          {editingPriceId !== item.id && (
                            <StatusSelect
                              label={`Statut de ${item.title}`}
                              value={item.status}
                              onChange={(next) =>
                                changeStatus(item.id, item.reference, next)
                              }
                            />
                          )}
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="pl-0.5 text-xs text-craie/40">
                            {item.transaction === "vente" ? "Vente" : "Location"}
                          </span>
                          {renderActions(item)}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className={`${CARD} hidden overflow-x-auto p-3 md:block`}>
                    <table className="w-full min-w-[860px] border-separate border-spacing-y-1 text-left text-sm">
                      <thead className="text-[13px] text-craie/40">
                        <tr>
                          <th className="px-4 pb-2 pt-3 font-normal">Bien</th>
                          <th className="px-4 pb-2 pt-3 font-normal">Quartier</th>
                          <th className="w-[16rem] px-4 pb-2 pt-3 font-normal">
                            Prix
                            <span className="ml-1.5 text-craie/30">
                              · cliquer pour modifier
                            </span>
                          </th>
                          <th className="px-4 pb-2 pt-3 font-normal">Statut</th>
                          <th className="px-4 pb-2 pt-3 text-right font-normal">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredListings.map((item) => (
                          <tr key={item.id} className="group">
                            <td className={TD}>
                              <div className="flex items-center gap-3.5">
                                <img
                                  src={item.images[0]}
                                  alt={item.title}
                                  className="h-14 w-20 shrink-0 rounded-2xl object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="max-w-[15rem] truncate font-display text-base tracking-tight">
                                    {item.title}
                                  </p>
                                  <p className="mt-0.5 text-xs tabular-nums text-craie/45">
                                    {item.reference} ·{" "}
                                    {item.transaction === "vente"
                                      ? "Vente"
                                      : "Location"}{" "}
                                    · {item.surface} m²
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className={`${TD} whitespace-nowrap text-craie/65`}>
                              {item.quarter}
                            </td>

                            <td className={TD}>{renderPrice(item)}</td>

                            <td className={TD}>
                              <StatusSelect
                                label={`Statut de ${item.title}`}
                                value={item.status}
                                onChange={(next) =>
                                  changeStatus(item.id, item.reference, next)
                                }
                              />
                            </td>

                            <td className={TD}>{renderActions(item)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredListings.map((item) => (
                      <div
                        key={item.id}
                        className={`${CARD} flex flex-col p-2 transition-colors hover:bg-white/[0.06]`}
                      >
                        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem]">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="glass-dark absolute left-2.5 top-2.5 inline-flex h-7 items-center rounded-full px-2.5 text-xs tabular-nums text-craie">
                            {item.reference}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col justify-between px-3 pb-2 pt-4">
                          <div>
                            <p className="text-xs text-craie/45">
                              {item.quarter} · {item.surface} m² · {item.rooms} p.
                            </p>
                            <h3 className="mt-1 font-display text-lg leading-snug tracking-tight">
                              {item.title}
                            </h3>
                            <p className="mt-2 text-base font-medium tabular-nums text-laiton-soft">
                              {formatPrice(
                                item.price,
                                item.transaction,
                                item.chargesIncluded
                              )}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2">
                            <StatusSelect
                              label={`Statut de ${item.title}`}
                              value={item.status}
                              onChange={(next) =>
                                changeStatus(item.id, item.reference, next)
                              }
                            />
                            <Link
                              href={`/biens/${item.slug}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-craie/70 transition-colors hover:bg-white/[0.06] hover:text-craie"
                            >
                              Voir la fiche
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "map" && (
              <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <PropertiesGoogleMap
                    properties={properties}
                    selectedId={activeMapProperty?.id || null}
                    onSelect={(p) => setSelectedMapId(p.id)}
                    tone="dark"
                    showPreview={false}
                    className="h-[440px] sm:h-[560px] lg:h-[640px]"
                  />
                </div>

                <div className="space-y-4 lg:col-span-4">
                  {activeMapProperty ? (
                    <div className={`${CARD} p-2`}>
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem]">
                        <img
                          src={activeMapProperty.images[0]}
                          alt={activeMapProperty.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute left-2.5 top-2.5">
                          <StatusBadge status={activeMapProperty.status} />
                        </div>
                      </div>
                      <div className="px-3 pb-3 pt-4">
                        <p className="text-xs text-craie/45">
                          {activeMapProperty.reference} · {activeMapProperty.quarter}
                        </p>
                        <h2 className="mt-1 font-display text-2xl font-light leading-tight tracking-tight">
                          {activeMapProperty.title}
                        </h2>
                        <p className="mt-3 text-xl font-medium tabular-nums">
                          {formatPrice(
                            activeMapProperty.price,
                            activeMapProperty.transaction,
                            activeMapProperty.chargesIncluded
                          )}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {[
                            `${activeMapProperty.surface} m²`,
                            `${activeMapProperty.rooms} p.`,
                            activeMapProperty.floor,
                            `DPE ${activeMapProperty.dpe}`,
                          ].map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex h-7 items-center rounded-full bg-white/[0.06] px-2.5 text-xs tabular-nums text-craie/70"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-3 rounded-3xl bg-white/[0.04] p-2 pl-4">
                          <label htmlFor="map-status" className="text-sm text-craie/55">
                            Statut en ligne
                          </label>
                          <StatusSelect
                            id="map-status"
                            value={activeMapProperty.status}
                            onChange={(next) => {
                              updateStatus(activeMapProperty.id, next);
                              flash(
                                `${activeMapProperty.reference} mis à jour depuis la carte.`
                              );
                            }}
                          />
                        </div>

                        <Link
                          href={`/biens/${activeMapProperty.slug}`}
                          className="btn btn-laiton mt-3 w-full"
                        >
                          <span>Ouvrir la fiche vitrine</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  ) : null}

                  <div className={`${CARD} p-2`}>
                    <p className="px-3 pb-1 pt-3 text-sm text-craie/45">
                      Tous les biens
                    </p>
                    <div className="no-scrollbar max-h-[19rem] space-y-0.5 overflow-y-auto">
                      {properties.map((p) => {
                        const active = p.id === activeMapProperty?.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedMapId(p.id)}
                            aria-pressed={active}
                            className={`flex w-full items-center gap-3 rounded-3xl p-2 text-left transition-colors ${
                              active ? "bg-white/[0.08]" : "hover:bg-white/[0.05]"
                            }`}
                          >
                            <img
                              src={p.images[0]}
                              alt=""
                              className="h-11 w-11 shrink-0 rounded-2xl object-cover"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm">
                                {p.title}
                              </span>
                              <span className="block text-xs text-craie/45">
                                {p.quarter}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 pr-2 text-sm font-medium tabular-nums ${
                                active ? "text-laiton-soft" : "text-craie/70"
                              }`}
                            >
                              {formatCompactPrice(p.price, p.transaction)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "demandes" && (
              <div className="mt-8 space-y-5 sm:mt-10">
                <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
                  {(
                    [
                      { id: "tous", label: "Toutes", count: leads.length },
                      {
                        id: "visite",
                        label: "Visites",
                        count: leads.filter((l) => l.kind === "visite").length,
                      },
                      {
                        id: "estimation",
                        label: "Estimations",
                        count: leads.filter((l) => l.kind === "estimation").length,
                      },
                      {
                        id: "contact",
                        label: "Contacts",
                        count: leads.filter((l) => l.kind === "contact").length,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setLeadFilter(f.id)}
                      className={chipClass(leadFilter === f.id)}
                    >
                      {f.label}
                      <span
                        className={`tabular-nums ${
                          leadFilter === f.id ? "text-ink/45" : "text-craie/40"
                        }`}
                      >
                        {f.count}
                      </span>
                    </button>
                  ))}
                </div>

                {filteredLeads.length === 0 ? (
                  <div className={`${CARD} px-6 py-16 text-center`}>
                    <p className="font-display text-xl font-light">
                      Aucune demande pour le moment
                    </p>
                    <p className="mt-1 text-sm text-craie/45">
                      Les demandes envoyées depuis le site apparaîtront ici.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredLeads.map((lead) => {
                      const initials = lead.name
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase())
                        .join("");
                      return (
                        <div
                          key={lead.id}
                          className={`${CARD} grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4 p-5 transition-colors hover:bg-white/[0.06] sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-5 sm:p-6`}
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-laiton/15 font-display text-base text-laiton-soft sm:h-12 sm:w-12 sm:text-lg">
                            {initials}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="mr-1 font-display text-xl tracking-tight">
                                {lead.name}
                              </p>
                              <span className="inline-flex h-7 items-center rounded-full bg-white/[0.07] px-2.5 text-xs text-craie/75">
                                {LEAD_KIND_LABEL[lead.kind]}
                              </span>
                              {lead.propertyRef && (
                                <span className="text-xs tabular-nums text-craie/45">
                                  Réf. {lead.propertyRef}
                                </span>
                              )}
                            </div>

                            <p className="mt-2 text-[15px] text-craie/80">
                              {lead.subject}
                              {lead.propertyTitle ? ` · ${lead.propertyTitle}` : ""}
                            </p>

                            {lead.details && (
                              <p className="mt-1 text-sm text-craie/50">
                                {lead.details}
                              </p>
                            )}

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <a
                                href={`tel:${lead.phone.replace(/\s+/g, "")}`}
                                className="inline-flex h-9 items-center gap-2 rounded-full bg-white/[0.05] px-3.5 text-sm tabular-nums text-craie/75 transition-colors hover:bg-white/10 hover:text-craie"
                              >
                                <Phone className="h-3.5 w-3.5 text-laiton-soft" />
                                {lead.phone}
                              </a>
                              <a
                                href={`mailto:${lead.email}`}
                                className="inline-flex h-9 min-w-0 items-center gap-2 rounded-full bg-white/[0.05] px-3.5 text-sm text-craie/75 transition-colors hover:bg-white/10 hover:text-craie"
                              >
                                <Mail className="h-3.5 w-3.5 shrink-0 text-laiton-soft" />
                                <span className="truncate">{lead.email}</span>
                              </a>
                            </div>
                          </div>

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
                            className={`col-start-2 h-9 shrink-0 cursor-pointer self-start justify-self-start rounded-full sm:col-start-3 sm:row-start-1 pl-3.5 text-[13px] font-medium transition-colors hover:brightness-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-laiton/60 [&>option]:bg-ardoise [&>option]:text-craie ${
                              LEAD_STATUS_STYLE[lead.status]
                            }`}
                          >
                            {(Object.keys(LEAD_STATUS_LABEL) as LeadStatus[]).map(
                              (s) => (
                                <option key={s} value={s}>
                                  {LEAD_STATUS_LABEL[s]}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "financement" && (
              <div className="mt-8 sm:mt-10">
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

      {notice && (
        <div
          role="status"
          className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4"
        >
          <div className="inline-flex animate-fade-up items-center gap-2.5 rounded-full bg-craie py-2.5 pl-2.5 pr-5 text-sm font-medium text-ink shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-laiton text-night">
              <Check className="h-4 w-4" />
            </span>
            <span>{notice}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EspaceAgencePage() {
  return (
    <Suspense
      fallback={
        <div className="bg-pierre px-2 pb-2 pt-3 sm:px-3 sm:pb-3">
          <div className="min-h-[calc(100vh-7rem)] rounded-4xl bg-night px-6 py-16 text-sm text-craie/60 sm:rounded-5xl">
            Chargement du cockpit agence...
          </div>
        </div>
      }
    >
      <EspaceAgenceContent />
    </Suspense>
  );
}
