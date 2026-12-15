import type { Metadata } from "next";
import { Albert_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { PropertiesProvider } from "@/context/PropertiesContext";
import { DemoBanner } from "@/components/DemoBanner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompareBar } from "@/components/CompareBar";
import { FavoritesDrawer } from "@/components/FavoritesDrawer";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const albertSans = Albert_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-albert-sans",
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
      className={`${newsreader.variable} ${albertSans.variable}`}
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
