"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Phone,
  Scale,
  TrainFront,
} from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import {
  formatPrice,
  formatPricePerSqm,
  getStatusLabel,
} from "@/data/properties";
import { AGENCY } from "@/lib/agency";
import { EnergyLabel } from "@/components/EnergyLabel";
import { Paris5Map } from "@/components/Paris5Map";
import { FinancingSimulator } from "@/components/FinancingSimulator";
import { InfoTip } from "@/components/InfoTip";

export default function PropertyDetailPage() {
  const params = useParams<{ slug: string }>();
  const {
    getBySlug,
    favorites,
    toggleFavorite,
    compareIds,
    toggleCompare,
    addLead,
  } = useProperties();
  const property = getBySlug(params.slug);

  const [activeImage, setActiveImage] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [slot, setSlot] = useState("En semaine (10h - 14h)");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-serif text-4xl text-[#16212B]">
          Bien introuvable
        </h1>
        <Link
          href="/biens"
          className="mt-8 inline-flex items-center gap-2 bg-[#1B2A36] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour au catalogue</span>
        </Link>
      </div>
    );
  }

  const images = property.images.length > 0 ? property.images : [];
  const safeIndex = activeImage < images.length ? activeImage : 0;
  const isClosed = property.status === "vendu" || property.status === "loue";
  const isFav = favorites.includes(property.id);
  const isComparing = compareIds.includes(property.id);

  function prevImg() {
    setActiveImage((i) => (i === 0 ? images.length - 1 : i - 1));
  }

  function nextImg() {
    setActiveImage((i) => (i === images.length - 1 ? 0 : i + 1));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!property) return;
    addLead({
      kind: "visite",
      name,
      phone,
      email,
      subject: slot,
      propertyRef: property.reference,
      propertyTitle: property.title,
      details: message,
    });
    setSubmitted(true);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/biens"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#55626E] transition-colors hover:text-[#1B2A36]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Catalogue des biens</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleCompare(property.id)}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
              isComparing
                ? "border-[#B8965A] bg-[#B8965A] text-[#14202A]"
                : "border-[#1B2A36]/20 bg-white text-[#1B2A36] hover:border-[#1B2A36]"
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>{isComparing ? "Dans le comparateur" : "Comparer"}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(property.id)}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
              isFav
                ? "border-[#B8965A] bg-[#1B2A36] text-[#D6BC88]"
                : "border-[#1B2A36]/20 bg-white text-[#1B2A36] hover:border-[#1B2A36]"
            }`}
          >
            <Heart
              className="h-3.5 w-3.5"
              fill={isFav ? "currentColor" : "none"}
            />
            <span>{isFav ? "Sauvegardé" : "Sauvegarder"}</span>
          </button>
        </div>
      </div>

      {/* En-tête fiche */}
      <div className="mt-6 flex flex-col justify-between gap-6 border-b border-[#1B2A36]/13 pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#1B2A36] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#FAF8F4]">
              {property.transaction === "vente" ? "Vente" : "Location"}
            </span>
            {property.status !== "disponible" && (
              <span className="bg-[#B8965A] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#14202A]">
                {getStatusLabel(property.status)}
              </span>
            )}
            <span className="font-num text-xs text-[#55626E]">
              Réf. {property.reference}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#16212B] sm:text-5xl">
            {property.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[#55626E]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#B8965A]" />
              {property.streetHint}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TrainFront className="h-4 w-4 text-[#B8965A]" />
              {property.metro}
            </span>
          </div>
        </div>

        <div className="lg:text-right">
          <p
            className={`font-num text-3xl font-semibold tracking-[-0.01em] sm:text-[2.15rem] ${
              isClosed ? "text-[#55626E] line-through" : "text-[#1B2A36]"
            }`}
          >
            {formatPrice(
              property.price,
              property.transaction,
              property.chargesIncluded
            )}
          </p>
          {property.transaction === "vente" && (
            <p className="mt-1 font-num text-xs text-[#55626E]">
              {formatPricePerSqm(property.price, property.surface)}
            </p>
          )}
          {property.transaction === "location" && property.monthlyCharges && (
            <p className="mt-1 font-num text-xs text-[#55626E]">
              Charges : {property.monthlyCharges} € / mois
            </p>
          )}
        </div>
      </div>

      {/* Galerie photo interactive */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#1B2A36]/13 bg-[#1B2A36]/5">
            {images[safeIndex] && (
              <img
                src={images[safeIndex]}
                alt={`${property.title} - vue ${safeIndex + 1}`}
                className="h-full w-full object-cover"
              />
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevImg}
                  aria-label="Photo précédente"
                  className="absolute left-3 top-1/2 -translate-y-1/2 border border-[#FAF8F4]/30 bg-[#14202A]/75 p-2.5 text-[#FAF8F4] transition-colors hover:bg-[#14202A]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextImg}
                  aria-label="Photo suivante"
                  className="absolute right-3 top-1/2 -translate-y-1/2 border border-[#FAF8F4]/30 bg-[#14202A]/75 p-2.5 text-[#FAF8F4] transition-colors hover:bg-[#14202A]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute bottom-3 right-3 bg-[#14202A]/80 px-2.5 py-1 font-num text-xs text-[#FAF8F4]">
                  {safeIndex + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  aria-label={`Afficher photo ${idx + 1}`}
                  className={`aspect-[4/3] overflow-hidden border transition-all ${
                    safeIndex === idx
                      ? "border-[#1B2A36] ring-1 ring-[#1B2A36]"
                      : "border-[#1B2A36]/15 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={src}
                    alt={`Miniature ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Caractéristiques clés */}
          <div className="mt-10 grid grid-cols-2 border border-[#1B2A36]/13 bg-white sm:grid-cols-4">
            <div className="border-b border-r border-[#1B2A36]/13 p-4 sm:border-b-0">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
                Surface
              </p>
              <p className="mt-1 font-num text-lg font-medium text-[#1B2A36]">
                {property.surface} m²
              </p>
            </div>
            <div className="border-b border-[#1B2A36]/13 p-4 sm:border-b-0 sm:border-r">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
                Pièces
              </p>
              <p className="mt-1 font-num text-lg font-medium text-[#1B2A36]">
                {property.rooms}
              </p>
            </div>
            <div className="border-r border-[#1B2A36]/13 p-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
                Étage
              </p>
              <p className="mt-1 text-sm font-medium text-[#1B2A36]">
                {property.floor}
              </p>
            </div>
            <div className="p-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#55626E]">
                Quartier
              </p>
              <p className="mt-1 text-sm font-medium text-[#1B2A36]">
                {property.quarter}
              </p>
            </div>
          </div>

          {/* Présentation */}
          <div className="mt-10">
            <h2 className="font-serif text-2xl font-normal text-[#16212B]">
              Présentation
            </h2>
            <p className="mt-4 leading-relaxed text-[#16212B]/85">
              {property.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {property.features.map((feat) => (
                <span
                  key={feat}
                  className="border border-[#1B2A36]/15 bg-[#F3EFE6] px-3 py-1.5 text-xs text-[#1B2A36]"
                >
                  {feat}
                </span>
              ))}
            </div>
          </div>

          {/* Simulateur de financement (pour les ventes) */}
          {property.transaction === "vente" && (
            <div className="mt-12">
              <FinancingSimulator
                key={property.id}
                initialPrice={property.price}
                tone="light"
              />
            </div>
          )}

          {/* DPE / GES */}
          <div className="mt-12">
            <div className="mb-4 flex items-center gap-2">
              <h2 className="font-serif text-2xl font-normal text-[#16212B]">
                Diagnostics énergétiques
              </h2>
              <InfoTip text="Valeurs DPE et GES indicatives présentées pour cette annonce de démonstration." />
            </div>
            <EnergyLabel
              dpe={property.dpe}
              dpeValue={property.dpeValue}
              ges={property.ges}
              gesValue={property.gesValue}
            />
          </div>

          {/* Localisation Paris 5e */}
          <div className="mt-12">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-normal text-[#16212B]">
                Localisation - Paris 5e
              </h2>
              <span className="font-num text-xs text-[#55626E]">
                {property.metro}
              </span>
            </div>
            <Paris5Map
              highlight={{
                x: property.coordinates.x,
                y: property.coordinates.y,
                label: property.quarter,
              }}
            />
          </div>
        </div>

        {/* Formulaire demande de visite / rappel */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 border border-[#1B2A36]/15 bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#1B2A36]/12 pb-4">
              <h2 className="font-serif text-2xl font-normal text-[#16212B]">
                Demander une visite
              </h2>
              <InfoTip
                align="right"
                text="En mode démo, cette demande est immédiatement visible dans l'onglet Demandes de l'Espace agence."
              />
            </div>

            {submitted ? (
              <div className="mt-6 border border-[#1B2A36]/15 bg-[#F3EFE6] p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-[#1B2A36]">
                  <Check className="h-4 w-4 text-[#B8965A]" />
                  <span>Demande enregistrée</span>
                </div>
                <p className="mt-2 font-num text-xs text-[#55626E]">
                  Réf. {property.reference} - {slot}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Link
                    href="/espace-agence?tab=demandes"
                    className="text-xs font-medium uppercase tracking-[0.12em] text-[#B8965A] underline underline-offset-4"
                  >
                    Voir dans l&apos;Espace agence
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-xs uppercase tracking-[0.12em] text-[#1B2A36] underline underline-offset-4"
                  >
                    Nouvelle demande
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="v-name"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                  >
                    Nom complet
                  </label>
                  <input
                    id="v-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Camille Laurent"
                    className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="v-phone"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                  >
                    Téléphone
                  </label>
                  <input
                    id="v-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 12 34 56 78"
                    className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-num text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="v-email"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                  >
                    Email
                  </label>
                  <input
                    id="v-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@exemple.fr"
                    className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="v-slot"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                  >
                    Disponibilité
                  </label>
                  <select
                    id="v-slot"
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                    className="h-10 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  >
                    <option>En semaine (10h - 14h)</option>
                    <option>En semaine (14h - 19h)</option>
                    <option>Rappel téléphonique immédiat</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="v-msg"
                    className="mb-1 block text-[11px] uppercase tracking-[0.1em] text-[#55626E]"
                  >
                    Message (optionnel)
                  </label>
                  <textarea
                    id="v-msg"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`Bonjour, je souhaite visiter le bien ${property.reference}.`}
                    className="w-full border border-[#1B2A36]/18 bg-[#FAF8F4] p-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1B2A36] py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] transition-colors hover:bg-[#253847]"
                >
                  Demander une visite
                </button>
              </form>
            )}

            <div className="mt-6 border-t border-[#1B2A36]/12 pt-5">
              <a
                href={AGENCY.phoneHref}
                className="flex w-full items-center justify-center gap-2 border border-[#1B2A36]/25 py-3 font-num text-xs tracking-wider text-[#1B2A36] transition-colors hover:border-[#1B2A36]"
              >
                <Phone className="h-3.5 w-3.5 text-[#B8965A]" />
                <span>{AGENCY.phone}</span>
              </a>
              <p className="mt-2.5 text-center text-xs text-[#55626E]">
                {AGENCY.fullAddress} - {AGENCY.hours}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
