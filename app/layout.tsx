import { ClerkProvider } from "@clerk/nextjs";
import { esMX } from "@clerk/localizations";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://bountylance.vercel.app"),
  openGraph: {
    type: "website",
    siteName: "Bountylance",
    locale: "es_MX",
    title: "Bountylance: bounties para clips que venden por tu negocio",
    description:
      "Publica un bounty, la Super Intelligence arma tu campaña y creadores freelance suben Shorts y TikToks. Pagas según vistas reales y pedidos.",
  },
  twitter: { card: "summary_large_image" },
  title: "Bountylance: bounties para clips que venden por tu negocio",
  description:
    "Publica un bounty, la Super Intelligence arma tu campaña y creadores freelance suben Shorts y TikToks. Pagas según vistas reales y pedidos.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX" className={`${bricolage.variable} ${instrument.variable}`}>
      <body className="antialiased">
        <ClerkProvider localization={esMX}>
          <Header />
          <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6">{children}</main>
        </ClerkProvider>
      </body>
    </html>
  );
}
