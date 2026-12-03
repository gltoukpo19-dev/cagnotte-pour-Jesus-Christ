/**
 * Thèmes visuels du jeu. À chaque nouvelle campagne, le thème actif tourne
 * automatiquement (couleurs + polices), pour que les participants découvrent
 * une nouvelle présentation à chaque campagne.
 */

export type Theme = {
  id: string;
  label: string;
  displayFont: string;
  bodyFont: string;
  /** Surcharges de variables CSS posées sur <html>. */
  vars: Record<string, string>;
};

export const THEMES: Theme[] = [
  {
    id: "gloire-or",
    label: "Gloire d'Or (nuit royale dorée)",
    displayFont: "Cinzel",
    bodyFont: "Manrope",
    vars: {
      "--font-display": '"Cinzel", "Playfair Display", Georgia, serif',
      "--font-sans": '"Manrope", "Segoe UI", system-ui, sans-serif',
      "--color-night-950": "#050214",
      "--color-night-900": "#0a0524",
      "--color-night-800": "#110836",
      "--color-royal-500": "#5a2fc4",
      "--color-royal-600": "#43209b",
      "--color-royal-700": "#2f1670",
      "--color-gold-100": "#fdf7e5",
      "--color-gold-200": "#f9e9bd",
      "--color-gold-300": "#f4d78e",
      "--color-gold-400": "#edc063",
      "--color-gold-500": "#d9a13a",
      "--color-gold-600": "#b47f22",
      "--bg-hero": "rgba(237,192,99,0.22)",
      "--bg-b": "rgba(90,47,196,0.35)",
      "--bg-c": "rgba(168,50,79,0.28)",
      "--bg-d": "rgba(217,161,58,0.18)",
    },
  },
  {
    id: "nuit-royale",
    label: "Nuit Royale (indigo profond, argent lunaire)",
    displayFont: "Playfair Display",
    bodyFont: "Nunito",
    vars: {
      "--font-display": '"Playfair Display", Georgia, serif',
      "--font-sans": '"Nunito", "Segoe UI", system-ui, sans-serif',
      "--color-night-950": "#04060f",
      "--color-night-900": "#0a0f24",
      "--color-night-800": "#141b3d",
      "--color-royal-500": "#6d5ae0",
      "--color-royal-600": "#5343c2",
      "--color-royal-700": "#3a2f96",
      "--color-gold-100": "#f4f6ff",
      "--color-gold-200": "#dfe4ff",
      "--color-gold-300": "#c3ccf5",
      "--color-gold-400": "#a5b1e8",
      "--color-gold-500": "#8493d6",
      "--color-gold-600": "#6a79bd",
      "--bg-hero": "rgba(165,177,232,0.20)",
      "--bg-b": "rgba(109,90,224,0.38)",
      "--bg-c": "rgba(58,47,150,0.35)",
      "--bg-d": "rgba(132,147,214,0.16)",
    },
  },
  {
    id: "jardin-emeraude",
    label: "Jardin d'Émeraude (vert profond, or des champs)",
    displayFont: "Cormorant Garamond",
    bodyFont: "Source Sans 3",
    vars: {
      "--font-display": '"Cormorant Garamond", Georgia, serif',
      "--font-sans": '"Source Sans 3", "Segoe UI", system-ui, sans-serif',
      "--color-night-950": "#03130c",
      "--color-night-900": "#062015",
      "--color-night-800": "#0a3324",
      "--color-royal-500": "#2f9e6e",
      "--color-royal-600": "#25855c",
      "--color-royal-700": "#1b6a4a",
      "--color-gold-100": "#f6fbef",
      "--color-gold-200": "#e9f5cf",
      "--color-gold-300": "#d8ecab",
      "--color-gold-400": "#c4de83",
      "--color-gold-500": "#a9c95c",
      "--color-gold-600": "#8aa844",
      "--bg-hero": "rgba(196,222,131,0.20)",
      "--bg-b": "rgba(47,158,110,0.35)",
      "--bg-c": "rgba(27,106,74,0.35)",
      "--bg-d": "rgba(169,201,92,0.16)",
    },
  },
  {
    id: "aube-de-paques",
    label: "Aube de Pâques (aube rosée, cuivre)",
    displayFont: "Marcellus",
    bodyFont: "Manrope",
    vars: {
      "--font-display": '"Marcellus", Georgia, serif',
      "--font-sans": '"Manrope", "Segoe UI", system-ui, sans-serif',
      "--color-night-950": "#160a10",
      "--color-night-900": "#241021",
      "--color-night-800": "#3a1a30",
      "--color-royal-500": "#c65d7b",
      "--color-royal-600": "#a84a68",
      "--color-royal-700": "#833752",
      "--color-gold-100": "#fdf1e7",
      "--color-gold-200": "#fbe3d3",
      "--color-gold-300": "#f6c9ae",
      "--color-gold-400": "#eeab7f",
      "--color-gold-500": "#dd8a56",
      "--color-gold-600": "#bb6f42",
      "--bg-hero": "rgba(238,171,127,0.22)",
      "--bg-b": "rgba(198,93,123,0.35)",
      "--bg-c": "rgba(131,55,82,0.32)",
      "--bg-d": "rgba(221,138,86,0.18)",
    },
  },
];

export function getTheme(index: number): Theme {
  const safe = Number.isFinite(index) ? ((index % THEMES.length) + THEMES.length) % THEMES.length : 0;
  return THEMES[safe];
}

export function nextThemeIndex(index: number): number {
  return (index + 1) % THEMES.length;
}

/** Familles Google Fonts à charger (toutes les polices des thèmes). */
export const ALL_FONT_FAMILIES =
  "Cinzel:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=Marcellus&family=Manrope:wght@400;500;600;700;800&family=Nunito:wght@400;600;700;800&family=Source+Sans+3:wght@400;600;700";
