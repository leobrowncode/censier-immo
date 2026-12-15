"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Clock, Mail, MapPin, Phone, TrainFront } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { Paris5Map } from "@/components/Paris5Map";
import { InfoTip } from "@/components/InfoTip";
import { useProperties } from "@/context/PropertiesContext";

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2.5 border-b border-[#1B2A36]/13 pb-6">
        <h1 className="font-serif text-4xl font-normal tracking-tight text-[#16212B] sm:text-5xl">
          Contact
        </h1>
        <InfoTip text="Coordonnées réelles de l'agence Censier Immobilier. L'envoi du formulaire est simulé en mode démonstration." />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Coordonnées et plan */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-[#1B2A36]/15 bg-[#1B2A36] p-6 text-[#FAF8F4]">
            <div className="overflow-hidden border border-[#FAF8F4]/18">
              <img
                src="/images/devanture-censier.png"
                alt="Agence Censier Immobilier - 2 rue de Bazeilles, 75005 Paris"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="mt-6 space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9AA71]" />
                <div>
                  <p className="font-medium text-[#FAF8F4]">
                    {AGENCY.fullAddress}
                  </p>
                  <p className="text-xs text-[#FAF8F4]/65">{AGENCY.quarter}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <TrainFront className="h-4 w-4 shrink-0 text-[#C9AA71]" />
                <span className="text-[#FAF8F4]/85">{AGENCY.metro}</span>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#C9AA71]" />
                <a
                  href={AGENCY.phoneHref}
                  className="font-mono text-sm tracking-wider text-[#FAF8F4] hover:text-[#D6BC88]"
                >
                  {AGENCY.phone}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#C9AA71]" />
                <a
                  href={`mailto:${AGENCY.email}`}
                  className="text-[#FAF8F4]/90 hover:text-[#D6BC88]"
                >
                  {AGENCY.email}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#C9AA71]" />
                <span className="text-[#FAF8F4]/85">{AGENCY.hours}</span>
              </div>
            </div>
          </div>

          <Paris5Map showAgency />
        </div>

        {/* Formulaire */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-[#1B2A36]/18 bg-white p-8">
              <div className="inline-flex items-center gap-2 bg-[#1B2A36] px-3 py-1 font-mono text-xs uppercase tracking-wider text-[#D6BC88]">
                <Check className="h-3.5 w-3.5" />
                <span>Message enregistré (mode démo)</span>
              </div>
              <h2 className="mt-5 font-serif text-3xl text-[#16212B]">
                Merci, {name}
              </h2>
              <p className="mt-2 font-mono text-xs text-[#55626E]">
                Objet : {subject} - Destinataire : {AGENCY.email}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage("");
                }}
                className="mt-6 bg-[#1B2A36] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#FAF8F4]"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-[#1B2A36]/13 bg-white p-6 sm:p-8"
            >
              <h2 className="font-serif text-2xl font-normal text-[#16212B]">
                Écrire à l&apos;agence
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="c-subject"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Objet
                  </label>
                  <select
                    id="c-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  >
                    <option>Transaction (achat / vente)</option>
                    <option>Location habitation</option>
                    <option>Locaux commerciaux</option>
                    <option>Gestion locative / Syndic</option>
                    <option>Gérance d&apos;immeubles</option>
                    <option>Autre demande</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="c-name"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Nom complet
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Moreau"
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="c-phone"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Téléphone
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 00 00 00 00"
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="c-email"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Email
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@exemple.fr"
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="c-msg"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Message
                  </label>
                  <textarea
                    id="c-msg"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Précisez votre projet immobilier dans le 5e arrondissement..."
                    className="w-full border border-[#1B2A36]/18 bg-[#FAF8F4] p-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 w-full bg-[#1B2A36] py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F4] transition-colors hover:bg-[#253847]"
              >
                Envoyer le message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#55626E]">
          Chargement...
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
