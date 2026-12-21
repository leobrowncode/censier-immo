"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Footprints,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Scale,
  TrainFront,
  X,
} from "lucide-react";
import { useProperties } from "@/context/PropertiesContext";
import { formatPrice, formatPricePerSqm, getStatusLabel } from "@/data/properties";
import { calculateMortgage, formatEuros } from "@/lib/finance";
import { AGENCY } from "@/lib/agency";
import {
  AGENCY_GEO,
  getPropertyGeo,
  googleDirectionsLink,
  googleMapsLink,
  walkingMinutes,
} from "@/lib/geo";
import { EnergyLabel } from "@/components/EnergyLabel";
import { FinancingSimulator } from "@/components/FinancingSimulator";
import { PropertiesGoogleMap } from "@/components/PropertiesGoogleMap";

const SLOTS = ["En semaine, 10h – 14h", "En semaine, 14h – 19h", "Être rappelé rapidement"];

export default function PropertyDetailPage() {
  const params = useParams<{ slug: string }>();
  const { getBySlug, favorites, toggleFavorite, compareIds, toggleCompare, addLead } =
    useProperties();
  const property = getBySlug(params.slug);

  const [lightbox, setLightbox] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [slot, setSlot] = useState(SLOTS[0]);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const imageCount = property?.images.length ?? 0;

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % imageCount));
      if (e.key === "ArrowLeft")
        setLightbox((i) => (i === null ? i : (i - 1 + imageCount) % imageCount));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, imageCount]);

  if (!property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center sm:px-6">
        <h1 className="font-display text-5xl font-light tracking-tight">
          Ce bien n&apos;est <span className="accent">plus en ligne.</span>
        </h1>
        <Link href="/biens" className="btn btn-primary mt-10">
          <ArrowLeft className="h-4 w-4" />
          Retour au catalogue
        </Link>
      </div>
    );
  }

  const images = property.images;
  const isClosed = property.status === "vendu" || property.status === "loue";
  const isFav = favorites.includes(property.id);
  const isComparing = compareIds.includes(property.id);
  const geo = getPropertyGeo(property);
  const minutes = walkingMinutes(AGENCY_GEO, geo);
  const monthly =
    property.transaction === "vente" ? calculateMortgage(property.price).monthlyPayment : null;
  const [shortTitle, titleSuffix] = property.title.split(" - ");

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

  const facts = [
    { label: "Surface", value: `${property.surface} m²` },
    {
      label: property.category === "commercial" ? "Niveaux" : "Pièces",
      value: property.category === "commercial" ? property.floor : String(property.rooms),
    },
    ...(property.bedrooms ? [{ label: "Chambres", value: String(property.bedrooms) }] : []),
    ...(property.category !== "commercial" ? [{ label: "Étage", value: property.floor }] : []),
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-8 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/biens"
          className="inline-flex items-center gap-2 rounded-full py-2 pr-3 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Tous les biens
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleCompare(property.id)}
            className={`btn btn-sm ${isComparing ? "btn-laiton" : "btn-light ring-1 ring-ink/8"}`}
          >
            <Scale className="h-4 w-4" />
            {isComparing ? "Comparé" : "Comparer"}
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(property.id)}
            className={`btn btn-sm ${isFav ? "btn-primary" : "btn-light ring-1 ring-ink/8"}`}
          >
            <Heart className="h-4 w-4" fill={isFav ? "currentColor" : "none"} />
            {isFav ? "Sauvegardé" : "Sauvegarder"}
          </button>
        </div>
      </div>

      {/* Galerie bento */}
      <div className="relative mt-5 grid h-[360px] grid-cols-4 grid-rows-2 gap-2 sm:h-[480px] lg:h-[600px]">
        {images.slice(0, 4).map((src, idx) => {
          const layout =
            idx === 0
              ? "col-span-4 row-span-2 sm:col-span-2"
              : images.length === 2
                ? "hidden sm:block col-span-2 row-span-2"
                : images.length === 3
                  ? "hidden sm:block col-span-2"
                  : idx === 3
                    ? "hidden sm:block col-span-2"
                    : "hidden sm:block col-span-1";
          return (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setLightbox(idx)}
              aria-label={`Agrandir la photo ${idx + 1}`}
              className={`group relative overflow-hidden bg-sable ${layout} ${
                idx === 0
                  ? "rounded-[1.75rem] sm:rounded-l-4xl sm:rounded-r-xl"
                  : "rounded-xl"
              } ${idx === 2 && images.length >= 4 ? "sm:rounded-tr-4xl" : ""} ${
                idx === 1 && images.length === 2 ? "sm:rounded-r-4xl" : ""
              } ${idx === 1 && images.length === 3 ? "sm:rounded-tr-4xl" : ""} ${
                idx === 2 && images.length === 3 ? "sm:rounded-br-4xl" : ""
              } ${idx === 3 ? "sm:rounded-br-4xl" : ""}`}
            >
              <img
                src={src}
                alt={`${property.title} – photo ${idx + 1}`}
                className={`h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105 ${
                  isClosed ? "grayscale-[30%]" : ""
                }`}
              />
              <span className="absolute inset-0 bg-night/0 transition-colors group-hover:bg-night/10" />
            </button>
          );
        })}
        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-1.5">
          <span className="glass rounded-full px-3 py-1 text-xs font-medium">
            {property.transaction === "vente" ? "À vendre" : "À louer"}
          </span>
          {property.status !== "disponible" && (
            <span className="rounded-full bg-laiton px-3 py-1 text-xs font-medium text-night">
              {getStatusLabel(property.status)}
            </span>
          )}
        </div>
        {images.length > 0 && (
          <button
            type="button"
            onClick={() => setLightbox(0)}
            className="btn btn-light btn-sm absolute bottom-4 right-4 shadow-float"
          >
            <Expand className="h-4 w-4" />
            {images.length} photos
          </button>
        )}
      </div>

      {/* Titre */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-sm text-muted tabular-nums">
            {property.propertyType} · Réf. {property.reference}
          </p>
          <h1 className="mt-3 font-display text-5xl font-light leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
            {shortTitle}
            {titleSuffix && (
              <>
                <br />
                <span className="accent text-[0.82em]">{titleSuffix}</span>
              </>
            )}
          </h1>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm ring-1 ring-ink/6">
              <MapPin className="h-4 w-4 text-laiton" />
              {property.streetHint}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm ring-1 ring-ink/6">
              <TrainFront className="h-4 w-4 text-laiton" />
              {property.metro}
            </span>
          </div>
        </div>
        <div className="lg:col-span-4 lg:text-right">
          <p
            className={`font-display text-4xl tracking-tight tabular-nums sm:text-5xl ${
              isClosed ? "text-muted line-through decoration-1" : ""
            }`}
          >
            {formatPrice(property.price, property.transaction, property.chargesIncluded)}
          </p>
          <p className="mt-2 text-sm text-muted tabular-nums">
            {property.transaction === "vente"
              ? `${formatPricePerSqm(property.price, property.surface)}${
                  monthly ? ` · ≈ ${formatEuros(monthly)} / mois` : ""
                }`
              : property.monthlyCharges
                ? `dont ${property.monthlyCharges} € de charges / mois`
                : "Honoraires selon barème en agence"}
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-14 lg:col-span-8">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="rounded-3xl bg-craie p-5 ring-1 ring-ink/5">
                <p className="text-sm text-muted">{f.label}</p>
                <p className="mt-1.5 font-display text-2xl leading-tight tracking-tight">
                  {f.value}
                </p>
              </div>
            ))}
          </div>

          <section>
            <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
              Le bien, <span className="accent">en quelques mots</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink/80">{property.description}</p>
            <ul className="mt-7 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {property.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-3 rounded-2xl bg-white/60 px-4 py-3 text-[15px] ring-1 ring-ink/5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ardoise text-craie">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {feat}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
                  Le quartier, <span className="accent">sur la carte</span>
                </h2>
                <p className="mt-2 inline-flex items-center gap-2 text-muted">
                  <Footprints className="h-4 w-4" />
                  {minutes} min à pied de l&apos;agence · {property.quarter}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={googleDirectionsLink(geo)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  <Navigation className="h-4 w-4" />
                  Itinéraire
                </a>
                <a
                  href={googleMapsLink(geo)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Google Maps
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
            <div className="mt-6">
              <PropertiesGoogleMap
                properties={[property]}
                selectedId={property.id}
                onSelect={() => {}}
                showPreview={false}
                className="h-[440px]"
              />
            </div>
            <p className="mt-3 text-xs text-muted">
              Emplacement indicatif à l&apos;échelle de la rue. L&apos;adresse exacte est
              communiquée lors de la visite.
            </p>
          </section>

          {property.transaction === "vente" && (
            <section>
              <FinancingSimulator key={property.id} initialPrice={property.price} tone="light" />
            </section>
          )}

          <section>
            <h2 className="mb-6 font-display text-3xl tracking-tight sm:text-4xl">
              Performance <span className="accent">énergétique</span>
            </h2>
            <EnergyLabel
              dpe={property.dpe}
              dpeValue={property.dpeValue}
              ges={property.ges}
              gesValue={property.gesValue}
            />
          </section>
        </div>

        {/* Demande de visite */}
        <aside className="lg:col-span-4">
          <div className="surface sticky top-24 p-6 sm:p-7">
            <h2 className="font-display text-3xl tracking-tight">
              Visiter <span className="accent">ce bien</span>
            </h2>
            <p className="mt-2 text-sm text-muted">
              Réponse de l&apos;agence sous 2 h ouvrées.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-3xl bg-pierre p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ardoise text-craie">
                    <Check className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-medium">Demande envoyée</p>
                    <p className="text-sm text-muted">
                      {property.reference} · {slot}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href="/espace-agence?tab=demandes" className="btn btn-primary btn-sm">
                    Voir côté agence
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn btn-outline btn-sm"
                  >
                    Nouvelle demande
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <span className="field-label">Créneau souhaité</span>
                  <div className="flex flex-wrap gap-1.5">
                    {SLOTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSlot(s)}
                        className={`chip ${slot === s ? "chip-active" : ""}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="v-name" className="field-label">
                    Nom complet
                  </label>
                  <input
                    id="v-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Camille Laurent"
                    className="field"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <div>
                    <label htmlFor="v-phone" className="field-label">
                      Téléphone
                    </label>
                    <input
                      id="v-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="06 12 34 56 78"
                      className="field tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="v-email" className="field-label">
                      Email
                    </label>
                    <input
                      id="v-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nom@exemple.fr"
                      className="field"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="v-msg" className="field-label">
                    Message <span className="text-muted/60">(facultatif)</span>
                  </label>
                  <textarea
                    id="v-msg"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`Bonjour, je souhaite visiter le bien ${property.reference}.`}
                    className="field resize-none"
                  />
                </div>
                <button type="submit" className="btn btn-primary w-full !h-14">
                  Demander une visite
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </form>
            )}

            <div className="mt-6 flex items-center gap-3 border-t border-ink/6 pt-5">
              <a
                href={AGENCY.phoneHref}
                className="btn btn-outline btn-sm flex-1 tabular-nums"
              >
                <Phone className="h-4 w-4" />
                {AGENCY.phone}
              </a>
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              {AGENCY.fullAddress} · {AGENCY.hours}
            </p>
          </div>
        </aside>
      </div>

      {lightbox !== null && images[lightbox] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Galerie photo"
          className="fixed inset-0 z-[60] flex animate-fade-up flex-col bg-night/95 p-3 backdrop-blur-xl sm:p-6"
          onClick={() => setLightbox(null)}
        >
          <div className="flex items-center justify-between text-craie">
            <p className="text-sm tabular-nums text-craie/70">
              {lightbox + 1} / {images.length} · {shortTitle}
            </p>
            <button
              type="button"
              aria-label="Fermer la galerie"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setLightbox(null)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mt-3 flex min-h-0 flex-1 items-center justify-center">
            <img
              src={images[lightbox]}
              alt={`${property.title} – photo ${lightbox + 1}`}
              className="max-h-full max-w-full rounded-3xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Photo précédente"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox((lightbox - 1 + images.length) % images.length);
                  }}
                  className="absolute left-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-craie backdrop-blur hover:bg-white/20"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Photo suivante"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox((lightbox + 1) % images.length);
                  }}
                  className="absolute right-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-craie backdrop-blur hover:bg-white/20"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <div className="mt-3 flex justify-center gap-2" onClick={(e) => e.stopPropagation()}>
            {images.map((src, idx) => (
              <button
                key={`${src}-thumb-${idx}`}
                type="button"
                aria-label={`Photo ${idx + 1}`}
                onClick={() => setLightbox(idx)}
                className={`h-14 w-20 overflow-hidden rounded-xl transition-opacity ${
                  idx === lightbox ? "ring-2 ring-laiton" : "opacity-50 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
