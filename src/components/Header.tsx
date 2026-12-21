"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Heart, Menu, Phone, X } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { useProperties } from "@/context/PropertiesContext";
import { CensierLogo } from "./CensierLogo";

const NAV_LINKS = [
  { href: "/biens", label: "Acheter & louer" },
  { href: "/biens?vue=carte", label: "Carte" },
  { href: "/estimation", label: "Estimer" },
  { href: "/contact", label: "L'agence" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { favorites, setFavoritesOpen, leads } = useProperties();

  const newLeadsCount = leads.filter((l) => l.status === "nouveau").length;
  const isHome = pathname === "/";
  const overHero = isHome && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function isActive(href: string) {
    const base = href.split("?")[0];
    if (href.includes("vue=carte")) return false;
    return pathname === base || pathname.startsWith(`${base}/`);
  }

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-7">
      <div
        className={`mx-auto flex h-16 max-w-[1400px] items-center justify-between rounded-full pl-5 pr-2 transition-all duration-500 ${
          overHero
            ? "border border-white/15 bg-white/8 text-craie backdrop-blur-md"
            : "glass text-ink shadow-[0_10px_40px_-20px_rgba(18,28,36,0.35)]"
        }`}
      >
        <Link
          href="/"
          aria-label="Accueil Censier Immobilier"
          className="transition-opacity hover:opacity-80"
        >
          <CensierLogo variant="horizontal" tone={overHero ? "light" : "dark"} />
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Navigation principale"
        >
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-[0.9375rem] transition-colors ${
                  active
                    ? overHero
                      ? "bg-white/15"
                      : "bg-ardoise text-craie"
                    : overHero
                      ? "text-craie/80 hover:bg-white/10 hover:text-craie"
                      : "text-ink/70 hover:bg-ardoise/6 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFavoritesOpen(true)}
            aria-label="Ouvrir mes favoris"
            className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
              overHero ? "hover:bg-white/10" : "hover:bg-ardoise/6"
            }`}
          >
            <Heart
              className="h-[18px] w-[18px]"
              strokeWidth={1.75}
              fill={favorites.length > 0 ? "currentColor" : "none"}
            />
            {favorites.length > 0 && (
              <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-laiton px-1 text-[10px] font-semibold text-night">
                {favorites.length}
              </span>
            )}
          </button>

          <a
            href={AGENCY.phoneHref}
            aria-label={`Appeler l'agence au ${AGENCY.phone}`}
            className={`hidden h-11 w-11 items-center justify-center rounded-full transition-colors sm:inline-flex xl:hidden ${
              overHero ? "hover:bg-white/10" : "hover:bg-ardoise/6"
            }`}
          >
            <Phone className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </a>
          <a
            href={AGENCY.phoneHref}
            className={`hidden items-center gap-2 px-3 text-sm tabular-nums xl:inline-flex ${
              overHero ? "text-craie/80 hover:text-craie" : "text-ink/70 hover:text-ink"
            }`}
          >
            <Phone className="h-4 w-4" strokeWidth={1.75} />
            {AGENCY.phone}
          </a>

          <Link
            href="/espace-agence"
            className={`btn btn-sm hidden md:inline-flex ${
              overHero ? "btn-light" : "btn-primary"
            }`}
          >
            Espace agence
            {newLeadsCount > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-laiton px-1.5 text-[11px] font-semibold text-night">
                {newLeadsCount}
              </span>
            ) : (
              <ArrowUpRight className="h-4 w-4" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${
              overHero ? "bg-white/12" : "bg-ardoise text-craie"
            }`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="glass mx-auto mt-2 max-w-[1400px] animate-fade-up rounded-4xl p-3 shadow-float lg:hidden">
          <nav className="flex flex-col">
            {[...NAV_LINKS, { href: "/espace-agence", label: "Espace agence" }].map(
              (item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-2xl tracking-tight ${
                    isActive(item.href) ? "bg-ardoise text-craie" : "text-ink hover:bg-white"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.href === "/espace-agence" && newLeadsCount > 0 ? (
                    <span className="rounded-full bg-laiton px-2.5 py-0.5 text-xs font-semibold text-night">
                      {newLeadsCount}
                    </span>
                  ) : (
                    <ArrowUpRight className="h-5 w-5 opacity-40" />
                  )}
                </Link>
              )
            )}
          </nav>
          <a href={AGENCY.phoneHref} className="btn btn-primary mt-3 w-full">
            <Phone className="h-4 w-4" />
            {AGENCY.phone}
          </a>
        </div>
      )}
    </header>
  );
}
