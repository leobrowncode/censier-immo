import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Funnel_Display, Funnel_Sans } from "next/font/google";
import "./globals.css";
import { PropertiesProvider } from "@/context/PropertiesContext";
import { DemoBanner } from "@/components/DemoBanner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompareBar } from "@/components/CompareBar";
import { FavoritesDrawer } from "@/components/FavoritesDrawer";

const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-funnel-display",
  display: "swap",
});

const funnelSans = Funnel_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-funnel-sans",
  display: "swap",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-bodoni",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Censier Immobilier - Agence immobilière Paris 5e depuis 1994",
  description:
    "Toutes transactions immobilières et administration de biens à Paris 5e. 2 rue de Bazeilles, 75005 Paris - 01 45 35 54 54.",
};

export const viewport: Viewport = {
  themeColor: "#f4f0e9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${funnelDisplay.variable} ${funnelSans.variable} ${bodoni.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-pierre text-ink">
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
