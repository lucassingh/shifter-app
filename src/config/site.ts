import type { ThemePreference } from "@/lib/preferences";

/**
 * Identidad del producto. Junto con theme.css y navigation.ts es todo lo que
 * hay que tocar para adaptar el dashboard a un cliente nuevo.
 */
export const siteConfig = {
  name: "Nodo Salud",
  tagline: "Turnos para centros de salud",
  description: "Turnos y gestión para centros de salud. Cada turno, en su lugar.",
  /** Dominio público: resuelve las URL absolutas de las imágenes para redes (Open Graph). */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://shifter-app.vercel.app",
  /** Logo de Nodo Salud; cada centro usa el suyo (src/lib/brand.ts). */
  logo: "/brand/nodo-salud.svg",
  lang: "es",
  locale: "es-AR",
  /** Zona horaria del negocio: define "hoy" en la agenda y en los turnos. */
  timeZone: "America/Argentina/Cordoba",
  version: "v0.1.0 · demo",
  /** Tema inicial para visitantes que todavía no eligieron uno. */
  defaultTheme: "light" as ThemePreference,
};

/** Raíz del panel. "/" queda reservada para la landing de Nodo Salud (etapa 4 del plan). */
export const DASHBOARD_HOME = "/dashboard";
