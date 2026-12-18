import { esTipografia } from "@/lib/tipografias";
import type {
  Apariencia,
  CentroPropio,
  Professional,
  ProfesionalInput,
  Weekday,
} from "@/lib/api/types";
import { isHex, mix, primaryProblem } from "@/lib/color";
import type { CentroRegistro, MockDb } from "./db";
import { errorResponse, readJson, type Route } from "./http";
import { ACTIVE_STATUSES, indexDb, toProfessionalSummary } from "./views";

/**
 * El centro como cuenta: sus datos, su apariencia (marca blanca), sus
 * consultorios y el alta, edición y baja de profesionales. Todo sobre el
 * centro de la sesión; editar es de la secretaría.
 */

export function centroPropio(centro: CentroRegistro): CentroPropio {
  return {
    id: centro.id,
    slug: centro.slug,
    nombre: centro.nombre,
    ciudad: centro.ciudad,
    direccion: centro.direccion,
    whatsapp: centro.whatsapp,
    estado: centro.estado,
    publicado: centro.publicado,
    apariencia: centro.apariencia,
    consultorios: centro.consultorios,
  };
}

/** Imágenes de la apariencia: SVG, PNG o WebP, hasta 300 KB, como data URL o ruta propia del centro. */
const IMAGE = /^data:image\/(svg\+xml|png|webp);base64,[a-z0-9+/=]+$/i;
const MAX_IMAGE = 400_000;

function imageProblem(value: string | undefined, centroId: string) {
  if (value === undefined || value === "") return null;
  if (value.startsWith(`/centros/${centroId}/`)) return null;
  if (!IMAGE.test(value)) return "La imagen tiene que ser SVG, PNG o WebP.";
  if (value.length > MAX_IMAGE) return "La imagen pesa más de 300 KB.";
  return null;
}

/** Valida y completa una apariencia nueva. Devuelve el error o la apariencia lista para guardar. */
export function checkApariencia(input: Apariencia, centroId: string): { error: string } | { apariencia: Apariencia } {
  const apariencia: Apariencia = {};
  if (input.color) {
    const problem = primaryProblem(input.color);
    if (problem) return { error: problem };
    apariencia.color = input.color.toLowerCase();
    apariencia.colorOscuro = isHex(input.colorOscuro) ? input.colorOscuro : mix(input.color, 0.45);
    apariencia.ink = isHex(input.ink) ? input.ink : mix(input.color, 0.55, "#000000");
    apariencia.accent = isHex(input.accent) ? input.accent : mix(input.color, 0.3);
    apariencia.tint = isHex(input.tint) ? input.tint : mix(input.color, 0.9);
  }
  for (const key of ["logo", "logoReverso", "isotipo", "favicon"] as const) {
    const problem = imageProblem(input[key], centroId);
    if (problem) return { error: problem };
    if (input[key]) apariencia[key] = input[key];
  }
  if (input.tipografia && input.tipografia !== "nodo") {
    if (!esTipografia(input.tipografia)) return { error: "Elegí una tipografía de la lista." };
    apariencia.tipografia = input.tipografia;
  }
  return { apariencia };
}

const WEEKDAYS = new Set([1, 2, 3, 4, 5, 6]);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function professionalProblem(input: ProfesionalInput | null, db: MockDb) {
  if (!input) return "Faltan los datos del profesional.";
  if (!["Dr.", "Dra.", "Lic."].includes(input.title)) return "Elegí el título.";
  if (input.firstName.trim().length < 2 || input.lastName.trim().length < 2) return "Completá nombre y apellido.";
  if (!db.specialties.some((item) => item.id === input.specialtyId)) return "Elegí una especialidad del centro.";
  if (!input.weekdays.length || input.weekdays.some((day) => !WEEKDAYS.has(day))) return "Elegí al menos un día de atención.";
  if (!TIME.test(input.from) || !TIME.test(input.to) || input.from >= input.to) return "Revisá el horario de atención.";
  if (![10, 15, 20, 30, 40, 45, 60].includes(input.slotMinutes)) return "Elegí la duración del turno.";
  if (!input.insuranceIds.includes("particular")) input.insuranceIds = ["particular", ...input.insuranceIds];
  if (input.insuranceIds.some((id) => !db.insurances.some((item) => item.id === id))) return "Hay una cobertura que el centro no tiene.";
  if (!Number.isFinite(input.privateFee) || input.privateFee < 0) return "Revisá el honorario particular.";
  return null;
}

export function slug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function applyProfessional(target: Professional, input: ProfesionalInput) {
  target.title = input.title;
  target.firstName = input.firstName.trim();
  target.lastName = input.lastName.trim();
  target.displayName = `${input.title} ${target.firstName} ${target.lastName}`;
  target.specialtyIds = [input.specialtyId];
  target.room = input.room;
  target.slotMinutes = input.slotMinutes;
  target.schedule = input.weekdays.map((weekday) => ({ weekday: weekday as Weekday, from: input.from, to: input.to }));
  target.insuranceIds = input.insuranceIds;
  target.privateFee = Math.round(input.privateFee);
  // El formulario maneja la edad mínima y la primera consulta particular; el resto de las reglas se conserva.
  target.rules = [
    ...target.rules.filter((rule) => rule.kind !== "min-age" && rule.kind !== "first-visit-private"),
    ...(input.minAge ? [{ kind: "min-age" as const, years: input.minAge }] : []),
    ...(input.firstVisitPrivate ? [{ kind: "first-visit-private" as const }] : []),
  ];
}

