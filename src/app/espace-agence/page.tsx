"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import { formatPrice, getStatusLabel } from "@/data/properties";
import {
  EnergyClass,
  IMAGE_PRESETS,
  PARIS_5_QUARTERS,
  PropertyCategory,
  PropertyStatus,
  TransactionType,
} from "@/types/property";
import { InfoTip } from "@/components/InfoTip";

const STATUS_OPTIONS: { value: PropertyStatus; label: string }[] = [
  { value: "disponible", label: "Disponible" },
  { value: "exclusivite", label: "Exclusivité" },
  { value: "sous-offre", label: "Sous offre" },
  { value: "vendu", label: "Vendu" },
  { value: "loue", label: "Loué" },
];

const ENERGY_CLASSES: EnergyClass[] = ["A", "B", "C", "D", "E", "F", "G"];

export default function EspaceAgencePage() {
  const {
    properties,
    addProperty,
    updatePrice,
    updateStatus,
    deleteProperty,
    resetProperties,
  } = useProperties();

  const [formOpen, setFormOpen] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState<string>("");
  const [toast, setToast] = useState<{
    message: string;
    slug?: string;
  } | null>(null);

  // État formulaire création
  const [title, setTitle] = useState("");
  const [transaction, setTransaction] = useState<TransactionType>("vente");
  const [category, setCategory] = useState<PropertyCategory>("habitation");
  const [propertyType, setPropertyType] = useState("Appartement");
  const [status, setStatus] = useState<PropertyStatus>("exclusivite");
  const [quarter, setQuarter] = useState<string>(PARIS_5_QUARTERS[0]);
  const [price, setPrice] = useState("895000");
  const [surface, setSurface] = useState("68");
  const [rooms, setRooms] = useState("3");
  const [floor, setFloor] = useState("3e étage avec ascenseur");
  const [dpe, setDpe] = useState<EnergyClass>("C");
  const [ges, setGes] = useState<EnergyClass>("C");
  const [image, setImage] = useState<string>(IMAGE_PRESETS[0].url);
  const [description, setDescription] = useState("");

  const stats = useMemo(() => {
    const total = properties.length;
    const vente = properties.filter((p) => p.transaction === "vente").length;
    const location = properties.filter(
      (p) => p.transaction === "location"
    ).length;
    const closed = properties.filter(
      (p) => p.status === "vendu" || p.status === "loue"
    ).length;
    return { total, vente, location, closed };
  }, [properties]);

  function notify(message: string, slug?: string) {
    setToast({ message, slug });
  }

  function startEditPrice(id: string, currentPrice: number) {
    setEditingPriceId(id);
    setPriceDraft(String(currentPrice));
  }

  function commitPrice(id: string) {
    const num = Number(priceDraft);
    if (!Number.isNaN(num) && num > 0) {
      updatePrice(id, num);
      notify("Prix mis à jour sur le site.");
    }
    setEditingPriceId(null);
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericSurface = Number(surface);
    const numericRooms = Number(rooms);
    if (!title.trim() || !numericPrice || !numericSurface) return;

    const created = addProperty({
      title,
      transaction,
      category,
      propertyType: category === "commercial" ? "Local commercial" : propertyType,
      status,
      price: numericPrice,
      surface: numericSurface,
      rooms: numericRooms || 1,
      floor,
      quarter,
      streetHint: `${quarter}, 75005 Paris`,
      metro: "Censier-Daubenton (L7)",
      dpe,
      ges,
      image,
      description,
      features: [quarter, "Paris 5e", floor],
    });

    setTitle("");
    setDescription("");
    setFormOpen(false);
    notify(`Annonce ${created.reference} publiée en ligne.`, created.slug);
  }

  function handleReset() {
    resetProperties();
    notify("Annonces de démonstration réinitialisées.");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1B2A36]/13 pb-6 sm:flex-row sm:items-end">
        <div className="flex items-center gap-2.5">
          <h1 className="font-serif text-4xl font-normal tracking-tight text-[#16212B] sm:text-5xl">
            Espace agence
          </h1>
          <InfoTip text="Démonstration de gestion d'annonces en autonomie : chaque publication, changement de prix ou passage en Vendu / Loué est enregistré en local (localStorage) et visible immédiatement sur le site." />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 border border-[#1B2A36]/22 bg-white px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-[#55626E] transition-colors hover:border-[#1B2A36] hover:text-[#1B2A36]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Réinitialiser la démo</span>
          </button>

          <button
            type="button"
            onClick={() => setFormOpen((v) => !v)}
            className="inline-flex items-center gap-2 bg-[#1B2A36] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] transition-colors hover:bg-[#253847]"
          >
            {formOpen ? (
              <>
                <X className="h-4 w-4 text-[#C9AA71]" />
                <span>Fermer</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 text-[#C9AA71]" />
                <span>Publier une annonce</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Notification retour immédiat */}
      {toast && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#B8965A]/45 bg-[#1B2A36] px-5 py-3.5 text-sm text-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#D6BC88]" />
            <span>{toast.message}</span>
          </div>
          <div className="flex items-center gap-4">
            {toast.slug && (
              <Link
                href={`/biens/${toast.slug}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#D6BC88] underline underline-offset-4 hover:text-[#FAF8F4]"
              >
                <span>Voir la fiche</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Fermer la notification"
              className="text-[#FAF8F4]/60 hover:text-[#FAF8F4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Formulaire de publication rapide */}
      {formOpen && (
        <form
          onSubmit={handleCreate}
          className="mt-6 border border-[#1B2A36]/20 bg-white p-6 sm:p-8"
        >
          <div className="mb-6 flex items-center justify-between border-b border-[#1B2A36]/12 pb-4">
            <h2 className="font-serif text-2xl font-normal text-[#16212B]">
              Nouvelle annonce
            </h2>
            <span className="font-mono text-xs uppercase tracking-wider text-[#B8965A]">
              Publication immédiate
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="n-title"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Titre du bien
              </label>
              <input
                id="n-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Trois-pièces haussmannien - Place Monge"
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="n-transaction"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Transaction
              </label>
              <select
                id="n-transaction"
                value={transaction}
                onChange={(e) =>
                  setTransaction(e.target.value as TransactionType)
                }
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              >
                <option value="vente">Vente</option>
                <option value="location">Location</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="n-category"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Catégorie
              </label>
              <select
                id="n-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as PropertyCategory)
                }
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              >
                <option value="habitation">Habitation</option>
                <option value="commercial">Local commercial</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="n-quarter"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Quartier Paris 5e
              </label>
              <select
                id="n-quarter"
                value={quarter}
                onChange={(e) => setQuarter(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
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
                htmlFor="n-price"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                {transaction === "location" ? "Loyer (€ / mois)" : "Prix (€)"}
              </label>
              <input
                id="n-price"
                type="number"
                required
                min={100}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="n-surface"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Surface (m²)
              </label>
              <input
                id="n-surface"
                type="number"
                required
                min={8}
                value={surface}
                onChange={(e) => setSurface(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="n-rooms"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Pièces
              </label>
              <input
                id="n-rooms"
                type="number"
                min={1}
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="n-type"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Type
              </label>
              <select
                id="n-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              >
                <option value="Appartement">Appartement</option>
                <option value="Studio">Studio</option>
                <option value="Duplex">Duplex</option>
                <option value="Local commercial">Local commercial</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="n-floor"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Étage
              </label>
              <input
                id="n-floor"
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="n-dpe"
                  className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                >
                  DPE
                </label>
                <select
                  id="n-dpe"
                  value={dpe}
                  onChange={(e) => setDpe(e.target.value as EnergyClass)}
                  className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
                >
                  {ENERGY_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="n-ges"
                  className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                >
                  GES
                </label>
                <select
                  id="n-ges"
                  value={ges}
                  onChange={(e) => setGes(e.target.value as EnergyClass)}
                  className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-2 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
                >
                  {ENERGY_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="n-status"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Statut initial
              </label>
              <select
                id="n-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="n-photo"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Photo principale
              </label>
              <select
                id="n-photo"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              >
                {IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="n-desc"
                className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
              >
                Description
              </label>
              <input
                id="n-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Parquet point de Hongrie, double séjour, proche métro..."
                className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#1B2A36]/12 pt-5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="border border-[#1B2A36]/20 px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#55626E] hover:text-[#1B2A36]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="bg-[#1B2A36] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#253847]"
            >
              Publier sur le site
            </button>
          </div>
        </form>
      )}

      {/* Chiffres clés */}
      <div className="mt-8 grid grid-cols-2 border border-[#1B2A36]/13 bg-white sm:grid-cols-4">
        <div className="border-b border-r border-[#1B2A36]/13 p-5 sm:border-b-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
            Annonces en ligne
          </p>
          <p className="mt-1 font-serif text-3xl text-[#1B2A36]">
            {stats.total}
          </p>
        </div>
        <div className="border-b border-[#1B2A36]/13 p-5 sm:border-b-0 sm:border-r">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
            Vente
          </p>
          <p className="mt-1 font-serif text-3xl text-[#1B2A36]">
            {stats.vente}
          </p>
        </div>
        <div className="border-r border-[#1B2A36]/13 p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
            Location
          </p>
          <p className="mt-1 font-serif text-3xl text-[#1B2A36]">
            {stats.location}
          </p>
        </div>
        <div className="p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
            Vendus / Loués
          </p>
          <p className="mt-1 font-serif text-3xl text-[#B8965A]">
            {stats.closed}
          </p>
        </div>
      </div>

      {/* Tableau de gestion */}
      <div className="mt-8 overflow-x-auto border border-[#1B2A36]/13 bg-white">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#1B2A36]/13 bg-[#F3EFE6] font-mono text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
              <th className="px-4 py-3.5 font-medium">Bien</th>
              <th className="px-4 py-3.5 font-medium">Type</th>
              <th className="px-4 py-3.5 font-medium">Prix</th>
              <th className="px-4 py-3.5 font-medium">Statut</th>
              <th className="px-4 py-3.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1B2A36]/10 text-sm">
            {properties.map((item) => {
              const isEditing = editingPriceId === item.id;
              return (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-[#FAF8F4]/70"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="h-12 w-16 shrink-0 object-cover border border-[#1B2A36]/12"
                      />
                      <div>
                        <p className="font-serif text-lg leading-tight text-[#16212B]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#55626E]">
                          {item.reference} - {item.quarter} - {item.surface} m²
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <span className="inline-block border border-[#1B2A36]/18 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#1B2A36]">
                      {item.transaction === "vente" ? "Vente" : "Location"}
                    </span>
                    {item.category === "commercial" && (
                      <span className="ml-1.5 font-mono text-[11px] text-[#55626E]">
                        Commerce
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={100}
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitPrice(item.id);
                            if (e.key === "Escape") setEditingPriceId(null);
                          }}
                          aria-label="Nouveau prix"
                          autoFocus
                          className="h-8 w-32 border border-[#1B2A36] bg-white px-2 font-mono text-xs text-[#16212B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitPrice(item.id)}
                          aria-label="Valider le prix"
                          className="inline-flex h-8 w-8 items-center justify-center bg-[#1B2A36] text-[#FAF8F4] hover:bg-[#253847]"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          aria-label="Annuler"
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#1B2A36]/20 text-[#55626E] hover:text-[#1B2A36]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEditPrice(item.id, item.price)}
                        className="group inline-flex items-center gap-2 font-mono text-xs font-medium text-[#1B2A36] hover:text-[#B8965A]"
                      >
                        <span>
                          {formatPrice(
                            item.price,
                            item.transaction,
                            item.chargesIncluded
                          )}
                        </span>
                        <Pencil className="h-3 w-3 opacity-45 transition-opacity group-hover:opacity-100" />
                      </button>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Statut de ${item.title}`}
                      value={item.status}
                      onChange={(e) => {
                        const next = e.target.value as PropertyStatus;
                        updateStatus(item.id, next);
                        notify(
                          `${item.reference} passé en « ${getStatusLabel(next)} ».`
                        );
                      }}
                      className={`h-8 border px-2.5 text-xs font-medium focus:outline-none ${
                        item.status === "vendu" || item.status === "loue"
                          ? "border-[#14202A] bg-[#14202A] text-[#D6BC88]"
                          : item.status === "exclusivite"
                            ? "border-[#B8965A] bg-[#F3EFE6] text-[#1B2A36]"
                            : "border-[#1B2A36]/20 bg-[#FAF8F4] text-[#16212B]"
                      }`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/biens/${item.slug}`}
                        aria-label={`Voir la fiche ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#1B2A36]/18 text-[#1B2A36] transition-colors hover:border-[#1B2A36] hover:bg-[#1B2A36] hover:text-[#FAF8F4]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          deleteProperty(item.id);
                          notify(`Annonce ${item.reference} supprimée.`);
                        }}
                        aria-label={`Supprimer ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#1B2A36]/18 text-[#55626E] transition-colors hover:border-red-700 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
