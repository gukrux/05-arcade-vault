import type { Metadata } from "next";
import { Press_Start_2P, JetBrains_Mono, Courier_Prime } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { SessionProvider } from "@/lib/auth/session-context";
import "./globals.css";

// Self-hosted at build time by next/font — no runtime requests to Google Fonts.
const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ARCADE VAULT",
  description: "Portal de juegos arcade retro: biblioteca, marcadores y salón de la fama.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${pressStart.variable} ${jetbrainsMono.variable} ${courierPrime.variable}`}
    >
      <body>
        {/* fixed decorative layers: perspective grid, scanlines, film noise */}
        <div className="av-bg" aria-hidden="true" />
        <div className="av-noise" aria-hidden="true" />
        <div id="root">
          <SessionProvider>
            <a href="#contenido" className="av-skip-link">
              Saltar al contenido
            </a>
            <Nav />
            <main id="contenido" className="av-main">
              {children}
            </main>
            <Footer />
          </SessionProvider>
        </div>
      </body>
    </html>
  );
}