function recount(db: MockDb) {
  for (const item of db.specialties) item.professionalCount = db.professionals.filter((p) => p.specialtyIds.includes(item.id)).length;
  for (const item of db.insurances) item.professionalCount = db.professionals.filter((p) => p.insuranceIds.includes(item.id)).length;
}

export const centroRoutes: Route[] = [
  {
    method: "GET",
    pattern: /^\/centro$/,
    scope: "centro",
    permiso: ["read", "MiCentro"],
    handler: ({ centro }) => Response.json(centroPropio(centro)),
  },
  {
    method: "PATCH",
    pattern: /^\/centro\/apariencia$/,
    scope: "centro",
    permiso: ["update", "Apariencia"],
    handler: async ({ request, centro }) => {
      const body = await readJson<Apariencia & { restablecer?: boolean }>(request);
      if (!body) return errorResponse(422, "Faltan los datos de la apariencia.");
      if (body.restablecer) {
        centro.apariencia = {};
        return Response.json(centroPropio(centro));
      }
      const result = checkApariencia({ ...centro.apariencia, ...body }, centro.id);
      if ("error" in result) return errorResponse(422, result.error);
      centro.apariencia = result.apariencia;
      return Response.json(centroPropio(centro));
    },
  },
  {
    method: "POST",
    pattern: /^\/centro\/consultorios$/,
    scope: "centro",
    permiso: ["create", "Consultorio"],
    handler: async ({ request, centro }) => {
      const body = await readJson<{ nombre?: string; piso?: string }>(request);
      const nombre = body?.nombre?.trim() ?? "";
      if (nombre.length < 2) return errorResponse(422, "Poné un nombre al consultorio.");
      if (centro.consultorios.some((item) => item.nombre.toLowerCase() === nombre.toLowerCase())) {
        return errorResponse(409, "Ya hay un consultorio con ese nombre.");
      }
      const consultorio = { id: `c${Date.now().toString(36)}`, nombre, piso: body?.piso?.trim() || "Planta baja" };
      centro.consultorios.push(consultorio);
      return Response.json(consultorio, { status: 201 });
    },
  },
  {
    method: "POST",
    pattern: /^\/professionals$/,
    scope: "centro",
    permiso: ["create", "Professional"],
    handler: async ({ request, db }) => {
      const input = await readJson<ProfesionalInput>(request);
      const problem = professionalProblem(input, db);
      if (problem || !input) return errorResponse(422, problem ?? "Faltan datos.");

      let id = slug(input.lastName);
      while (db.professionals.some((item) => item.id === id)) id = `${id}-2`;
      const professional: Professional = {
        id,
        title: input.title,
        firstName: "",
        lastName: "",
        displayName: "",
        specialtyIds: [],
        license: `MP ${20_000 + db.professionals.length * 37}`,
        bookingMode: "online",
        slotMinutes: 20,
        schedule: [],
        insuranceIds: [],
        rules: [],
        privateFee: 0,
        room: "",
        colorIndex: db.professionals.length % 8,
      };
      applyProfessional(professional, input);
      db.professionals.push(professional);
      recount(db);
      return Response.json(toProfessionalSummary(db, professional, indexDb(db)), { status: 201 });
    },
  },
  {
    method: "PATCH",
    pattern: /^\/professionals\/([^/]+)$/,
    scope: "centro",
    permiso: ["update", "Professional"],
    handler: async ({ params: [id], request, db }) => {
      const professional = db.professionals.find((item) => item.id === decodeURIComponent(id));
      if (!professional) return errorResponse(404, "No existe ese profesional.");
      const input = await readJson<ProfesionalInput>(request);
      const problem = professionalProblem(input, db);
      if (problem || !input) return errorResponse(422, problem ?? "Faltan datos.");
      applyProfessional(professional, input);
      recount(db);
      return Response.json(toProfessionalSummary(db, professional, indexDb(db)));
    },
  },
  {
    method: "DELETE",
    pattern: /^\/professionals\/([^/]+)$/,
    scope: "centro",
    permiso: ["delete", "Professional"],
    handler: ({ params: [id], db }) => {
      const index = db.professionals.findIndex((item) => item.id === decodeURIComponent(id));
      if (index < 0) return errorResponse(404, "No existe ese profesional.");
      const upcoming = db.appointments.filter(
        (item) => item.professionalId === db.professionals[index].id && item.date >= db.today && ACTIVE_STATUSES.has(item.status),
      ).length;
      if (upcoming > 0) {
        return errorResponse(
          409,
          `Tiene ${upcoming} ${upcoming === 1 ? "turno" : "turnos"} por delante. Cancelalos o reprogramalos antes de darlo de baja.`,
        );
      }
      db.professionals.splice(index, 1);
      recount(db);
      return Response.json({ ok: true });
    },
  },
];
