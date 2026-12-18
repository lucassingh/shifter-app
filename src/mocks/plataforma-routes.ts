import type {
  CambiosCentro,
  CentroPlataforma,
  NuevoCentroInput,
  PlataformaResumen,
} from "@/lib/api/types";
import { addDays, daysBetween, startOfWeek } from "@/lib/dates";
import { addStaffUser } from "@/lib/session/users";
import { slugValido, tienePortal } from "@/lib/portal/centros";
import { scheduleSlots } from "./data/appointments";
import { checkApariencia } from "./centro-routes";
import { getCentros, getDb, type CentroRegistro } from "./db";
import { errorResponse, readJson, type Route } from "./http";

/**
 * Administración de la plataforma (solo superadmin): los centros como
 * cuentas. Las métricas son números agregados por centro; ninguna ruta de acá
 * devuelve un paciente, un turno o un nombre de paciente (Ley 25.326).
 */

function toPlataforma(centro: CentroRegistro): CentroPlataforma {
  const db = getDb(centro.id);
  const online = db.professionals.filter((item) => item.bookingMode === "online" && item.schedule.length > 0);
  const weekStart = startOfWeek(db.today);
  let capacity = 0;
  for (const pro of online) {
    for (let offset = 0; offset < 6; offset++) capacity += scheduleSlots(pro, addDays(weekStart, offset)).length;
  }
  const booked = db.appointments.filter(
    (item) => item.date >= weekStart && item.date < addDays(weekStart, 6) && item.status !== "cancelled",
  ).length;
  return {
    id: centro.id,
    slug: centro.slug,
    nombre: centro.nombre,
    ciudad: centro.ciudad,
    estado: centro.estado,
    publicado: centro.publicado,
    ficticio: centro.ficticio,
    portal: tienePortal(centro.id),
    alta: centro.alta,
    cuota: centro.cuota,
    apariencia: centro.apariencia,
    licencias: online.length,
    especialidades: db.specialties.filter((item) => item.professionalCount > 0).length,
    turnos30d: db.appointments.filter((item) => {
      const ago = daysBetween(item.createdAt.slice(0, 10), db.today);
      return ago >= 0 && ago < 30;
    }).length,
    ocupacion: capacity ? Math.min(1, booked / capacity) : 0,
  };
}

function slugProblem(slug: string, ownId?: string) {
  if (!slugValido(slug)) {
    return "La URL solo puede tener minúsculas, números y guiones, y no puede ser una palabra reservada (login, dashboard, api…).";
  }
  if (getCentros().some((item) => item.slug === slug && item.id !== ownId)) return "Esa URL ya es de otro centro.";
  return null;
}

export const plataformaRoutes: Route[] = [
  {
    method: "GET",
    pattern: /^\/plataforma\/centros$/,
    scope: "plataforma",
    permiso: ["list", "Centro"],
    handler: () => Response.json(getCentros().map(toPlataforma)),
  },
  {
    method: "GET",
    pattern: /^\/plataforma\/resumen$/,
    scope: "plataforma",
    permiso: ["read", "Plataforma"],
    handler: () => {
      const centros = getCentros().map(toPlataforma);
      const resumen: PlataformaResumen = {
        centros: centros.length,
        activos: centros.filter((item) => item.estado === "activo").length,
        suspendidos: centros.filter((item) => item.estado === "suspendido").length,
        cuotasVencidas: centros.filter((item) => item.cuota.estado === "vencida").length,
        licencias: centros.reduce((total, item) => total + item.licencias, 0),
        turnos30d: centros.reduce((total, item) => total + item.turnos30d, 0),
      };
      return Response.json(resumen);
    },
  },
  {
    method: "POST",
    pattern: /^\/plataforma\/centros$/,
    scope: "plataforma",
    permiso: ["create", "Centro"],
    handler: async ({ request }) => {
      const body = await readJson<NuevoCentroInput>(request);
      const nombre = body?.nombre?.trim() ?? "";
      const slug = body?.slug?.trim().toLowerCase() ?? "";
      if (nombre.length < 3) return errorResponse(422, "Escribí el nombre del centro.");
      if (!body?.ciudad?.trim()) return errorResponse(422, "Escribí la ciudad.");
      const problem = slugProblem(slug);
      if (problem) return errorResponse(422, problem);

      let id = slug;
      while (getCentros().some((item) => item.id === id)) id = `${id}-2`;
      const apariencia = checkApariencia(body.apariencia ?? {}, id);
      if ("error" in apariencia) return errorResponse(422, apariencia.error);

      const hoy = new Date().toISOString().slice(0, 10);
      const centro: CentroRegistro = {
        id,
        slug,
        nombre,
        ciudad: body.ciudad.trim(),
        direccion: body.direccion?.trim() ?? "",
        whatsapp: body.whatsapp?.trim() ?? "",
        estado: "activo",
        publicado: false,
        ficticio: true,
        alta: hoy,
        cuota: { estado: "al-dia", fecha: addDays(hoy, 30) },
        apariencia: apariencia.apariencia,
        consultorios: [{ id: "c1", nombre: "Consultorio 1", piso: "Planta baja" }],
      };
      getCentros().push(centro);

      // La cuenta de su secretaría general, para que el centro entre a configurarse.
      const email = `secretaria@${slug.replaceAll("-", "")}.test`;
      addStaffUser({
        id: `u-${id}-secretaria`,
        email,
        name: "Secretaría general",
        greetingName: "equipo",
        role: "admin",
        roleLabel: "Secretaría general",
        centroId: id,
      });
      return Response.json({ ...toPlataforma(centro), accesoSecretaria: email }, { status: 201 });
    },
  },
  {
    method: "PATCH",
    pattern: /^\/plataforma\/centros\/([^/]+)$/,
    scope: "plataforma",
    permiso: ["update", "Centro"],
    handler: async ({ params: [id], request }) => {
      const centro = getCentros().find((item) => item.id === decodeURIComponent(id));
      if (!centro) return errorResponse(404, "No existe ese centro.");
      const body = (await readJson<CambiosCentro>(request)) ?? {};

      if (body.slug !== undefined) {
        const slug = body.slug.trim().toLowerCase();
        const problem = slugProblem(slug, centro.id);
        if (problem) return errorResponse(422, problem);
        centro.slug = slug;
      }
      if (body.estado) {
        if (!["activo", "suspendido"].includes(body.estado)) return errorResponse(422, "Estado inválido.");
        centro.estado = body.estado;
      }
      if (body.publicado !== undefined) centro.publicado = Boolean(body.publicado);
      if (body.cuota) {
        if (!["al-dia", "vencida"].includes(body.cuota.estado)) return errorResponse(422, "Estado del fee inválido.");
        centro.cuota = { estado: body.cuota.estado, fecha: body.cuota.fecha || centro.cuota.fecha };
      }
      return Response.json(toPlataforma(centro));
    },
  },
];
