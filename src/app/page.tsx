"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Search, TrainFront } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { useProperties } from "@/context/PropertiesContext";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertiesGoogleMap } from "@/components/PropertiesGoogleMap";
import { Reveal } from "@/components/Reveal";
import { FountainEmblem } from "@/components/CensierLogo";
import { PARIS_5_AREAS, PARIS_5_QUARTERS } from "@/types/property";
import { formatPrice } from "@/data/properties";
import { formatNumber } from "@/lib/finance";

type SearchMode = "acheter" | "louer" | "commercial";
type QuickFilter = "tous" | "vente" | "location" | "commercial" | "exclusivite";

const QUICK_FILTERS: { id: QuickFilter; label: string }[] = [
  { id: "tous", label: "Tout" },
  { id: "vente", label: "À vendre" },
  { id: "location", label: "À louer" },
  { id: "exclusivite", label: "Exclusivités" },
  { id: "commercial", label: "Commerces" },
];

export default function HomePage() {
  const router = useRouter();
  const { properties } = useProperties();

  const [mode, setMode] = useState<SearchMode>("acheter");
  const [query, setQuery] = useState("");
  const [propertyType, setPropertyType] = useState("tous");
  const [maxBudget, setMaxBudget] = useState("");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("tous");
  const [mapSelectedId, setMapSelectedId] = useState<string | null>(null);

  const activeProperties = useMemo(
    () => properties.filter((p) => p.status !== "vendu" && p.status !== "loue"),
    [properties]
  );

  const spotlight = useMemo(
    () =>
      properties.find((p) => p.status === "exclusivite" && p.transaction === "vente") ??
      properties[0],
    [properties]
  );

  const featuredProperties = useMemo(() => {
    const filtered = properties.filter((item) => {
      if (quickFilter === "vente")
        return item.transaction === "vente" && item.category === "habitation";
      if (quickFilter === "location")
        return item.transaction === "location" && item.category === "habitation";
      if (quickFilter === "commercial") return item.category === "commercial";
      if (quickFilter === "exclusivite") return item.status === "exclusivite";
      return true;
    });
    return filtered.slice(0, 6);
  }, [properties, quickFilter]);

  const areaStats = useMemo(
    () =>
      PARIS_5_AREAS.map((area) => {
        const matching = properties.filter((p) => p.quarter === area.quarter);
        const sales = matching.filter((p) => p.transaction === "vente" && p.surface > 0);
        const avgSqm =
          sales.length > 0
            ? Math.round(sales.reduce((acc, p) => acc + p.price / p.surface, 0) / sales.length)
            : null;
        return { ...area, count: matching.length, avgSqm };
      }),
    [properties]
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (mode === "acheter") {
      params.set("transaction", "vente");
      params.set("category", "habitation");
    } else if (mode === "louer") {
      params.set("transaction", "location");
      params.set("category", "habitation");
    } else {
      params.set("category", "commercial");
    }
    if (query.trim()) params.set("q", query.trim());
    if (propertyType !== "tous") params.set("type", propertyType);
    if (maxBudget.trim()) params.set("budgetMax", maxBudget.trim());
    router.push(`/biens?${params.toString()}`);
  }

  return (
    <div className="pb-6">
      {/* Hero */}
      <section className="-mt-[76px] px-2 sm:px-3">
        <div className="relative isolate flex min-h-[max(680px,calc(100svh-44px))] flex-col overflow-hidden rounded-[1.75rem] bg-night text-craie sm:rounded-5xl">
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <img
              src="/images/biens/paris5-pantheon.jpg"
              alt="Toits de Paris et Panthéon, 5e arrondissement"
              className="h-full w-full animate-slow-zoom object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-night/55 via-night/20 to-night/85" />
            <div className="absolute inset-0 bg-gradient-to-r from-night/60 via-transparent to-transparent" />
            <div className="absolute inset-0 bg-night/35 sm:hidden" />
          </div>

          <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-5 pb-6 pt-32 sm:px-10 sm:pb-10 lg:px-14">
            <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="animate-fade-up text-sm text-craie/75 [animation-delay:100ms]">
                  <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-laiton align-middle" />
                  Agence indépendante · 2 rue de Bazeilles · depuis {AGENCY.foundedYear}
                </p>
                <h1 className="mt-5 animate-fade-up font-display text-[clamp(3rem,7.4vw,7.5rem)] font-light leading-[0.92] tracking-[-0.045em] [animation-delay:200ms] lg:w-[140%]">
                  L&apos;immobilier du&nbsp;5e,
                  <br />
                  <span className="accent whitespace-nowrap text-[#ecdcbc]">rue par rue.</span>
                </h1>
                <p className="mt-6 max-w-xl animate-fade-up text-lg leading-relaxed text-craie/75 [animation-delay:320ms]">
                  Achat, vente, location et gestion entre Mouffetard, le Jardin des
                  Plantes et le Panthéon. Trente ans de références, immeuble par immeuble.
                </p>
              </div>

              {spotlight && (
                <Link
                  href={`/biens/${spotlight.slug}`}
                  className="glass-dark group hidden animate-fade-up items-center gap-3 rounded-3xl p-2 pr-5 transition-colors [animation-delay:500ms] hover:bg-night/70 lg:col-span-4 lg:flex"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl">
                    <img
                      src={spotlight.images[0]}
                      alt={spotlight.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-laiton-soft">Exclusivité du moment</p>
                    <p className="mt-0.5 truncate font-display text-lg tracking-tight">
                      {spotlight.title.split(" - ")[0]}
                    </p>
                    <p className="text-sm text-craie/70 tabular-nums">
                      {spotlight.surface} m² ·{" "}
                      {formatPrice(spotlight.price, spotlight.transaction, spotlight.chargesIncluded)}
                    </p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-craie/60 transition-transform group-hover:rotate-45" />
                </Link>
              )}
            </div>

            {/* Recherche */}
            <form
              onSubmit={handleSearch}
              className="mt-10 animate-fade-up [animation-delay:420ms]"
            >
              <div className="mb-3 inline-flex rounded-full bg-night/40 p-1 backdrop-blur-md">
                {(
                  [
                    { id: "acheter", label: "Acheter" },
                    { id: "louer", label: "Louer" },
                    { id: "commercial", label: "Commerces" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setMaxBudget("");
                      setPropertyType("tous");
                    }}
                    className={`rounded-full px-5 py-2 text-sm font-medium transition-all ${
                      mode === tab.id ? "bg-craie text-ink" : "text-craie/75 hover:text-craie"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-1 rounded-[1.75rem] bg-craie p-1.5 text-ink shadow-float sm:grid-cols-12 sm:rounded-full">
                <label className="group flex flex-col justify-center rounded-3xl px-5 py-2.5 transition-colors focus-within:bg-pierre hover:bg-pierre sm:col-span-5 sm:rounded-full">
                  <span className="text-xs font-medium text-muted">Où</span>
                  <input
                    type="text"
                    list="hero-quarters"
                    placeholder="Quartier, rue, référence…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="bg-transparent text-[15px] placeholder:text-muted/60 focus:outline-none"
                  />
                  <datalist id="hero-quarters">
                    {PARIS_5_QUARTERS.map((q) => (
                      <option key={q} value={q} />
                    ))}
                  </datalist>
                </label>
                <label className="flex flex-col justify-center rounded-3xl px-5 py-2.5 transition-colors focus-within:bg-pierre hover:bg-pierre sm:col-span-3 sm:rounded-full">
                  <span className="text-xs font-medium text-muted">Type de bien</span>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="-ml-0.5 bg-transparent bg-[position:right_0_center] text-[15px] focus:outline-none"
                  >
                    <option value="tous">Tous les biens</option>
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
                </label>
                <label className="flex flex-col justify-center rounded-3xl px-5 py-2.5 transition-colors focus-within:bg-pierre hover:bg-pierre sm:col-span-3 sm:rounded-full">
                  <span className="text-xs font-medium text-muted">
                    {mode === "louer" ? "Loyer max" : "Budget max"}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={mode === "louer" ? 100 : 25000}
                    placeholder={mode === "louer" ? "2 500 € / mois" : "1 200 000 €"}
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    className="bg-transparent text-[15px] tabular-nums placeholder:text-muted/60 focus:outline-none"
                  />
                </label>
                <div className="flex items-center sm:col-span-1 sm:justify-end">
                  <button
                    type="submit"
                    aria-label="Rechercher"
                    className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ardoise text-craie transition-all hover:bg-night sm:w-14"
                  >
                    <Search className="h-5 w-5" />
                    <span className="sm:hidden">Rechercher</span>
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/12 pt-6 text-sm text-craie/70">
              <span className="tabular-nums">
                <span className="font-display text-2xl text-craie">{activeProperties.length}</span>{" "}
                biens disponibles
              </span>
              <span>
                <span className="font-display text-2xl text-craie">30+</span> ans dans le quartier
              </span>
              <span className="inline-flex items-center gap-2">
                <TrainFront className="h-4 w-4 text-laiton-soft" />
                Censier-Daubenton, ligne 7
              </span>
              <Link
                href="/biens?vue=carte"
                className="ml-auto hidden items-center gap-1.5 text-craie underline-offset-4 hover:underline sm:inline-flex"
              >
                Voir la carte
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bandeau quartiers */}
      <section className="overflow-hidden py-10 sm:py-14" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-4xl font-light tracking-tight text-ink/80 sm:text-6xl">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center gap-10">
              {PARIS_5_QUARTERS.map((q, i) => (
                <React.Fragment key={`${loop}-${q}`}>
                  <span className={i % 2 === 1 ? "accent text-laiton" : ""}>{q}</span>
                  <FountainEmblem className="h-7 w-9 text-ink/25 sm:h-9 sm:w-12" />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Sélection */}
      <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-8 sm:pb-28 lg:px-12">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Sélection Censier</p>
            <h2 className="mt-4 font-display text-[2.5rem] font-light leading-[0.95] tracking-[-0.04em] sm:text-7xl">
              Les biens <span className="accent">du moment</span>
            </h2>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {QUICK_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setQuickFilter(f.id)}
                className={`chip shrink-0 ${quickFilter === f.id ? "chip-active" : ""}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredProperties.map((property, i) => (
            <Reveal key={property.id} delay={(i % 3) * 90}>
              <PropertyCard property={property} className="h-full" />
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <Link href="/biens" className="btn btn-primary">
            Tout le catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/biens?vue=carte" className="btn btn-outline">
            Parcourir sur la carte
          </Link>
        </div>
      </section>

      {/* Carte Google Maps */}
      <section className="px-2 sm:px-3">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-night text-craie sm:rounded-5xl">
          <div className="pointer-events-none absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-laiton/15 blur-3xl" />
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-5 py-14 sm:px-10 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:px-14">
            <Reveal className="flex flex-col lg:col-span-4">
              <p className="eyebrow !text-craie/60">Carte interactive</p>
              <h2 className="mt-4 font-display text-[2.5rem] font-light leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                Le 5e,
                <br />
                <span className="accent text-laiton-soft">à la carte.</span>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-craie/65">
                Tous nos biens sur Google Maps, à quelques minutes à pied de
                l&apos;agence. Touchez un prix pour découvrir le bien.
              </p>

              <ul className="mt-8 space-y-1">
                {areaStats.slice(0, 5).map((area) => (
                  <li key={area.quarter}>
                    <Link
                      href={`/biens?quarter=${encodeURIComponent(area.quarter)}`}
                      className="group flex items-center justify-between rounded-2xl px-4 py-3 transition-colors hover:bg-white/6"
                    >
                      <span className="text-[15px]">{area.quarter}</span>
                      <span className="flex items-center gap-3 text-sm text-craie/55 tabular-nums">
                        {area.avgSqm
                          ? `${formatNumber(area.avgSqm)} €/m²`
                          : `${area.count} bien${area.count > 1 ? "s" : ""}`}
                        <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <Link href="/biens?vue=carte" className="btn btn-light mt-8 self-start">
                Ouvrir la carte complète
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>

            <Reveal className="lg:col-span-8" delay={120}>
              <PropertiesGoogleMap
                properties={activeProperties}
                selectedId={mapSelectedId ?? spotlight?.id ?? null}
                onSelect={(p) => setMapSelectedId(p.id)}
                tone="dark"
                className="h-[600px] sm:h-[660px]"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Quartiers en arches */}
      <section className="mx-auto max-w-[1400px] px-4 py-20 sm:px-8 sm:py-28 lg:px-12">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Nos quartiers</p>
            <h2 className="mt-4 max-w-3xl font-display text-[2.5rem] font-light leading-[0.95] tracking-[-0.04em] sm:text-7xl">
              Six villages, <span className="accent">un arrondissement.</span>
            </h2>
          </div>
          <p className="max-w-sm text-muted">
            Prix moyen au m² calculé en direct sur les biens en vente de l&apos;agence.
          </p>
        </Reveal>

        <div className="no-scrollbar -mx-4 mt-12 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {areaStats.map((area, i) => (
            <Reveal key={area.quarter} delay={i * 70} className="w-[62vw] shrink-0 snap-start sm:w-auto">
              <Link
                href={`/biens?quarter=${encodeURIComponent(area.quarter)}`}
                className="group block"
              >
                <div className="relative aspect-[3/4.2] overflow-hidden rounded-t-full rounded-b-3xl bg-sable">
                  <img
                    src={area.image}
                    alt={area.quarter}
                    className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-craie">
                    <p className="text-xs text-craie/70 tabular-nums">
                      {area.count} bien{area.count > 1 ? "s" : ""}
                      {area.avgSqm
                        ? ` · ${formatNumber(area.avgSqm)} €/m²`
                        : ""}
                    </p>
                  </div>
                </div>
                <p className="mt-4 font-display text-xl tracking-tight">{area.quarter}</p>
                <p className="mt-0.5 text-sm text-muted">{area.metro}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Métiers en bento */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-8 lg:px-12">
        <Reveal>
          <p className="eyebrow">L&apos;agence</p>
          <h2 className="mt-4 max-w-4xl font-display text-[2.5rem] font-light leading-[0.95] tracking-[-0.04em] sm:text-7xl">
            Deux métiers, <span className="accent">une même exigence.</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6 md:grid-rows-[auto_auto]">
          <Reveal className="md:col-span-3 md:row-span-2">
            <div className="relative h-full min-h-[420px] overflow-hidden rounded-4xl bg-night">
              <img
                src="/images/devanture-censier.png"
                alt="Devanture Censier Immobilier au 2 rue de Bazeilles, Paris 5e"
                className="absolute inset-0 h-full w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-craie sm:p-9">
                <p className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
                  2 rue de Bazeilles,
                  <br />
                  <span className="accent text-laiton-soft">depuis 1994.</span>
                </p>
                <p className="mt-3 max-w-sm text-sm text-craie/70">
                  Une vitrine de quartier, à deux pas du marché Mouffetard et du métro Censier-Daubenton.
                </p>
              </div>
            </div>
          </Reveal>

          {AGENCY.services.map((service, idx) => (
            <Reveal key={service.id} className="md:col-span-3" delay={100 + idx * 100}>
              <div
                className={`flex h-full flex-col justify-between rounded-4xl p-7 sm:p-9 ${
                  idx === 0 ? "bg-craie shadow-soft ring-1 ring-ink/5" : "bg-ardoise text-craie"
                }`}
              >
                <div>
                  <p className={`text-sm ${idx === 0 ? "text-muted" : "text-craie/60"}`}>
                    {idx === 0 ? "Transactions" : "Administration de biens"}
                  </p>
                  <h3 className="mt-2 font-display text-3xl tracking-tight">
                    {service.title}
                  </h3>
                  <p className={`mt-3 max-w-md text-[15px] leading-relaxed ${idx === 0 ? "text-muted" : "text-craie/65"}`}>
                    {service.tip}
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {service.items.map((item) => (
                      <span
                        key={item}
                        className={`rounded-full px-3.5 py-1.5 text-sm ${
                          idx === 0 ? "bg-pierre text-ink" : "bg-white/8 text-craie"
                        }`}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={idx === 0 ? "/biens" : "/contact?objet=gestion"}
                    aria-label={idx === 0 ? "Découvrir les biens" : "Nous confier un bien"}
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-full transition-transform hover:rotate-45 ${
                      idx === 0 ? "bg-ardoise text-craie" : "bg-laiton text-night"
                    }`}
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Estimation */}
      <section className="mx-auto max-w-[1400px] px-4 py-20 sm:px-8 sm:py-28 lg:px-12">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[1.75rem] sm:rounded-5xl">
            <img
              src="/images/biens/paris-salon-classic.jpg"
              alt="Salon parisien parquet point de Hongrie"
              className="absolute inset-0 -z-10 h-full w-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/90 via-night/60 to-night/10" />
            <div className="grid grid-cols-1 gap-10 p-7 text-craie sm:p-12 lg:grid-cols-2 lg:p-16">
              <div>
                <p className="text-sm text-craie/70">
                  <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-laiton align-middle" />
                  Estimation offerte, sans engagement
                </p>
                <h2 className="mt-5 font-display text-[2.5rem] font-light leading-[0.95] tracking-[-0.04em] sm:text-7xl">
                  Combien vaut votre bien <span className="accent text-laiton-soft">aujourd&apos;hui ?</span>
                </h2>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link href="/estimation" className="btn btn-light">
                    Estimer mon bien
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a href={AGENCY.phoneHref} className="btn btn-glass tabular-nums">
                    {AGENCY.phone}
                  </a>
                </div>
              </div>
              <ol className="glass-dark self-end rounded-4xl p-3">
                {[
                  ["Décrivez votre bien", "Deux minutes en ligne, ou un appel à l'agence."],
                  ["Visite et analyse", "Nos références réelles, immeuble par immeuble."],
                  ["Avis de valeur écrit", "Remis sous 48 h, argumenté et confidentiel."],
                ].map(([title, text], i) => (
                  <li key={title} className="flex gap-4 rounded-3xl p-4 transition-colors hover:bg-white/5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 font-display text-lg">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-display text-xl tracking-tight">{title}</p>
                      <p className="mt-0.5 text-sm text-craie/65">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
