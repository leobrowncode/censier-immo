"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Phone, X } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { useProperties } from "@/context/PropertiesContext";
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
  const { favorites, setFavoritesOpen, leads } = useProperties();

  const newLeadsCount = leads.filter((l) => l.status === "nouveau").length;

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

        <nav
          className="hidden items-center gap-8 md:flex"
          aria-label="Navigation principale"
        >
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-2 py-1 text-sm tracking-[0.06em] uppercase transition-colors ${
                  active
                    ? "text-[#FAF8F4]"
                    : "text-[#FAF8F4]/72 hover:text-[#FAF8F4]"
                }`}
              >
                <span>{item.label}</span>
                {item.href === "/espace-agence" && newLeadsCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B8965A] px-1 font-mono text-[10px] font-semibold text-[#14202A]">
                    {newLeadsCount}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-[#C9AA71]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => setFavoritesOpen(true)}
            aria-label="Ouvrir mes favoris"
            className="relative inline-flex h-9 w-9 items-center justify-center border border-[#FAF8F4]/22 text-[#FAF8F4]/85 transition-colors hover:border-[#C9AA71] hover:text-[#D6BC88]"
          >
            <Heart
              className="h-4 w-4"
              fill={favorites.length > 0 ? "#C9AA71" : "none"}
            />
            {favorites.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9AA71] px-1 font-mono text-[10px] font-semibold text-[#14202A]">
                {favorites.length}
              </span>
            )}
          </button>

          <a
            href={AGENCY.phoneHref}
            className="inline-flex items-center gap-2 border border-[#FAF8F4]/25 px-3.5 py-2 font-mono text-xs tracking-wider text-[#FAF8F4] transition-colors hover:border-[#C9AA71] hover:text-[#D6BC88]"
          >
            <Phone className="h-3.5 w-3.5 text-[#C9AA71]" />
            <span>{AGENCY.phone}</span>
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setFavoritesOpen(true)}
            aria-label="Ouvrir mes favoris"
            className="relative inline-flex items-center justify-center border border-[#FAF8F4]/20 p-2 text-[#FAF8F4]"
          >
            <Heart
              className="h-5 w-5"
              fill={favorites.length > 0 ? "#C9AA71" : "none"}
            />
            {favorites.length > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9AA71] px-1 font-mono text-[10px] font-semibold text-[#14202A]">
                {favorites.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex items-center justify-center border border-[#FAF8F4]/20 p-2 text-[#FAF8F4]"
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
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
                  className={`flex items-center justify-between border-b border-[#FAF8F4]/8 py-3 text-sm tracking-[0.08em] uppercase ${
                    active ? "text-[#D6BC88]" : "text-[#FAF8F4]/85"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.href === "/espace-agence" && newLeadsCount > 0 && (
                    <span className="rounded-full bg-[#B8965A] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#14202A]">
                      {newLeadsCount}
                    </span>
                  )}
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
