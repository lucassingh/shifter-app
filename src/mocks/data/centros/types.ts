import type { TipografiaId } from "@/lib/tipografias";
/**
 * Datos semilla de los centros (tenants) de Nodo Salud.
 *
 * Cada centro trae su marca, su oferta (áreas, profesionales, servicios), las
 * coberturas que acepta y cómo atiende cada profesional (agenda). De acá salen
 * el portal público y la base de cada centro en la API simulada (src/mocks/db.ts).
 * Acá NO van pacientes ni turnos: eso vive en la base de cada centro y nunca
 * llega al portal.
 */

import type { BookingRule, ScheduleBlock, SpecialtyArea } from "@/lib/api/types";

export type CoberturaTipo = "particular" | "prepaga" | "obra-social" | "mutual";

export type Cobertura = {
  id: string;
  nombre: string;
  tipo: CoberturaTipo;
};

/** Marca del centro: logo y un color con sus variantes (ver manual, 06-centros). */
export type MarcaCentro = {
  /** Botones y titulares (≥ 4.5:1 con blanco). */
  color: string;
  /** Hover y bandas oscuras del centro. */
  deep: string;
  /** Texto sobre el tinte. */
  ink: string;
  /** Solo gráfico: acentos, líneas. */
  accent: string;
  /** Fondos suaves. */
  tint: string;
  logo: string;
  logoReverso: string;
  /** Monograma o isotipo: ícono del centro en el panel y avatar. */
  isotipo: string;
  /** Favicon de su portal y de su panel. Si falta, se usa el de Nodo Salud. */
  favicon?: string;
  /** El color en modo oscuro del panel (más claro, con texto oscuro encima). */
  colorOscuro?: string;
  /** Foto de portada del portal. */
  portada: { src: string; alt: string };
  /** Pie del portal. Sin cargar: el carbón de Nodo Salud. */
  pie?: { fondo: string; linea: string; texto: string; suave: string };
  /** Par de tipografías de su marca. Sin cargar: las de Nodo Salud. */
  tipografia?: TipografiaId;
};

export type AreaIcono =
  | "clinica"
  | "pediatria"
  | "cardiologia"
  | "dermatologia"
  | "orl"
  | "odontologia"
  | "ginecologia"
  | "oftalmologia"
  | "traumatologia"
  | "urologia"
  | "neumonologia"
  | "endocrinologia"
  | "salud-mental"
  | "nutricion"
  | "kinesiologia"
  | "vacunatorio";

/** Agrupación de especialidades como la muestra el centro a sus pacientes. */
export type Area = {
  id: string;
  nombre: string;
  icono: AreaIcono;
  resumen: string;
};

export type Modalidad = "turno-online" | "orden-de-llegada";

export type ProfesionalCentro = {
  id: string;
  titulo: "Dr." | "Dra." | "Lic.";
  nombre: string;
  apellido: string;
  areaId: string;
  /** Especialidad tal como figura en la cartilla. */
  especialidad: string;
  consultorioId: string;
  modalidad: Modalidad;
  coberturaIds: string[];
  /** Honorario de la consulta particular, en pesos. Valor de demo. */
  honorarioParticular: number | null;
  /** Avisos públicos: reglas de edad, cobertura o primera consulta. */
  avisos: string[];
  /** Una línea sobre la práctica, si el centro la quiere mostrar. */
  perfil?: string;
};

/** Prestaciones que no son una persona: laboratorio, mapeo de lunares. */
export type ServicioCentro = {
  id: string;
  nombre: string;
  areaId: string;
  consultorioId: string;
  modalidad: Modalidad;
  coberturaIds: string[];
  honorarioParticular: number | null;
  avisos: string[];
  descripcion: string;
  /** Profesionales a cargo, cuando el centro los nombra. */
  integrantes: string[];
};

export type Consultorio = {
  id: string;
  nombre: string;
  piso: string;
};

/**
 * Cómo atiende cada profesional o servicio: lo que usa el turnero y no se
 * muestra tal cual en el portal (horarios, duración, reglas que aplica solo).
 */
export type AgendaProfesional = {
  especialidadIds: string[];
  horarios: ScheduleBlock[];
  /** Duración de cada turno en minutos. */
  duracion: number;
  reglas?: BookingRule[];
  /** Aviso para pacientes en el panel. */
  nota?: string;
  /** Texto en rojo del turnero anterior, para mostrar el antes y el después. */
  notaAnterior?: string;
  /** Número propio al que derivaba el turnero anterior. */
  whatsappAnterior?: string;
};

export type AgendaCentro = {
  /** Especialidades del turnero (más finas que las áreas del portal). */
  especialidades: { id: string; nombre: string; area: SpecialtyArea }[];
  /** Por id de profesional o de servicio. Sin entrada: no tiene agenda online. */
  porProfesional: Record<string, AgendaProfesional>;
  /** Cómo figuraba cada cobertura en el sistema anterior (duplicados, errores). */
  nombresAnteriores?: Record<string, string[]>;
  /** Profesionales con más demanda: la demo les genera agendas casi llenas. */
  demandaAlta?: string[];
};

/** Fee mensual del centro (sin montos: el modelo es implementación + fee). */
export type CuotaCentro = {
  estado: "al-dia" | "vencida";
  /** Próximo vencimiento si está al día; desde cuándo, si está vencida. */
  fecha: string;
};

export type CentroSeed = {
  /** Identificador interno y estable del centro (tenant). Nombra su carpeta de marca en /public/centros/<id>/. */
  id: string;
  /** URL pública del portal (/<slug>). La administra el superadmin y puede cambiar; el id no. */
  slug: string;
  nombre: string;
  ciudad: string;
  /** Dirección pública del centro. */
  direccion: string;
  /** Número de WhatsApp del centro, tal como se muestra. */
  whatsapp: string;
  /** Estado de la cuenta: un centro suspendido por falta de pago no publica su portal. */
  estado: "activo" | "suspendido";
  /** El superadmin decide si la URL del portal está publicada. */
  publicado: boolean;
  /** Marca los datos inventados para la demo (honorarios, consultorios, coberturas). */
  datosDeDemo: boolean;
  /** Centro inventado para mostrar el producto (no es un cliente). */
  ficticio?: boolean;
  /** Fecha de alta en Nodo Salud. */
  alta: string;
  cuota: CuotaCentro;
  /** Apariencia propia. null: el centro no cargó una y usa la de Nodo Salud. */
  marca: MarcaCentro | null;
  bienvenida: { titulo: string; bajada: string };
  areas: Area[];
  consultorios: Consultorio[];
  profesionales: ProfesionalCentro[];
  servicios: ServicioCentro[];
  coberturas: Cobertura[];
  agenda: AgendaCentro;
};
