"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  MapPin,
  Navigation,
  Phone,
  TrainFront,
} from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { AGENCY_GEO, googleDirectionsLink } from "@/lib/geo";
import { PropertiesGoogleMap } from "@/components/PropertiesGoogleMap";
import { InfoTip } from "@/components/InfoTip";
import { useProperties } from "@/context/PropertiesContext";

const SUBJECTS = [
  "Transaction (achat / vente)",
  "Location habitation",
  "Locaux commerciaux",
  "Gestion locative / Syndic",
  "Gérance d'immeubles",
  "Autre demande",
];

function ContactContent() {
  const searchParams = useSearchParams();
  const { addLead } = useProperties();
  const initialSubject =
    searchParams.get("objet") === "gestion"
      ? "Gestion locative / Syndic"
      : "Transaction (achat / vente)";

  const [subject, setSubject] = useState(initialSubject);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    addLead({
      kind: "contact",
      name,
      phone: phone || "Non renseigné",
      email,
      subject,
      details: message,
    });
    setSubmitted(true);
  }

  const infos = [
    {
      icon: MapPin,
      label: "Adresse",
      value: AGENCY.fullAddress,
      sub: AGENCY.quarter,
    },
    { icon: TrainFront, label: "Métro", value: AGENCY.metro },
    { icon: Phone, label: "Téléphone", value: AGENCY.phone, href: AGENCY.phoneHref },
    { icon: Mail, label: "Email", value: AGENCY.email, href: `mailto:${AGENCY.email}` },
    { icon: Clock, label: "Horaires", value: AGENCY.hours },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
      <header className="grid animate-fade-up grid-cols-1 items-end gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex items-center gap-2">
            <span className="eyebrow">L&apos;agence · {AGENCY.district}</span>
            <InfoTip
              align="left"
              text="Coordonnées réelles de l'agence Censier Immobilier. L'envoi du formulaire est simulé en mode démonstration."
            />
          </div>
          <h1 className="mt-5 font-display text-5xl font-light leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-7xl">
            Une agence, <span className="accent">une adresse</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Achat, vente, location ou gestion : écrivez-nous, passez nous voir rue de
            Bazeilles, ou appelez simplement. Une personne du quartier vous répond.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <a href={AGENCY.phoneHref} className="btn btn-primary tabular-nums">
            <Phone className="h-4 w-4" />
            {AGENCY.phone}
          </a>
          <a href={`mailto:${AGENCY.email}`} className="btn btn-outline">
            <Mail className="h-4 w-4" />
            Écrire un email
          </a>
        </div>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8">
        <section className="lg:col-span-7">
          {submitted ? (
            <div className="animate-fade-up rounded-5xl bg-white p-7 shadow-soft sm:p-10 lg:p-12">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-laiton/15 text-laiton">
                <Check className="h-6 w-6" strokeWidth={2} />
              </span>
              <h2 className="mt-6 font-display text-4xl font-light tracking-tight text-ink sm:text-5xl">
                Merci, {name.split(" ")[0]}. <br className="hidden sm:block" />
                Message <span className="accent">bien reçu</span>.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-muted">
                Nous revenons vers vous dans la journée ouvrée. Message enregistré en mode
                démo, visible dans l&apos;Espace agence.
              </p>
              <dl className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-pierre px-5 py-4">
                  <dt className="text-xs text-muted">Objet</dt>
                  <dd className="mt-1 text-[15px] font-medium text-ink">{subject}</dd>
                </div>
                <div className="rounded-3xl bg-pierre px-5 py-4">
                  <dt className="text-xs text-muted">Destinataire</dt>
                  <dd className="mt-1 truncate text-[15px] font-medium text-ink">
                    {AGENCY.email}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage("");
                }}
                className="btn btn-primary mt-10"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-5xl bg-white p-6 shadow-soft sm:p-10 lg:p-12"
            >
              <h2 className="font-display text-3xl font-light tracking-tight text-ink sm:text-4xl">
                Écrire à l&apos;agence
              </h2>
              <p className="mt-2 text-muted">Réponse sous 24 h ouvrées.</p>

              <div className="mt-9 space-y-6">
                <div>
                  <span className="field-label">Votre demande concerne</span>
                  <div role="radiogroup" aria-label="Objet" className="flex flex-wrap gap-2">
                    {SUBJECTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        role="radio"
                        aria-checked={subject === s}
                        onClick={() => setSubject(s)}
                        className={`chip ${subject === s ? "chip-active" : ""}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="field-label">
                      Nom complet
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Claire Moreau"
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="field-label">
                      Téléphone <span className="font-normal text-muted/70">(facultatif)</span>
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="06 00 00 00 00"
                      className="field tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="c-email" className="field-label">
                      Email
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nom@exemple.fr"
                      className="field"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="c-msg" className="field-label">
                      Message
                    </label>
                    <textarea
                      id="c-msg"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Précisez votre projet immobilier dans le 5e arrondissement..."
                      className="field resize-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-xs text-xs leading-relaxed text-muted">
                  Vos coordonnées servent uniquement à vous répondre.
                </p>
                <button type="submit" className="btn btn-primary px-7">
                  Envoyer le message
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </section>

        <aside className="flex flex-col gap-6 lg:col-span-5">
          <div className="isolate transform-gpu overflow-hidden rounded-b-5xl">
            <div className="relative overflow-hidden rounded-t-full bg-sable">
              <img
                src="/images/devanture-censier.png"
                alt="Agence Censier Immobilier - 2 rue de Bazeilles, 75005 Paris"
                className="aspect-[4/5] w-full object-cover sm:aspect-square"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/70 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-craie sm:inset-x-7 sm:bottom-7">
                <div>
                  <p className="text-sm text-craie/70">Depuis {AGENCY.foundedYear}</p>
                  <p className="mt-1 font-display text-3xl font-light tracking-tight">
                    2 rue de <span className="accent">Bazeilles</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <ul className="rounded-5xl bg-craie p-3 shadow-soft">
            {infos.map(({ icon: Icon, label, value, sub, href }) => {
              const content = (
                <>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pierre text-laiton">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-muted">{label}</span>
                    <span className="block break-words text-[15px] text-ink tabular-nums">
                      {value}
                    </span>
                    {sub && <span className="block text-xs text-muted">{sub}</span>}
                  </span>
                </>
              );
              return (
                <li key={label}>
                  {href ? (
                    <a
                      href={href}
                      className="flex items-center gap-4 rounded-3xl px-4 py-2.5 transition-colors hover:bg-white"
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="flex items-center gap-4 rounded-3xl px-4 py-2.5">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>
      </div>

      <section className="mt-20 lg:mt-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="eyebrow">Nous trouver</span>
            <h2 className="mt-4 font-display text-4xl font-light tracking-tight text-ink sm:text-5xl">
              Au cœur du <span className="accent">5e</span>, à deux pas de Mouffetard.
            </h2>
          </div>
          <a
            href={googleDirectionsLink(AGENCY_GEO)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <Navigation className="h-4 w-4" />
            Itinéraire
          </a>
        </div>
        <div className="mt-10 rounded-5xl bg-craie p-2 shadow-soft sm:p-3">
          <PropertiesGoogleMap
            properties={[]}
            selectedId={null}
            onSelect={() => {}}
            className="h-[420px]"
          />
        </div>
      </section>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-4 py-24 text-sm text-muted">Chargement...</div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
