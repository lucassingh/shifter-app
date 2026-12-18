import { Figtree, Fraunces, Geist, Geist_Mono, Manrope } from "next/font/google";

/**
 * Tipografías del producto. Para cambiarlas, reemplazá los imports por otra
 * fuente de next/font y mantené los nombres de las variables CSS.
 */
export const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-brand-sans",
  display: "swap",
});

export const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-brand-mono",
  display: "swap",
});

/** Títulos de Nodo Salud y de los portales de los centros (manual de marca, 02-tipografia). */
export const fontDisplay = Manrope({
  subsets: ["latin"],
  variable: "--font-brand-display",
  display: "swap",
});

/*
 * Tipografías que puede elegir un centro para su marca. Se cargan sin precarga:
 * el navegador las baja solo en el portal o el panel del centro que las usa.
 */
export const fontFraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "opsz"],
  display: "swap",
  preload: false,
});

export const fontFigtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
  preload: false,
});
