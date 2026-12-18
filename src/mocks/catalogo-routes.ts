import type { Insurance, InsuranceInput, InsuranceKind, Specialty, SpecialtyArea, SpecialtyInput } from "@/lib/api/types";
import { normalizeText } from "@/lib/utils";
import { slug } from "./centro-routes";
import type { MockDb } from "./db";
import { errorResponse, readJson, type Route } from "./http";

/**
 * Catálogo del centro: alta, edición y baja de especialidades y coberturas.
 * Lo administra la secretaría (src/lib/permisos). La baja se frena si el
 * registro está en uso, para no dejar fichas ni turnos apuntando a la nada.
 */

const AREAS: SpecialtyArea[] = ["adultos", "pediatria", "salud-mental", "estetica", "estudios", "odontologia"];
const KINDS: InsuranceKind[] = ["prepaga", "obra-social", "mutual"];

const mismoNombre = (a: string, b: string) => normalizeText(a).trim() === normalizeText(b).trim();
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

function nuevoId(base: string, usados: { id: string }[]) {
  let id = slug(base) || "item";
  while (usados.some((item) => item.id === id)) id = `${id}-2`;
  return id;
}

function specialtyProblem(input: SpecialtyInput | null, db: MockDb, id?: string) {
  const name = input?.name?.trim() ?? "";
  if (name.length < 3) return "Escribí el nombre de la especialidad.";
  if (name.length > 60) return "El nombre es demasiado largo.";
  if (!input?.area || !AREAS.includes(input.area)) return "Elegí el área.";
  if (db.specialties.some((item) => item.id !== id && mismoNombre(item.name, name))) return "Ya hay una especialidad con ese nombre.";
  return null;
}

function insuranceProblem(input: InsuranceInput | null, db: MockDb, id?: string) {
  const name = input?.name?.trim() ?? "";
  if (name.length < 2) return "Escribí el nombre de la cobertura.";
  if (name.length > 60) return "El nombre es demasiado largo.";
  if (!input?.kind || !KINDS.includes(input.kind)) return "Elegí si es prepaga, obra social o mutual.";
  const repetida = db.insurances.find(
    (item) => item.id !== id && (mismoNombre(item.name, name) || item.legacyNames.some((old) => mismoNombre(old, name))),
  );
  if (repetida) return `Ya está cargada como “${repetida.name}”.`;
  return null;
}

/** En qué se usa una cobertura: si está en uso, no se puede borrar. */
function usoDeCobertura(db: MockDb, id: string) {
  const profesionales = db.professionals.filter((item) => item.insuranceIds.includes(id)).length;
  const pacientes = db.patients.filter((item) => item.insuranceId === id).length;
  const turnos = db.appointments.filter((item) => item.insuranceId === id).length;
  const partes = [
    profesionales && plural(profesionales, "profesional la acepta", "profesionales la aceptan"),
    pacientes && plural(pacientes, "paciente la tiene", "pacientes la tienen"),
    turnos && plural(turnos, "turno la usa", "turnos la usan"),
  ].filter(Boolean);
  return partes.length ? partes.join(", ") : null;
}

export const catalogoRoutes: Route[] = [
  {
    method: "POST",
    pattern: /^\/specialties$/,
    scope: "centro",
    permiso: ["create", "Specialty"],
    handler: async ({ request, db }) => {
      const input = await readJson<SpecialtyInput>(request);
      const problem = specialtyProblem(input, db);
      if (problem || !input) return errorResponse(422, problem ?? "Faltan datos.");
      const specialty: Specialty = { id: nuevoId(input.name, db.specialties), name: input.name.trim(), area: input.area, professionalCount: 0 };
      db.specialties.push(specialty);
      return Response.json(specialty, { status: 201 });
    },
  },
  {
    method: "PATCH",
    pattern: /^\/specialties\/([^/]+)$/,
    scope: "centro",
    permiso: ["update", "Specialty"],
    handler: async ({ params: [id], request, db }) => {
      const specialty = db.specialties.find((item) => item.id === decodeURIComponent(id));
      if (!specialty) return errorResponse(404, "No existe esa especialidad.");
      const input = await readJson<SpecialtyInput>(request);
      const problem = specialtyProblem(input, db, specialty.id);
      if (problem || !input) return errorResponse(422, problem ?? "Faltan datos.");
      specialty.name = input.name.trim();
      specialty.area = input.area;
      return Response.json(specialty);
    },
  },
  {
    method: "DELETE",
    pattern: /^\/specialties\/([^/]+)$/,
    scope: "centro",
    permiso: ["delete", "Specialty"],
    handler: ({ params: [id], db }) => {
      const index = db.specialties.findIndex((item) => item.id === decodeURIComponent(id));
      if (index < 0) return errorResponse(404, "No existe esa especialidad.");
      const especialidad = db.specialties[index];
      const quienes = db.professionals.filter((item) => item.specialtyIds.includes(especialidad.id));
      if (quienes.length > 0) {
        return errorResponse(
          409,
          `La ${quienes.length === 1 ? "tiene" : "tienen"} ${plural(quienes.length, "profesional", "profesionales")}. Sacala de su ficha antes de borrarla.`,
        );
      }
      db.specialties.splice(index, 1);
      return Response.json({ ok: true });
    },
  },
  {
    method: "POST",
    pattern: /^\/insurances$/,
    scope: "centro",
    permiso: ["create", "Insurance"],
    handler: async ({ request, db }) => {
      const input = await readJson<InsuranceInput>(request);
      const problem = insuranceProblem(input, db);
      if (problem || !input) return errorResponse(422, problem ?? "Faltan datos.");
      const insurance: Insurance = {
        id: nuevoId(input.name, db.insurances),
        name: input.name.trim(),
        kind: input.kind,
        legacyNames: [],
        professionalCount: 0,
      };
      db.insurances.push(insurance);
      return Response.json(insurance, { status: 201 });
    },
  },
  {
    method: "PATCH",
    pattern: /^\/insurances\/([^/]+)$/,
    scope: "centro",
    permiso: ["update", "Insurance"],
    handler: async ({ params: [id], request, db }) => {
      const insurance = db.insurances.find((item) => item.id === decodeURIComponent(id));
      if (!insurance) return errorResponse(404, "No existe esa cobertura.");
      if (insurance.kind === "particular") return errorResponse(409, "La atención particular es fija del sistema.");
      const input = await readJson<InsuranceInput>(request);
      const problem = insuranceProblem(input, db, insurance.id);
      if (problem || !input) return errorResponse(422, problem ?? "Faltan datos.");
      insurance.name = input.name.trim();
      insurance.kind = input.kind;
      return Response.json(insurance);
    },
  },
  {
    method: "DELETE",
    pattern: /^\/insurances\/([^/]+)$/,
    scope: "centro",
    permiso: ["delete", "Insurance"],
    handler: ({ params: [id], db }) => {
      const index = db.insurances.findIndex((item) => item.id === decodeURIComponent(id));
      if (index < 0) return errorResponse(404, "No existe esa cobertura.");
      if (db.insurances[index].kind === "particular") return errorResponse(409, "La atención particular es fija del sistema.");
      const uso = usoDeCobertura(db, db.insurances[index].id);
      if (uso) return errorResponse(409, `No se puede borrar: ${uso}.`);
      db.insurances.splice(index, 1);
      return Response.json({ ok: true });
    },
  },
];
