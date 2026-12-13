import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { CensierLogo } from "./CensierLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#FAF8F4]/12 bg-[#14202A] text-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 flex flex-col items-start">
            <CensierLogo variant="stacked" tone="light" />
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.14em] text-[#C9AA71]">
              Paris 5e - Depuis {AGENCY.foundedYear}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm text-[#FAF8F4]/80">
            <p className="font-serif text-lg tracking-wide text-[#FAF8F4]">
              Agence
            </p>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9AA71]" />
              <div>
                <p>{AGENCY.fullAddress}</p>
                <p className="text-xs text-[#FAF8F4]/60">{AGENCY.metro}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#C9AA71]" />
              <a
                href={AGENCY.phoneHref}
                className="font-mono text-xs tracking-wider hover:text-[#D6BC88]"
              >
                {AGENCY.phone}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#C9AA71]" />
              <a
                href={`mailto:${AGENCY.email}`}
                className="hover:text-[#D6BC88]"
              >
                {AGENCY.email}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#C9AA71]" />
              <span>{AGENCY.hours}</span>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <p className="font-serif text-lg tracking-wide text-[#FAF8F4]">
              Navigation
            </p>
            <ul className="space-y-2 text-[#FAF8F4]/75">
              <li>
                <Link href="/biens" className="hover:text-[#D6BC88]">
                  Catalogue des biens
                </Link>
              </li>
              <li>
                <Link
                  href="/biens?transaction=vente"
                  className="hover:text-[#D6BC88]"
                >
                  Acheter dans le 5e
                </Link>
              </li>
              <li>
                <Link
                  href="/biens?transaction=location"
                  className="hover:text-[#D6BC88]"
                >
                  Louer dans le 5e
                </Link>
              </li>
              <li>
                <Link
                  href="/biens?category=commercial"
                  className="hover:text-[#D6BC88]"
                >
                  Locaux commerciaux
                </Link>
              </li>
              <li>
                <Link href="/estimation" className="hover:text-[#D6BC88]">
                  Estimation gratuite
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#D6BC88]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/espace-agence" className="hover:text-[#D6BC88]">
                  Espace agence (démo)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#FAF8F4]/12 pt-6 text-xs text-[#FAF8F4]/55 sm:flex-row sm:items-center">
          <p>
            {AGENCY.name} - {AGENCY.domain} - {AGENCY.fullAddress}
          </p>
          <p>Maquette de démonstration - Annonces présentées à titre indicatif</p>
        </div>
      </div>
    </footer>
  );
}
