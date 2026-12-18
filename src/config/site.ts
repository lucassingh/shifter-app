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
  /** Sede donde atienden los profesionales. */
  location: "Consultorios de la Recta · Córdoba",
  /** El isotipo es el componente BrandMark (src/components/brand). */
  logo: null as string | null,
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
