import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { getActiveTheme } from "@/lib/game-engine";
import { ALL_FONT_FAMILIES } from "@/lib/themes";

export const metadata: Metadata = {
  title: {
    default: "Combien puis-je remporter pour Jésus Christ ? · Vino-Esvi",
    template: "%s · Vino-Esvi",
  },
  description:
    "Le jeu biblique Vino-Esvi : 12 essais comme les 12 tribus d'Israël, des questions de profonde réflexion de la Genèse à l'Apocalypse, et une cagnotte pour la gloire de Dieu.",
  applicationName: "Vino-Esvi",
  authors: [{ name: "Guy Landry Toukpo" }],
  creator: "Guy Landry Toukpo",
  publisher: "Vino-Esvi",
  keywords: [
    "Vino-Esvi",
    "Guy Landry Toukpo",
    "jeu biblique",
    "questions Bible",
    "Jésus Christ",
    "gloire de Dieu",
  ],
  other: {
    author: "Guy Landry Toukpo",
  },
  icons: {
    icon: [
      {
        url:
          "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230a0524'/%3E%3Cpath d='M16 5l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-2.9-5.4 2.9 1.2-6L7.3 11.4l6.1-.8z' fill='%23edc063'/%3E%3C/svg%3E",
        type: "image/svg+xml",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0524",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Thème actif (couleurs + polices) : change automatiquement à chaque
  // nouvelle campagne décidée par l'administrateur.
  let themeVars: Record<string, string> = {};
  try {
    const theme = await getActiveTheme();
    themeVars = theme.vars;
  } catch {
    // En cas d'indisponibilité de la base au boot, garder le thème par défaut.
  }

  return (
    <html lang="fr" style={themeVars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?family=${ALL_FONT_FAMILIES}&display=swap`}
        />
      </head>
      <body className="min-h-dvh antialiased">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-px bg-gradient-to-r from-transparent via-gold-400/80 to-transparent"
        />
        {children}
      </body>
    </html>
  );
}
