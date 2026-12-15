"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Building2,
  Calculator,
  Home,
  KeyRound,
  Map,
  Search,
  Store,
} from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { useProperties } from "@/context/PropertiesContext";
import { PropertyCard } from "@/components/PropertyCard";
import { InfoTip } from "@/components/InfoTip";
import { PARIS_5_AREAS } from "@/types/property";

type SearchMode = "acheter" | "louer" | "commercial";
type QuickFilter = "tous" | "vente" | "location" | "commercial" | "exclusivite";

const INTENT_SHORTCUTS = [
  { href: "/biens?transaction=vente", label: "Acheter", icon: Home },
  { href: "/biens?transaction=location", label: "Louer", icon: KeyRound },
  { href: "/biens?status=exclusivite", label: "Exclusivités", icon: Award },
  { href: "/biens?category=commercial", label: "Commerces", icon: Store },
  { href: "/biens?vue=carte", label: "Carte 5e", icon: Map },
  { href: "/estimation", label: "Estimer", icon: Calculator },
] as const;

export default function HomePage() {
  const router = useRouter();
  const { properties } = useProperties();

  const [mode, setMode] = useState<SearchMode>("acheter");
  const [query, setQuery] = useState<string>("");
  const [propertyType, setPropertyType] = useState<string>("tous");
  const [maxBudget, setMaxBudget] = useState<string>("");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("tous");

  const featuredProperties = useMemo(() => {
    const filtered = properties.filter((item) => {
      if (quickFilter === "vente") {
        return item.transaction === "vente" && item.category === "habitation";
      }
      if (quickFilter === "location") {
        return item.transaction === "location" && item.category === "habitation";
      }
      if (quickFilter === "commercial") {
        return item.category === "commercial";
      }
      if (quickFilter === "exclusivite") {
        return item.status === "exclusivite";
      }
      return true;
    });
    return filtered.slice(0, 6);
  }, [properties, quickFilter]);

  const areaStats = useMemo(() => {
    return PARIS_5_AREAS.map((area) => {
      const matching = properties.filter((p) => p.quarter === area.quarter);
      const sales = matching.filter(
        (p) => p.transaction === "vente" && p.surface > 0
      );
      const avgSqm =
        sales.length > 0
          ? Math.round(
              sales.reduce((acc, p) => acc + p.price / p.surface, 0) /
                sales.length
            )
          : null;
      return {
        ...area,
        count: matching.length,
        avgSqm,
      };
    });
  }, [properties]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (mode === "acheter") {
      params.set("transaction", "vente");
      params.set("category", "habitation");
    } else if (mode === "louer") {
      params.set("transaction", "location");
      params.set("category", "habitation");
    } else if (mode === "commercial") {
      params.set("category", "commercial");
    }
    if (query.trim()) {
      params.set("q", query.trim());
    }
    if (propertyType !== "tous") {
      params.set("type", propertyType);
    }
    if (maxBudget.trim()) {
      params.set("budgetMax", maxBudget.trim());
    }
    const qs = params.toString();
    router.push(qs ? `/biens?${qs}` : "/biens");
  }

  return (
    <div>
      {/* Hero inspiré de la devanture */}
      <section className="relative overflow-hidden bg-[#1B2A36] text-[#FAF8F4]">
        <div className="absolute inset-0">
          <img
            src="/images/biens/paris5-pantheon.jpg"
            alt="Architecture de Paris 5e arrondissement"
            className="h-full w-full object-cover object-center opacity-28"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#14202A]/82 via-[#1B2A36]/75 to-[#1B2A36]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#C9AA71]/50 pb-2 font-mono text-xs uppercase tracking-[0.16em] text-[#D6BC88]">
              <span>{AGENCY.fullAddress}</span>
              <span className="h-1 w-1 rounded-full bg-[#C9AA71]" />
              <span>Depuis {AGENCY.foundedYear}</span>
            </div>

            <h1 className="mt-6 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#FAF8F4] sm:text-6xl">
              L&apos;immobilier du 5e arrondissement, depuis 1994.
            </h1>
          </div>

          {/* Barre de recherche rapide enrichie */}
          <form
            onSubmit={handleSearch}
            className="mt-10 border border-[#FAF8F4]/18 bg-[#FAF8F4] p-4 text-[#16212B] shadow-[0_24px_60px_-25px_rgba(0,0,0,0.55)] sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2A36]/12 pb-3">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "acheter", label: "Acheter" },
                    { id: "louer", label: "Louer" },
                    { id: "commercial", label: "Locaux commerciaux" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setMaxBudget("");
                    }}
                    className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                      mode === tab.id
                        ? "bg-[#1B2A36] text-[#FAF8F4]"
                        : "bg-transparent text-[#55626E] hover:bg-[#F3EFE6] hover:text-[#1B2A36]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <Link
                href="/biens?vue=carte"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#1B2A36] hover:text-[#B8965A]"
              >
                <Map className="h-3.5 w-3.5 text-[#B8965A]" />
                <span>Vue carte</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label
                  htmlFor="hero-query"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#55626E]"
                >
                  Quartier ou rue
                </label>
                <input
                  id="hero-query"
                  type="text"
                  placeholder="Mouffetard, Monge, CI-501..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-11 w-full border border-[#1B2A36]/18 bg-white px-3 text-sm text-[#16212B] placeholder:text-[#55626E]/60 focus:border-[#1B2A36] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="hero-type"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#55626E]"
                >
                  Type de bien
                </label>
                <select
                  id="hero-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="h-11 w-full border border-[#1B2A36]/18 bg-white px-3 text-sm text-[#16212B] focus:border-[#1B2A36] focus:outline-none"
                >
                  <option value="tous">Tous les types</option>
                  {mode !== "commercial" ? (
                    <>
                      <option value="Appartement">Appartement</option>
                      <option value="Studio">Studio</option>
                      <option value="Duplex">Duplex</option>
                    </>
                  ) : (
                    <option value="Local commercial">Local commercial</option>
                  )}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="hero-budget"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#55626E]"
                >
                  {mode === "louer" ? "Loyer max (€ / mois)" : "Budget max (€)"}
                </label>
                <input
                  id="hero-budget"
                  type="number"
                  min={0}
                  step={mode === "louer" ? 100 : 25000}
                  placeholder={
                    mode === "louer" ? "Ex. 2 500" : "Ex. 1 200 000"
                  }
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="h-11 w-full border border-[#1B2A36]/18 bg-white px-3 font-mono text-sm text-[#16212B] placeholder:text-[#55626E]/60 focus:border-[#1B2A36] focus:outline-none"
                />
              </div>

              <div className="flex items-end sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#1B2A36] px-4 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] transition-colors hover:bg-[#253847]"
                >
                  <Search className="h-4 w-4 text-[#C9AA71]" />
                  <span>Rechercher</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Raccourcis d'accès rapide */}
      <section className="border-b border-[#1B2A36]/12 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {INTENT_SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group flex items-center gap-3 border border-[#1B2A36]/12 bg-[#FAF8F4] px-4 py-3.5 transition-all hover:border-[#B8965A] hover:bg-white"
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#1B2A36]/12 bg-white text-[#1B2A36] transition-colors group-hover:border-[#B8965A] group-hover:bg-[#1B2A36] group-hover:text-[#D6BC88]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#16212B]">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sélection de biens à la une */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-5 border-b border-[#1B2A36]/13 pb-6 md:flex-row md:items-end">
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-3xl font-normal tracking-tight text-[#16212B] sm:text-4xl">
              Biens à la une
            </h2>
            <InfoTip text="Sélection d'annonces de démonstration dans Paris 5e. Sauvegardez ou comparez jusqu'à 3 biens directement depuis les cartes." />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "tous", label: "Tous" },
                { id: "vente", label: "Vente" },
                { id: "location", label: "Location" },
                { id: "exclusivite", label: "Exclusivités" },
                { id: "commercial", label: "Commerces" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setQuickFilter(f.id)}
                className={`border px-3.5 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
                  quickFilter === f.id
                    ? "border-[#1B2A36] bg-[#1B2A36] text-[#FAF8F4]"
                    : "border-[#1B2A36]/18 bg-white text-[#55626E] hover:border-[#1B2A36]/45 hover:text-[#1B2A36]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/biens"
            className="inline-flex items-center gap-3 border border-[#1B2A36] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1B2A36] transition-colors hover:bg-[#1B2A36] hover:text-[#FAF8F4]"
          >
            <span>Voir tout le catalogue</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/biens?vue=carte"
            className="inline-flex items-center gap-2 border border-[#1B2A36]/22 bg-white px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1B2A36] transition-colors hover:border-[#B8965A]"
          >
            <Map className="h-4 w-4 text-[#B8965A]" />
            <span>Explorer sur la carte</span>
          </Link>
        </div>
      </section>

      {/* Explorer par quartier - Paris 5e */}
      <section className="border-t border-[#1B2A36]/12 bg-[#F3EFE6]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#1B2A36]/13 pb-6 sm:flex-row sm:items-end">
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif text-3xl font-normal tracking-tight text-[#16212B] sm:text-4xl">
                Quartiers du 5e arrondissement
              </h2>
              <InfoTip text="Accès direct aux biens disponibles par micro-quartier de Paris 5e, avec prix moyen au m² calculé sur le portefeuille en ligne." />
            </div>
            <Link
              href="/biens?vue=carte"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#1B2A36] hover:text-[#B8965A]"
            >
              <span>Carte interactive</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {areaStats.map((area) => (
              <Link
                key={area.quarter}
                href={`/biens?quarter=${encodeURIComponent(area.quarter)}`}
                className="group relative flex items-center gap-4 border border-[#1B2A36]/13 bg-[#FAF8F4] p-3.5 transition-all hover:border-[#1B2A36]/40 hover:bg-white"
              >
                <div className="h-20 w-24 shrink-0 overflow-hidden border border-[#1B2A36]/12">
                  <img
                    src={area.image}
                    alt={area.quarter}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-xl font-medium text-[#16212B] group-hover:text-[#1B2A36]">
                    {area.quarter}
                  </p>
                  <p className="mt-0.5 text-xs text-[#55626E]">{area.metro}</p>
                  <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-[#1B2A36]">
                    <span>
                      {area.count} {area.count > 1 ? "biens" : "bien"}
                    </span>
                    {area.avgSqm && (
                      <span className="text-[#B8965A]">
                        {new Intl.NumberFormat("fr-FR").format(area.avgSqm)} €/m²
                      </span>
                    )}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#55626E] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1B2A36]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Deux métiers de la devanture */}
      <section className="border-y border-[#FAF8F4]/12 bg-[#1B2A36] text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-10 flex items-center gap-3">
            <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
              Nos métiers
            </h2>
            <span className="h-px w-12 bg-[#C9AA71]/60" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {AGENCY.services.map((service, idx) => (
              <div
                key={service.id}
                className="flex flex-col justify-between border border-[#FAF8F4]/16 bg-[#14202A]/55 p-8 sm:p-10"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.18em] text-[#C9AA71]">
                      0{idx + 1}
                    </span>
                    {idx === 0 ? (
                      <KeyRound className="h-5 w-5 text-[#C9AA71]" />
                    ) : (
                      <Building2 className="h-5 w-5 text-[#C9AA71]" />
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <h3 className="font-serif text-2xl font-normal text-[#FAF8F4] sm:text-3xl">
                      {service.title}
                    </h3>
                    <InfoTip tone="light" text={service.tip} />
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-[#FAF8F4]/12 pt-6">
                    {service.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-3 text-sm text-[#FAF8F4]/85"
                      >
                        <span className="h-px w-4 bg-[#C9AA71]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  <Link
                    href={idx === 0 ? "/biens" : "/contact?objet=gestion"}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#D6BC88] transition-colors hover:text-[#FAF8F4]"
                  >
                    <span>
                      {idx === 0 ? "Découvrir les biens" : "Nous confier un bien"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ancrage Paris 5e depuis 1994 + Estimation */}
      <section className="bg-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-7 overflow-hidden border border-[#1B2A36]/18 bg-[#1B2A36] p-2">
                  <img
                    src="/images/devanture-censier.png"
                    alt="Devanture Censier Immobilier au 2 rue de Bazeilles, Paris 5e"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6BC88]">
                    <span>2 rue de Bazeilles</span>
                    <span>75005</span>
                  </div>
                </div>
                <div className="col-span-5 overflow-hidden border border-[#1B2A36]/13 bg-white p-2">
                  <img
                    src="/images/biens/paris5-mouffetard.jpg"
                    alt="Rue Mouffetard dans le 5e arrondissement de Paris"
                    className="aspect-[3/4] h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 border border-[#1B2A36]/13 bg-[#F3EFE6]">
                <div className="border-r border-[#1B2A36]/13 p-4">
                  <p className="font-serif text-3xl text-[#1B2A36]">1994</p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#55626E]">
                    Fondation
                  </p>
                </div>
                <div className="border-r border-[#1B2A36]/13 p-4">
                  <p className="font-serif text-3xl text-[#1B2A36]">30+</p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#55626E]">
                    Ans Paris 5e
                  </p>
                </div>
                <div className="p-4">
                  <p className="font-serif text-3xl text-[#1B2A36]">L7</p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#55626E]">
                    Censier-Daub.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#B8965A]">
                Mouffetard - Censier-Daubenton - Jardin des Plantes
              </p>

              <h2 className="mt-4 font-serif text-3xl font-normal leading-tight text-[#16212B] sm:text-5xl">
                Faire estimer votre bien dans le 5e{" "}
                <span className="inline-block align-middle">
                  <InfoTip
                    align="right"
                    text="Estimation gratuite et confidentielle réalisée sur place par notre équipe, fondée sur nos références réelles d'immeuble à immeuble dans le 5e arrondissement."
                  />
                </span>
              </h2>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/estimation"
                  className="inline-flex items-center gap-3 bg-[#1B2A36] px-7 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] transition-colors hover:bg-[#253847]"
                >
                  <span>Estimer mon bien</span>
                  <ArrowRight className="h-4 w-4 text-[#C9AA71]" />
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 border border-[#1B2A36]/25 px-6 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#1B2A36] transition-colors hover:border-[#1B2A36]"
                >
                  <span>Contacter l&apos;agence</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
