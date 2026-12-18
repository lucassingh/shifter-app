import { centrosSeed } from "@/mocks/data/centros";
import { getCentroBySlug, getCentros } from "@/mocks/db";
import type { Area, CentroSeed, Cobertura, CoberturaTipo, MarcaCentro, Modalidad } from "@/mocks/data/centros";

/**
 * Vista pública de un centro: lo que muestra su portal (/<slug>).
 *
 * Solo expone la oferta del centro (áreas, profesionales, servicios,
 * coberturas). Nunca pacientes ni turnos.
 *
 * La URL, si está publicado y si está suspendido salen del registro de la
 * plataforma (lo que administra el superadmin); la oferta y el contenido del
 * sitio, de la carga inicial del centro. Un centro sin sitio cargado (sin
 * marca) no tiene portal, aunque esté publicado.
 */

/** Rutas propias de la app que un centro no puede usar como slug. */
export const SLUGS_RESERVADOS = new Set([
  "api", "dashboard", "login", "logout", "reservar", "registro", "admin", "panel",
  "centros", "brand", "superadmin", "terminos", "favicon.ico", "icon.svg", "robots.txt", "sitemap.xml", "_next",
]);

export type PortalItem = {
  id: string;
  tipo: "profesional" | "servicio";
  nombre: string;
  /** Apellido primero, para ordenar y para la cartilla. */
  nombreOrden: string;
  areaId: string;
  especialidad: string;
  consultorio: string;
  modalidad: Modalidad;
  coberturas: string[];
  coberturaIds: string[];
  honorarioParticular: number | null;
  avisos: string[];
  detalle?: string;
  integrantes: string[];
};

export type PortalArea = Area & { cantidad: number; especialidades: string[] };

export type PortalCentro = {
  id: string;
  slug: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  whatsapp: string;
  suspendido: boolean;
  datosDeDemo: boolean;
  marca: MarcaCentro;
  bienvenida: CentroSeed["bienvenida"];
  areas: PortalArea[];
  cartilla: PortalItem[];
  coberturas: Record<Exclude<CoberturaTipo, "particular">, Cobertura[]>;
  totales: { profesionales: number; especialidades: number; coberturas: number; servicios: number };
};

const porId = <T extends { id: string }>(items: T[]) => new Map(items.map((item) => [item.id, item]));

export function slugValido(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !SLUGS_RESERVADOS.has(slug);
}

/** Slugs de los portales publicados, para prerenderizarlos. Un portal necesita la marca del centro. */
export function slugsPublicados() {
  return getCentros()
    .filter((centro) => centro.publicado && tienePortal(centro.id) && slugValido(centro.slug))
    .map((centro) => centro.slug);
}

/** Si el centro tiene su sitio cargado (marca, bienvenida y oferta). */
export function tienePortal(centroId: string) {
  return Boolean(centrosSeed.find((item) => item.id === centroId)?.marca);
}

export function getPortalCentro(slug: string): PortalCentro | null {
  if (!slugValido(slug)) return null;
  const registro = getCentroBySlug(slug);
  if (!registro?.publicado) return null;
  const centro = centrosSeed.find((item) => item.id === registro.id);
  if (!centro?.marca) return null;
  const marca = centro.marca;

  const consultorios = porId(centro.consultorios);
  const coberturas = porId(centro.coberturas);
  const nombresDe = (ids: string[]) =>
    ids.map((id) => coberturas.get(id)?.nombre).filter((nombre): nombre is string => Boolean(nombre));

  const profesionales: PortalItem[] = centro.profesionales.map((p) => ({
    id: p.id,
    tipo: "profesional",
    nombre: `${p.titulo} ${p.nombre} ${p.apellido}`,
    nombreOrden: `${p.apellido}, ${p.nombre}`,
    areaId: p.areaId,
    especialidad: p.especialidad,
    consultorio: consultorios.get(p.consultorioId)?.nombre ?? "",
    modalidad: p.modalidad,
    coberturas: nombresDe(p.coberturaIds),
    coberturaIds: p.coberturaIds,
    honorarioParticular: p.honorarioParticular,
    avisos: p.avisos,
    detalle: p.perfil,
    integrantes: [],
  }));

  const servicios: PortalItem[] = centro.servicios.map((s) => ({
    id: s.id,
    tipo: "servicio",
    nombre: s.nombre,
    nombreOrden: s.nombre,
    areaId: s.areaId,
    especialidad: "Servicio",
    consultorio: consultorios.get(s.consultorioId)?.nombre ?? "",
    modalidad: s.modalidad,
    coberturas: nombresDe(s.coberturaIds),
    coberturaIds: s.coberturaIds,
    honorarioParticular: s.honorarioParticular,
    avisos: s.avisos,
    detalle: s.descripcion,
    integrantes: s.integrantes,
  }));

  const cartilla = [...profesionales, ...servicios];

  const areas: PortalArea[] = centro.areas.map((area) => {
    const items = cartilla.filter((item) => item.areaId === area.id);
    return {
      ...area,
      cantidad: items.reduce((total, item) => total + (item.tipo === "profesional" ? 1 : item.integrantes.length), 0),
      especialidades: [...new Set(items.map((item) => (item.tipo === "servicio" ? item.nombre : item.especialidad)))],
    };
  });

  const deTipo = (tipo: CoberturaTipo) => centro.coberturas.filter((item) => item.tipo === tipo);

  return {
    id: centro.id,
    slug: registro.slug,
    nombre: registro.nombre,
    ciudad: registro.ciudad,
    direccion: registro.direccion,
    whatsapp: registro.whatsapp,
    suspendido: registro.estado !== "activo",
    datosDeDemo: centro.datosDeDemo,
    marca,
    bienvenida: centro.bienvenida,
    areas,
    cartilla,
    coberturas: { prepaga: deTipo("prepaga"), "obra-social": deTipo("obra-social"), mutual: deTipo("mutual") },
    totales: {
      profesionales: areas.reduce((total, area) => total + area.cantidad, 0),
      especialidades: centro.areas.length,
      coberturas: centro.coberturas.filter((item) => item.tipo !== "particular").length,
      servicios: servicios.length,
    },
  };
}

/** Link al turnero del centro, con el profesional ya elegido si viene. */
export function sacarTurnoHref(slug: string, profesional?: string) {
  const params = new URLSearchParams();
  if (profesional) params.set("profesional", profesional);
  const query = params.toString();
  return `/${slug}/sacar-turno${query ? `?${query}` : ""}`;
}
