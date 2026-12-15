"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Phone } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { PARIS_5_QUARTERS } from "@/types/property";
import { InfoTip } from "@/components/InfoTip";
import { useProperties } from "@/context/PropertiesContext";

export default function EstimationPage() {
  const { addLead } = useProperties();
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2.5 border-b border-[#1B2A36]/13 pb-6">
        <h1 className="font-serif text-4xl font-normal tracking-tight text-[#16212B] sm:text-5xl">
          Estimation gratuite
        </h1>
        <InfoTip text="Avis de valeur précis établi sur place par Censier Immobilier, spécialiste du 5e arrondissement depuis 1994." />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {submitted ? (
            <div className="border border-[#1B2A36]/18 bg-white p-8">
              <div className="inline-flex items-center gap-2 bg-[#1B2A36] px-3 py-1 font-mono text-xs uppercase tracking-wider text-[#D6BC88]">
                <Check className="h-3.5 w-3.5" />
                <span>Demande enregistrée (mode démo)</span>
              </div>

              <h2 className="mt-5 font-serif text-3xl text-[#16212B]">
                Votre demande d&apos;estimation est prête
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#1B2A36]/12 pt-5 font-mono text-xs text-[#55626E]">
                <div>
                  <span className="block uppercase text-[#1B2A36]">Bien</span>
                  {propertyType} - {surface} m² - {rooms} p.
                </div>
                <div>
                  <span className="block uppercase text-[#1B2A36]">
                    Quartier
                  </span>
                  {quarter}, Paris 5e
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="bg-[#1B2A36] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#FAF8F4]"
                >
                  Nouvelle estimation
                </button>
                <Link
                  href="/biens"
                  className="border border-[#1B2A36]/22 px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#1B2A36]"
                >
                  Voir nos biens
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-[#1B2A36]/13 bg-white p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="e-type"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Type de bien
                  </label>
                  <select
                    id="e-type"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  >
                    <option value="Appartement">Appartement</option>
                    <option value="Studio">Studio</option>
                    <option value="Duplex">Duplex</option>
                    <option value="Local commercial">Local commercial</option>
                    <option value="Immeuble">Immeuble</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="e-quarter"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Quartier Paris 5e
                  </label>
                  <select
                    id="e-quarter"
                    value={quarter}
                    onChange={(e) => setQuarter(e.target.value)}
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  >
                    {PARIS_5_QUARTERS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="e-address"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Rue / Adresse du bien
                  </label>
                  <input
                    id="e-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Ex. 42 rue Mouffetard, 75005 Paris"
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="e-surface"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Surface Carrez (m²)
                  </label>
                  <input
                    id="e-surface"
                    type="number"
                    required
                    min={9}
                    value={surface}
                    onChange={(e) => setSurface(e.target.value)}
                    placeholder="Ex. 74"
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="e-rooms"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Nombre de pièces
                  </label>
                  <select
                    id="e-rooms"
                    value={rooms}
                    onChange={(e) => setRooms(e.target.value)}
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
                  >
                    <option value="1">1 pièce</option>
                    <option value="2">2 pièces</option>
                    <option value="3">3 pièces</option>
                    <option value="4">4 pièces</option>
                    <option value="5">5 pièces et +</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="e-floor"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    Étage
                  </label>
                  <input
                    id="e-floor"
                    type="text"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    placeholder="Ex. 3e avec ascenseur"
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="e-cond"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                  >
                    État général
                  </label>
                  <select
                    id="e-cond"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                  >
                    <option value="À rénover">À rénover</option>
                    <option value="Bon état">Bon état</option>
                    <option value="Rénové">Rénové</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 border-t border-[#1B2A36]/12 pt-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="e-name"
                      className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                    >
                      Nom complet
                    </label>
                    <input
                      id="e-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Marc Delacroix"
                      className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="e-phone"
                      className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                    >
                      Téléphone
                    </label>
                    <input
                      id="e-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="06 00 00 00 00"
                      className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 font-mono text-sm focus:border-[#1B2A36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="e-email"
                      className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#55626E]"
                    >
                      Email
                    </label>
                    <input
                      id="e-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nom@exemple.fr"
                      className="h-11 w-full border border-[#1B2A36]/18 bg-[#FAF8F4] px-3 text-sm focus:border-[#1B2A36] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="mt-8 w-full bg-[#1B2A36] py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F4] transition-colors hover:bg-[#253847]"
              >
                Demander mon estimation
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="border border-[#1B2A36]/15 bg-[#1B2A36] p-6 text-[#FAF8F4]">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C9AA71]">
              Censier Immobilier
            </p>
            <p className="mt-3 font-serif text-2xl font-normal">
              2 rue de Bazeilles, 75005 Paris
            </p>
            <div className="mt-5 space-y-2 border-t border-[#FAF8F4]/15 pt-4 text-xs text-[#FAF8F4]/80">
              <p>{AGENCY.hours}</p>
              <p>{AGENCY.metro}</p>
            </div>
            <a
              href={AGENCY.phoneHref}
              className="mt-6 flex w-full items-center justify-center gap-2 border border-[#C9AA71]/55 py-3 font-mono text-xs tracking-wider text-[#FAF8F4] transition-colors hover:bg-[#FAF8F4] hover:text-[#1B2A36]"
            >
              <Phone className="h-3.5 w-3.5 text-[#C9AA71]" />
              <span>{AGENCY.phone}</span>
            </a>
          </div>

          <div className="border border-[#1B2A36]/13 bg-[#F3EFE6] p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#55626E]">
              Repères Paris 5e
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-[#1B2A36]/10 pb-2">
                <dt className="text-[#55626E]">Présence locale</dt>
                <dd className="font-mono text-[#1B2A36]">Depuis 1994</dd>
              </div>
              <div className="flex justify-between border-b border-[#1B2A36]/10 pb-2">
                <dt className="text-[#55626E]">Rendez-vous</dt>
                <dd className="font-mono text-[#1B2A36]">Sous 48h</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#55626E]">Avis de valeur</dt>
                <dd className="font-mono text-[#1B2A36]">Offert</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
