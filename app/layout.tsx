import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { MobileTabBar } from "@/components/MobileTabBar";

export const metadata: Metadata = {
  title: "PlushDex — Pokémon Plush Database",
  description:
    "Cataloguing every Pokémon plush ever made. Browse by Pokémon, plush line, or search for specific products.",
  openGraph: {
    title: "PlushDex — Pokémon Plush Database",
    description: "Cataloguing every Pokémon plush ever made.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,700;9..144,800&family=DM+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <Nav />
        <main className="min-h-screen pb-16 md:pb-0">{children}</main>
        <Footer />
        <MobileTabBar />
      </body>
    </html>
  );
}
