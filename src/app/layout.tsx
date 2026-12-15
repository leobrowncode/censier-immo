import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  IBM_Plex_Sans,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";
import { PropertiesProvider } from "@/context/PropertiesContext";
import { DemoBanner } from "@/components/DemoBanner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompareBar } from "@/components/CompareBar";
import { FavoritesDrawer } from "@/components/FavoritesDrawer";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const ibmSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-ibm-sans",
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Censier Immobilier - Agence immobilière Paris 5e depuis 1994",
  description:
    "Toutes transactions immobilières et administration de biens à Paris 5e. 2 rue de Bazeilles, 75005 Paris - 01 45 35 54 54.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${cormorant.variable} ${ibmSans.variable} ${ibmMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#16212B]">
        <PropertiesProvider>
          <DemoBanner />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CompareBar />
          <FavoritesDrawer />
        </PropertiesProvider>
      </body>
    </html>
  );
}
