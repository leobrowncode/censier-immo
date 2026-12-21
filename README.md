# Censier Immobilier - Démo vitrine et cockpit agence

Démo complète pour **Censier Immobilier** (2 rue de Bazeilles, 75005 Paris, fondée en 1994), fidèle à l'identité visuelle de la devanture (bleu ardoise `#1B2A36`, pierre parisienne `#FAF8F4`, laiton `#B8965A`, logotype fontaine) et enrichie de fonctionnalités inspirées des références modernes du secteur (Nawy, Fredy).

## Parcours disponibles

- **Accueil (`/`)** : hero architectural, moteur de recherche enrichi (quartier/rue, type, budget), raccourcis d'accès rapide, biens à la une avec favoris et comparateur, explorateur des quartiers du 5e arrondissement, métiers et appel à l'estimation.
- **Catalogue (`/biens`)** : panneau de filtres complet (transaction, catégorie, quartier Paris 5e, pièces, surface, budget, DPE), pills de statut rapides (`Disponibles`, `Exclusivités`, `Vendus / Loués`, `Favoris`), et bascule **Grille / Liste / Carte Google Maps**.
- **Fiche détaillée (`/biens/[slug]`)** : galerie photo interactive, favori et comparateur, simulateur de financement crédit + frais de notaire, DPE / GES, carte Google Maps du quartier avec itinéraire et formulaire de visite relié en direct à l'Espace agence.
- **Favoris et Comparateur** : tiroir latéral des biens sauvegardés accessible depuis l'en-tête et comparaison côte à côte jusqu'à 3 biens.
- **Cockpit Agence (`/espace-agence`)** : interface sombre bleu nuit avec navigation latérale :
  - **Vue globale** : dernières annonces, 4 KPIs analytiques en direct, courbe d'activité 14 jours et répartition du parc par quartier Paris 5e.
  - **Annonces** : recherche, bascule Tableau / Grille, édition du prix en ligne, changement de statut en 1 clic et publication instantanée d'une annonce.
  - **Carte du parc** : carte Google Maps du parc avec édition du statut directement depuis la carte.
  - **Demandes** : réception en direct des visites, estimations et contacts soumis depuis le site public.
  - **Financement** : simulateur acquisition et rendement locatif brut.
- **Estimation (`/estimation`)** et **Contact (`/contact`)** : formulaires dédiés reliés en temps réel au cockpit agence.

## Direction artistique

- **Typographies** : Zalando Sans élargie (titres, accents en graisse fine), Funnel Sans (texte) et Bodoni Moda pour le logo, chargées via `next/font`.
- **Design system** (`src/app/globals.css`) : tokens `night`, `ardoise`, `pierre`, `craie`, `sable`, `laiton`, boutons pilule (`.btn-*`), champs arrondis (`.field`), pilules de filtre (`.chip`), surfaces et verre dépoli (`.surface`, `.glass`, `.glass-dark`), animations d'apparition (`Reveal`).

## Carte Google Maps

`PropertiesGoogleMap` intègre une vraie carte Google Maps (embed, sans clé API) et y superpose les pastilles de prix et le marqueur de l'agence par projection Web Mercator (`src/lib/geo.ts`). Le zoom et le centre sont calculés pour cadrer tous les biens affichés ; le bouton « Explorer » libère la navigation Google Maps native. Utilisée sur l'accueil, la vue Carte du catalogue, les fiches biens, la page contact et le cockpit agence.

## Lancement en local

```bash
npm install
npm run dev
```

Application disponible sur [http://localhost:3000](http://localhost:3000).

## Build de production

```bash
npm run lint
npm run build
npm run start
```
