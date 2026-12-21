import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { FountainEmblem } from "./CensierLogo";

const LINKS = [
  {
    title: "Biens",
    items: [
      { href: "/biens?transaction=vente", label: "Acheter dans le 5e" },
      { href: "/biens?transaction=location", label: "Louer dans le 5e" },
      { href: "/biens?category=commercial", label: "Locaux commerciaux" },
      { href: "/biens?vue=carte", label: "Carte des biens" },
    ],
  },
  {
    title: "Services",
    items: [
      { href: "/estimation", label: "Estimation offerte" },
      { href: "/contact?objet=gestion", label: "Gestion locative" },
      { href: "/contact", label: "Contact" },
      { href: "/espace-agence", label: "Espace agence" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-night text-craie sm:rounded-5xl">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-laiton/12 blur-3xl" />

        <div className="relative mx-auto max-w-[1400px] px-6 pt-14 sm:px-10 sm:pt-20 lg:px-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-display text-4xl font-light leading-[1] tracking-[-0.035em] sm:text-6xl">
                Parlons de votre
                <br />
                <span className="accent text-laiton-soft">projet.</span>
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={AGENCY.phoneHref} className="btn btn-light tabular-nums">
                  {AGENCY.phone}
                </a>
                <a href={`mailto:${AGENCY.email}`} className="btn btn-glass">
                  Écrire à l&apos;agence
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6">
              {LINKS.map((group) => (
                <div key={group.title}>
                  <p className="text-sm text-craie/45">{group.title}</p>
                  <ul className="mt-4 space-y-2.5">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="text-[15px] text-craie/85 transition-colors hover:text-laiton-soft"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="col-span-2 sm:col-span-1">
                <p className="text-sm text-craie/45">Agence</p>
                <address className="mt-4 space-y-2.5 text-[15px] not-italic text-craie/85">
                  <p>
                    {AGENCY.address}
                    <br />
                    {AGENCY.postalCode} {AGENCY.city}
                  </p>
                  <p className="text-craie/55">{AGENCY.metro}</p>
                  <p className="text-craie/55">{AGENCY.hours}</p>
                </address>
              </div>
            </div>
          </div>

          <div className="mt-16 flex items-end gap-4 border-t border-white/10 pt-8 sm:mt-24">
            <FountainEmblem className="hidden h-[9vw] max-h-32 w-auto shrink-0 text-laiton/70 sm:block" />
            <p
              aria-hidden="true"
              className="font-accent text-[17vw] leading-[0.78] tracking-[0.02em] text-craie/[0.08] lg:text-[13.5rem]"
            >
              CENSIER
            </p>
          </div>

          <div className="flex flex-col gap-2 py-6 text-[13px] text-craie/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {AGENCY.name} · {AGENCY.domain} · depuis {AGENCY.foundedYear}
            </p>
            <p>Maquette de démonstration · annonces présentées à titre indicatif</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
