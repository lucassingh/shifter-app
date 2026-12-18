import { getCentro, getDb } from "@/mocks/db";
import { verifySessionToken } from "./token";
import { findStaffById, type SessionUser } from "./users";

/**
 * Del token de la cookie al usuario de la sesión, con su centro. Lo usan el
 * panel (current.ts) y la API simulada (mocks/scope.ts): es la única puerta
 * para saber de qué centro es quien pide algo.
 *
 * Devuelve null si el token no vale, si el usuario ya no existe o si su centro
 * está suspendido (sus usuarios no entran; el superadmin sí).
 */
export type ResolvedSession = { user: SessionUser; via: string };

export function resolveSession(token: string | undefined): ResolvedSession | null {
  const session = verifySessionToken(token);
  if (!session) return null;

  const user = session.sub.startsWith("paciente:") ? patientUser(session.sub) : findStaffById(session.sub);
  if (!user) return null;

  // Quien pertenece a un centro pierde la sesión si el centro deja de estar activo.
  if (user.centroId) {
    const centro = getCentro(user.centroId);
    if (!centro || centro.estado !== "activo") return null;
  }
  return { user, via: session.via };
}

function patientUser(subject: string): SessionUser | undefined {
  const [, centroId, patientId] = subject.split(":");
  if (!centroId || !patientId || !getCentro(centroId)) return undefined;
  const patient = getDb(centroId).patients.find((item) => item.id === patientId);
  if (!patient) return undefined;
  return {
    id: subject,
    email: patient.email,
    name: patient.fullName,
    greetingName: patient.firstName,
    role: "patient",
    roleLabel: "Paciente",
    centroId,
    patientId: patient.id,
  };
}

/**
 * Solo el centro de la sesión, sin mirar la hora ni los datos del día: lo usa
 * la metadata del panel (título y favicon), que se resuelve antes que el resto
 * de la página. No da acceso a nada: eso lo decide resolveSession.
 */
export function centroDeSesion(token: string | undefined) {
  const session = verifySessionToken(token, null);
  if (!session) return undefined;
  const centroId = session.sub.startsWith("paciente:") ? session.sub.split(":")[1] : findStaffById(session.sub)?.centroId;
  return getCentro(centroId);
}

/** Lee el valor de una cookie de un header `Cookie`. */
export function readCookie(header: string | null, name: string) {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}
