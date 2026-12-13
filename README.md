# Censier Immobilier - Démo de site vitrine et gestion d'annonces

Démo complète conçue pour l'agence immobilière parisienne **Censier Immobilier** (2 rue de Bazeilles, 75005 Paris - fondée en 1994), prête pour un déploiement immédiat sur Vercel.

## Direction artistique

- **Palette fidèle à la devanture** : bleu ardoise / bleu nuit parisien (`#1B2A36`, `#14202A`), pierre parisienne / ivoire chaud (`#FAF8F4`, `#F3EFE6`), encre sombre (`#16212B`) et accents laiton doux (`#B8965A`, `#D6BC88`).
- **Emblème SVG** : fontaine parisienne (vasque et doubles jets en arche) associée au mot-symbole `CENSIER` en serif capitales et `immobilier` entre deux filets fins.
- **Typographie** : `Cormorant Garamond` (logo et titres), `IBM Plex Sans` (interface et corps), `IBM Plex Mono` (références, surfaces, prix/m², DPE/GES).

## Pages incluses

- **`/` (Accueil)** : hero inspiré de la devanture, barre de recherche rapide (Acheter / Louer / Locaux commerciaux), sélection de biens à la une avec filtres rapides, présentation des deux métiers (Toutes transactions immobilières et Administration de biens), ancrage Paris 5e depuis 1994 et accès estimation.
- **`/biens` (Catalogue)** : filtres dynamiques côté client (Vente / Location, Habitation / Local commercial, pièces min, surface min, budget max, tri).
- **`/biens/[slug]` (Fiche bien)** : galerie photo interactive, caractéristiques clés, étiquettes visuelles DPE / GES, plan schématique Paris 5e et formulaire de demande de visite.
- **`/espace-agence` (Espace agence démo)** : publication d'une nouvelle annonce, modification de prix en ligne et changement de statut (`Disponible`, `Exclusivité`, `Sous offre`, `Vendu`, `Loué`) avec synchronisation immédiate via `localStorage` et réinitialisation de la démo en un clic.
- **`/estimation` (Estimation gratuite)** : formulaire structuré d'avis de valeur dans le 5e arrondissement.
- **`/contact` (Contact)** : coordonnées réelles de l'agence au 2 rue de Bazeilles, 75005 Paris, horaires, métro Censier-Daubenton (Ligne 7), plan d'accès et formulaire.

## Lancement local

```bash
npm install
npm run dev
```

Application disponible sur `http://localhost:3000`.

## Vérification production

```bash
npm run lint
npm run build
```

## Déploiement Vercel

Aucune base de données ni variable d'environnement requise : importer le dépôt sur Vercel et déployer directement.
