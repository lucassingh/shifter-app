import type { ThemePreference } from "@/lib/preferences";

/**
 * Identidad del producto. Junto con theme.css y navigation.ts es todo lo que
 * hay que tocar para adaptar el dashboard a un cliente nuevo.
 */
export const siteConfig = {
  name: "Bilbao + Bourdichon",
  tagline: "Gestión de turnos",
  description:
    "Turnos online, WhatsApp 24/7 y agenda unificada para Bilbao + Bourdichon y Consultorios de la Recta.",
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

/** Raíz del panel. La landing vive en "/" y la reserva del paciente en "/reservar". */
export const DASHBOARD_HOME = "/dashboard";
