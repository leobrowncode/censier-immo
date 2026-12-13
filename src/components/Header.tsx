"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { CensierLogo } from "./CensierLogo";

const NAV_LINKS = [
  { href: "/biens", label: "Biens" },
  { href: "/estimation", label: "Estimation" },
  { href: "/contact", label: "Contact" },
  { href: "/espace-agence", label: "Espace agence" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#FAF8F4]/14 bg-[#1B2A36]/98 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Accueil Censier Immobilier"
          className="transition-opacity hover:opacity-90"
        >
          <CensierLogo variant="horizontal" tone="light" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-sm tracking-[0.06em] uppercase transition-colors ${
                  active
                    ? "text-[#FAF8F4]"
                    : "text-[#FAF8F4]/72 hover:text-[#FAF8F4]"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-[#C9AA71]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <a
            href={AGENCY.phoneHref}
            className="inline-flex items-center gap-2 border border-[#FAF8F4]/25 px-3.5 py-2 font-mono text-xs tracking-wider text-[#FAF8F4] transition-colors hover:border-[#C9AA71] hover:text-[#D6BC88]"
          >
            <Phone className="h-3.5 w-3.5 text-[#C9AA71]" />
            <span>{AGENCY.phone}</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="inline-flex items-center justify-center border border-[#FAF8F4]/20 p-2 text-[#FAF8F4] md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-[#FAF8F4]/12 bg-[#14202A] px-4 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`border-b border-[#FAF8F4]/8 py-3 text-sm tracking-[0.08em] uppercase ${
                    active ? "text-[#D6BC88]" : "text-[#FAF8F4]/85"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <a
            href={AGENCY.phoneHref}
            className="mt-5 flex w-full items-center justify-center gap-2 border border-[#C9AA71]/50 py-2.5 font-mono text-xs tracking-wider text-[#FAF8F4]"
          >
            <Phone className="h-3.5 w-3.5 text-[#C9AA71]" />
            <span>{AGENCY.phone}</span>
          </a>
        </div>
      )}
    </header>
  );
}
