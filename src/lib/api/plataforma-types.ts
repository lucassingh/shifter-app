/* ============================================================================
   Plataforma: los centros (tenants) de Nodo Salud, su cuenta y su apariencia.
   Se reexporta desde types.ts.
   ========================================================================== */

import type { TipografiaId } from "@/lib/tipografias";

/** Rol de quien usa el panel. `admin` es la secretaría general del centro. */
export type Role = "superadmin" | "admin" | "professional" | "patient";

/**
 * Apariencia del centro (marca blanca). Todo es opcional: lo que el centro no
 * cargó se completa con la marca de Nodo Salud.
 */
export type Apariencia = {
  /** Color principal: botones, links, el item activo del menú. ≥ 4.5:1 con blanco. */
  color?: string;
  /** El color en modo oscuro (más claro, con texto oscuro encima). */
  colorOscuro?: string;
  /** Texto sobre el tinte y titulares. */
  ink?: string;
  /** Solo gráfico: acentos y puntos de estado. */
  accent?: string;
  /** Fondos suaves. */
  tint?: string;
  logo?: string;
  logoReverso?: string;
  /** Ícono cuadrado del centro: menú del panel y avatar. */
  isotipo?: string;
  favicon?: string;
  /** Par de tipografías del centro (src/config/fonts.ts). Sin cargar: las de Nodo Salud. */
  tipografia?: TipografiaId;
};

export type EstadoCentro = "activo" | "suspendido";

export type Cuota = {
  estado: "al-dia" | "vencida";
  /** Próximo vencimiento si está al día; desde cuándo, si está vencida. */
  fecha: string;
};

export type Consultorio = { id: string; nombre: string; piso: string };

/** El centro como lo ve su propia gente (secretaría, profesionales, pacientes). */
export type CentroPropio = {
  id: string;
  slug: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  whatsapp: string;
  estado: EstadoCentro;
  publicado: boolean;
  apariencia: Apariencia;
  consultorios: Consultorio[];
};

/**
 * El centro como lo ve el superadmin: cuenta, URL, apariencia y métricas
 * agregadas. Nunca trae datos de pacientes (Ley 25.326).
 */
export type CentroPlataforma = {
  id: string;
  slug: string;
  nombre: string;
  ciudad: string;
  estado: EstadoCentro;
  publicado: boolean;
  /** Centro inventado para la demo. */
  ficticio: boolean;
  /** Tiene su sitio público cargado: sin eso, publicarlo no muestra nada. */
  portal: boolean;
  alta: string;
  cuota: Cuota;
  apariencia: Apariencia;
  /** Profesionales con agenda en el sistema: cada uno es una licencia. */
  licencias: number;
  especialidades: number;
  /** Turnos dados en los últimos 30 días (solo el número). */
  turnos30d: number;
  /** Ocupación de la semana (0 a 1). */
  ocupacion: number;
};

export type PlataformaResumen = {
  centros: number;
  activos: number;
  suspendidos: number;
  cuotasVencidas: number;
  licencias: number;
  turnos30d: number;
};

export type NuevoCentroInput = {
  nombre: string;
  slug: string;
  ciudad: string;
  direccion?: string;
  whatsapp?: string;
  apariencia?: Apariencia;
};

export type CambiosCentro = {
  estado?: EstadoCentro;
  publicado?: boolean;
  slug?: string;
  cuota?: Cuota;
};

/** Alta o edición de un profesional desde la secretaría. */
export type ProfesionalInput = {
  title: "Dr." | "Dra." | "Lic.";
  firstName: string;
  lastName: string;
  specialtyId: string;
  room: string;
  /** Días (1 = lunes) y franja de atención. */
  weekdays: number[];
  from: string;
  to: string;
  slotMinutes: number;
  insuranceIds: string[];
  privateFee: number;
  minAge?: number;
  firstVisitPrivate?: boolean;
};
