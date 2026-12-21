"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock, MapPin, Phone } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { PARIS_5_QUARTERS } from "@/types/property";
import { InfoTip } from "@/components/InfoTip";
import { useProperties } from "@/context/PropertiesContext";

const PROPERTY_TYPES = ["Appartement", "Studio", "Duplex", "Local commercial", "Immeuble"];
const ROOMS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5 et +" },
];
const CONDITIONS = ["À rénover", "Bon état", "Rénové"];

const STEPS = [
  { title: "Le bien", hint: "Type et adresse" },
  { title: "Caractéristiques", hint: "Surface, pièces, état" },
  { title: "Vos coordonnées", hint: "Pour vous recontacter" },
];

const METHOD = [
  {
    title: "Vous décrivez votre bien",
    text: "Quelques informations suffisent pour préparer notre visite avec les ventes récentes de votre rue.",
  },
  {
    title: "Nous le visitons sous 48 h",
    text: "Un négociateur du quartier se déplace pour apprécier les atouts qu'aucun algorithme ne voit.",
  },
  {
    title: "Vous recevez un avis de valeur",
    text: "Un document écrit, argumenté et offert, sans engagement de votre part.",
  },
];

function ChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`chip ${value === o.value ? "chip-active" : ""}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const asOptions = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }));

export default function EstimationPage() {
  const { addLead } = useProperties();
  const [step, setStep] = useState(0);
  const [propertyType, setPropertyType] = useState("Appartement");
  const [quarter, setQuarter] = useState<string>(PARIS_5_QUARTERS[0]);
  const [address, setAddress] = useState("");
  const [surface, setSurface] = useState("");
  const [rooms, setRooms] = useState("3");
  const [floor, setFloor] = useState("");
  const [condition, setCondition] = useState("Bon état");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const isLastStep = step === STEPS.length - 1;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isLastStep) {
      setStep((s) => s + 1);
      return;
    }
    addLead({
      kind: "estimation",
      name,
      phone,
      email,
      subject: `${propertyType} - ${surface} m² - ${quarter}`,
      details: `${address}, ${rooms} p., ${floor || "étage non précisé"}, ${condition}`,
    });
    setSubmitted(true);
  }

  function restart() {
    setSubmitted(false);
    setStep(0);
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
      <header className="grid animate-fade-up grid-cols-1 items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex items-center gap-2">
            <span className="eyebrow">Estimation offerte · Paris 5e</span>
            <InfoTip
              align="left"
              text="Avis de valeur précis établi sur place par Censier Immobilier, spécialiste du 5e arrondissement depuis 1994."
            />
          </div>
          <h1 className="mt-5 font-display text-5xl font-light leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-7xl">
            Estimer votre bien, <span className="accent">sereinement</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Trois questions, une visite, un avis de valeur écrit. Notre équipe connaît chaque
            rue du 5e depuis {AGENCY.foundedYear} et vous répond sous 48 heures.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3 lg:col-span-4">
          {[
            { k: "Depuis", v: String(AGENCY.foundedYear) },
            { k: "Rendez-vous", v: "48 h" },
            { k: "Avis de valeur", v: "Offert" },
          ].map((s) => (
            <div key={s.k} className="rounded-3xl bg-craie px-4 py-4 shadow-soft">
              <dt className="text-xs text-muted">{s.k}</dt>
              <dd className="mt-1 font-display text-2xl tracking-tight tabular-nums text-ink">
                {s.v}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8">
        <section className="lg:col-span-7">
          {submitted ? (
            <div className="animate-fade-up rounded-5xl bg-white p-7 shadow-soft sm:p-10 lg:p-12">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-laiton/15 text-laiton">
                <Check className="h-6 w-6" strokeWidth={2} />
              </span>
              <h2 className="mt-6 font-display text-4xl font-light tracking-tight text-ink sm:text-5xl">
                Merci{name ? `, ${name.split(" ")[0]}` : ""}. <br className="hidden sm:block" />
                Votre demande est <span className="accent">entre de bonnes mains</span>.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-muted">
                Un négociateur vous rappelle au {phone} pour convenir d&apos;une visite.
                Demande enregistrée en mode démo, visible dans l&apos;Espace agence.
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { k: "Bien", v: `${propertyType} · ${surface} m² · ${rooms} p.` },
                  { k: "Quartier", v: `${quarter}, Paris 5e` },
                  { k: "État", v: condition },
                ].map((s) => (
                  <div key={s.k} className="rounded-3xl bg-pierre px-5 py-4">
                    <dt className="text-xs text-muted">{s.k}</dt>
                    <dd className="mt-1 text-[15px] font-medium tabular-nums text-ink">{s.v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-10 flex flex-wrap gap-3">
                <button type="button" onClick={restart} className="btn btn-primary">
                  Nouvelle estimation
                </button>
                <Link href="/biens" className="btn btn-outline">
                  Voir nos biens
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-5xl bg-white p-6 shadow-soft sm:p-10 lg:p-12"
            >
              <ol className="grid grid-cols-3 gap-2 sm:gap-3">
                {STEPS.map((s, i) => {
                  const done = i < step;
                  const current = i === step;
                  return (
                    <li key={s.title}>
                      <button
                        type="button"
                        disabled={i > step}
                        onClick={() => setStep(i)}
                        aria-current={current ? "step" : undefined}
                        className="group w-full text-left disabled:cursor-default"
                      >
                        <span className="block h-1.5 overflow-hidden rounded-full bg-pierre">
                          <span
                            className={`block h-full rounded-full transition-all duration-500 ${
                              done ? "w-full bg-ardoise" : current ? "w-1/2 bg-laiton" : "w-0"
                            }`}
                          />
                        </span>
                        <span className="mt-3 flex items-center gap-2.5">
                          <span
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors ${
                              done
                                ? "bg-ardoise text-craie"
                                : current
                                  ? "bg-laiton text-night"
                                  : "bg-pierre text-muted"
                            }`}
                          >
                            {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                          </span>
                          <span className="min-w-0">
                            <span
                              className={`truncate text-sm font-medium ${
                                current ? "block text-ink" : done ? "hidden text-ink sm:block" : "hidden text-muted sm:block"
                              }`}
                            >
                              {s.title}
                            </span>
                            <span className="hidden truncate text-xs text-muted sm:block">
                              {s.hint}
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div key={step} className="mt-10 animate-fade-up space-y-7 [animation-duration:0.6s]">
                {step === 0 && (
                  <>
                    <h2 className="font-display text-3xl font-light tracking-tight text-ink">
                      Parlez-nous de votre bien
                    </h2>
                    <ChoiceGroup
                      label="Type de bien"
                      options={asOptions(PROPERTY_TYPES)}
                      value={propertyType}
                      onChange={setPropertyType}
                    />
                    <ChoiceGroup
                      label="Quartier du 5e"
                      options={asOptions(PARIS_5_QUARTERS)}
                      value={quarter}
                      onChange={setQuarter}
                    />
                    <div>
                      <label htmlFor="e-address" className="field-label">
                        Adresse du bien
                      </label>
                      <input
                        id="e-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ex. 42 rue Mouffetard, 75005 Paris"
                        className="field"
                      />
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <h2 className="font-display text-3xl font-light tracking-tight text-ink">
                      Ses caractéristiques
                    </h2>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="e-surface" className="field-label">
                          Surface Carrez
                        </label>
                        <div className="relative">
                          <input
                            id="e-surface"
                            type="number"
                            required
                            min={9}
                            value={surface}
                            onChange={(e) => setSurface(e.target.value)}
                            placeholder="Ex. 74"
                            className="field pr-12 tabular-nums"
                          />
                          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                            m²
                          </span>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="e-floor" className="field-label">
                          Étage
                        </label>
                        <input
                          id="e-floor"
                          type="text"
                          value={floor}
                          onChange={(e) => setFloor(e.target.value)}
                          placeholder="Ex. 3e avec ascenseur"
                          className="field"
                        />
                      </div>
                    </div>
                    <ChoiceGroup
                      label="Nombre de pièces"
                      options={ROOMS}
                      value={rooms}
                      onChange={setRooms}
                    />
                    <ChoiceGroup
                      label="État général"
                      options={asOptions(CONDITIONS)}
                      value={condition}
                      onChange={setCondition}
                    />
                  </>
                )}

                {step === 2 && (
                  <>
                    <h2 className="font-display text-3xl font-light tracking-tight text-ink">
                      Comment vous joindre ?
                    </h2>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label htmlFor="e-name" className="field-label">
                          Nom complet
                        </label>
                        <input
                          id="e-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Marc Delacroix"
                          className="field"
                        />
                      </div>
                      <div>
                        <label htmlFor="e-phone" className="field-label">
                          Téléphone
                        </label>
                        <input
                          id="e-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="06 00 00 00 00"
                          className="field tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="e-email" className="field-label">
                          Email
                        </label>
                        <input
                          id="e-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nom@exemple.fr"
                          className="field"
                        />
                      </div>
                    </div>
                    <div className="rounded-3xl bg-pierre px-5 py-4 text-sm text-muted">
                      <span className="font-medium text-ink">Récapitulatif · </span>
                      {propertyType} de {surface || "?"} m², {rooms === "5" ? "5 pièces et +" : `${rooms} p.`},{" "}
                      {condition.toLowerCase()}, {quarter}.
                    </div>
                  </>
                )}
              </div>

              <div className="mt-10 flex items-center justify-between gap-3">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="btn btn-outline"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Retour
                  </button>
                ) : (
                  <span className="text-sm tabular-nums text-muted">
                    Étape {step + 1} sur {STEPS.length}
                  </span>
                )}
                <button type="submit" className="btn btn-primary px-7">
                  {isLastStep ? "Demander mon estimation" : "Continuer"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 flex flex-col gap-6 rounded-5xl bg-ardoise p-7 text-craie sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="text-sm text-craie/60">Préférez-vous en parler ?</p>
              <p className="mt-1 font-display text-2xl font-light tracking-tight sm:text-3xl">
                Appelez l&apos;agence
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-craie/75">
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-laiton-soft" />
                  {AGENCY.fullAddress}
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-laiton-soft" />
                  {AGENCY.hours}
                </li>
              </ul>
            </div>
            <a href={AGENCY.phoneHref} className="btn btn-laiton shrink-0 tabular-nums">
              <Phone className="h-4 w-4" />
              {AGENCY.phone}
            </a>
          </div>
        </section>

        <aside className="lg:col-span-5">
          <div className="isolate transform-gpu overflow-hidden rounded-b-5xl lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-t-full bg-sable">
              <img
                src="/images/biens/paris5-pantheon.jpg"
                alt="Toits du 5e arrondissement et Panthéon"
                className="aspect-[4/5] w-full animate-slow-zoom object-cover sm:aspect-square lg:aspect-[5/6]"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/70 to-transparent" />
              <div className="glass absolute inset-x-4 bottom-4 rounded-4xl p-5 sm:inset-x-5 sm:bottom-5 sm:p-6">
                <p className="font-display text-2xl leading-snug tracking-tight text-ink">
                  « Chaque rue du 5e a <span className="accent">son prix</span>. Nous les connaissons
                  toutes. »
                </p>
                <p className="mt-3 text-sm text-muted">L&apos;équipe Censier Immobilier</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-24 lg:mt-32">
        <div className="max-w-2xl">
          <span className="eyebrow">Notre méthode</span>
          <h2 className="mt-4 font-display text-4xl font-light tracking-tight text-ink sm:text-5xl">
            Une estimation <span className="accent">incarnée</span>, pas un algorithme.
          </h2>
        </div>
        <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {METHOD.map((m, i) => (
            <li key={m.title} className="rounded-4xl bg-craie p-7 shadow-soft sm:p-8">
              <span className="font-display text-5xl font-light tabular-nums text-laiton">
                0{i + 1}
              </span>
              <h3 className="mt-6 text-xl tracking-tight text-ink">{m.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{m.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
