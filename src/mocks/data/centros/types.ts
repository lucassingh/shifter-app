/**
 * Datos semilla de los centros (tenants) de Nodo Salud.
 *
 * Cada centro trae su marca, su oferta (áreas, profesionales, servicios) y las
 * coberturas que acepta. Lo que se muestra en el portal público sale de acá;
 * en la etapa 3 lo mismo pasa a leerse desde el repositorio multitenant.
 * Acá NO van pacientes ni turnos: eso vive aparte y nunca llega al portal.
 */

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
  /** Foto de portada del portal. */
  portada: { src: string; alt: string };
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
  marca: MarcaCentro;
  bienvenida: { titulo: string; bajada: string };
  areas: Area[];
  consultorios: Consultorio[];
  profesionales: ProfesionalCentro[];
  servicios: ServicioCentro[];
  coberturas: Cobertura[];
};
