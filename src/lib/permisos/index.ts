import { createMongoAbility, subject, type ForcedSubject, type MongoAbility, type MongoQuery } from "@casl/ability";
import type { Role, SessionUser } from "@/lib/session/users";

/**
 * Permisos de Nodo Salud, definidos una sola vez.
 *
 * Modelo: cada rol da un conjunto de habilidades (qué acción sobre qué cosa) y
 * algunas llevan condición de dueño ("sus turnos", "sus pacientes"). Lo
 * resuelve CASL: `ability.can("cancel", turno(t))`.
 *
 * La misma tabla la usan:
 * - la API (es la que manda: rechaza con 403 o filtra lo que no corresponde),
 * - las pantallas (requireAbility) y la navegación,
 * - los botones de cada pantalla, y "Mi perfil", que la lista en castellano.
 *
 * El aislamiento entre centros no depende de esta tabla: la API arma cada
 * pedido con la base del centro de la sesión y de ningún otro.
 *
 * Para cambiar qué puede hacer un rol, se cambia acá y en ningún otro lado.
 */

export type Accion =
  /** Entrar al listado completo (directorios, navegación). */
  | "list"
  | "read"
  | "create"
  | "update"
  | "delete"
  /** Pedir un módulo opcional. */
  | "request"
  /** Volver la demo a sus datos semilla. */
  | "reset"
  // Ciclo de un turno.
  | "confirm"
  | "check-in"
  | "call"
  | "attend"
  | "no-show"
  | "cancel"
  | "reschedule";

export type Sujeto =
  /** Resumen de la plataforma (superadmin). */
  | "Plataforma"
  /** Cuenta de un centro: estado, licencia, cuota, URL y publicación. */
  | "Centro"
  | "Demo"
  /** El centro propio: su inicio y sus datos básicos. */
  | "MiCentro"
  | "Apariencia"
  | "Consultorio"
  | "Modulo"
  | "Agenda"
  /** Indicadores del inicio. */
  | "Overview"
  | "Report"
  | "Appointment"
  | "Patient"
  | "Professional"
  | "Specialty"
  | "Insurance"
  | "Notification";

export type AppAbility = MongoAbility<[Accion, Sujeto | ForcedSubject<Sujeto>]>;

type Regla = {
  accion: Accion | Accion[];
  sujeto: Sujeto | Sujeto[];
  /** Condición de dueño, armada con los datos del usuario. */
  si?: (user: SessionUser) => MongoQuery;
};

/** Un permiso es una frase (la que ve el usuario en su perfil) y las reglas que la cumplen. */
type Permiso = { texto: string; reglas: Regla[] };

const suyos = {
  turnosDelProfesional: (user: SessionUser) => ({ professionalId: user.professionalId }),
  turnosDelPaciente: (user: SessionUser) => ({ patientId: user.patientId }),
  pacientesDelProfesional: (user: SessionUser) => ({ professionalIds: user.professionalId }),
  fichaPropia: (user: SessionUser) => ({ id: user.patientId }),
  perfilPropio: (user: SessionUser) => ({ id: user.professionalId }),
  avisosDelProfesional: (user: SessionUser) => ({ professionalId: user.professionalId }),
};

export const PERMISOS: Record<Role, Permiso[]> = {
  superadmin: [
    {
      texto: "Ver el resumen de la plataforma: centros, licencias y cuotas.",
      reglas: [{ accion: "read", sujeto: "Plataforma" }],
    },
    {
      texto: "Dar de alta centros y administrar su cuenta: estado, licencia y cuota.",
      reglas: [{ accion: ["list", "read", "create", "update"], sujeto: "Centro" }],
    },
    {
      texto: "Elegir la URL del portal de cada centro y publicarlo.",
      reglas: [{ accion: "update", sujeto: "Centro" }],
    },
    {
      texto: "Reiniciar los datos de la demo.",
      reglas: [{ accion: "reset", sujeto: "Demo" }],
    },
  ],
  admin: [
    {
      texto: "Ver el inicio, la agenda del día y los reportes de todo el centro.",
      reglas: [
        { accion: "read", sujeto: "MiCentro" },
        { accion: "read", sujeto: ["Overview", "Agenda", "Report"] },
      ],
    },
    {
      texto: "Recibir a los pacientes: confirmar, marcar la llegada o el ausente, cancelar y reprogramar turnos.",
      reglas: [
        {
          accion: ["list", "read", "update", "confirm", "check-in", "no-show", "cancel", "reschedule"],
          sujeto: "Appointment",
        },
      ],
    },
    {
      texto: "Ver los pacientes del centro y su historial de turnos.",
      reglas: [{ accion: ["list", "read"], sujeto: "Patient" }],
    },
    {
      texto: "Dar de alta, editar y dar de baja profesionales.",
      reglas: [{ accion: ["list", "read", "create", "update", "delete"], sujeto: "Professional" }],
    },
    {
      texto: "Administrar las especialidades y las obras sociales del centro: alta, edición y baja.",
      reglas: [{ accion: ["list", "read", "create", "update", "delete"], sujeto: ["Specialty", "Insurance"] }],
    },
    {
      texto: "Administrar los consultorios.",
      reglas: [{ accion: ["list", "create"], sujeto: "Consultorio" }],
    },
    {
      texto: "Cambiar la apariencia del centro: logo, colores y favicon.",
      reglas: [{ accion: ["read", "update"], sujeto: "Apariencia" }],
    },
    {
      texto: "Pedir módulos opcionales.",
      reglas: [{ accion: ["list", "request"], sujeto: "Modulo" }],
    },
    {
      texto: "Recibir los avisos del centro.",
      reglas: [{ accion: ["list", "read", "update"], sujeto: "Notification" }],
    },
  ],
  professional: [
    {
      texto: "Ver tu agenda, tus turnos y cómo viene tu día.",
      reglas: [
        { accion: "read", sujeto: ["MiCentro", "Overview", "Agenda", "Specialty", "Insurance"] },
        { accion: "list", sujeto: "Appointment" },
        { accion: "read", sujeto: "Appointment", si: suyos.turnosDelProfesional },
        { accion: "read", sujeto: "Professional", si: suyos.perfilPropio },
      ],
    },
    {
      texto: "Avisar que pase, marcar atendido o ausente y anotar en tus turnos.",
      reglas: [{ accion: ["call", "attend", "no-show", "update"], sujeto: "Appointment", si: suyos.turnosDelProfesional }],
    },
    {
      texto: "Ver la ficha de tus pacientes.",
      reglas: [
        { accion: "list", sujeto: "Patient" },
        { accion: "read", sujeto: "Patient", si: suyos.pacientesDelProfesional },
      ],
    },
    {
      texto: "Recibir los avisos de tu agenda.",
      reglas: [
        { accion: "list", sujeto: "Notification" },
        { accion: ["read", "update"], sujeto: "Notification", si: suyos.avisosDelProfesional },
      ],
    },
  ],
  patient: [
    {
      texto: "Ver la cartilla: profesionales, especialidades y coberturas.",
      reglas: [
        { accion: "read", sujeto: ["MiCentro", "Insurance"] },
        { accion: ["list", "read"], sujeto: ["Professional", "Specialty"] },
      ],
    },
    {
      texto: "Sacar turnos para vos.",
      reglas: [{ accion: "create", sujeto: "Appointment", si: suyos.turnosDelPaciente }],
    },
    {
      texto: "Confirmar, cancelar o reprogramar tus turnos.",
      reglas: [
        { accion: "list", sujeto: "Appointment" },
        { accion: ["read", "confirm", "cancel", "reschedule"], sujeto: "Appointment", si: suyos.turnosDelPaciente },
      ],
    },
    {
      texto: "Ver tus datos.",
      reglas: [{ accion: "read", sujeto: "Patient", si: suyos.fichaPropia }],
    },
  ],
};

/** Lo que cada rol no puede, para que quede dicho en su perfil. */
export const LIMITES: Record<Role, string[]> = {
  superadmin: ["No ve pacientes, turnos ni agendas de ningún centro (Ley 25.326)."],
  admin: [
    "No saca turnos: los pacientes los reservan desde el portal o por WhatsApp.",
    "No ve datos de otros centros.",
  ],
  professional: ["No da turnos.", "No ve la agenda ni los pacientes de otros profesionales."],
  patient: ["No ve datos de otros pacientes."],
};

/** Un rol de centro sin centro, o un profesional o paciente sin su ficha, no tiene permisos. */
function identidadCompleta(user: SessionUser) {
  if (user.role === "superadmin") return user.centroId === null;
  if (!user.centroId) return false;
  if (user.role === "professional") return Boolean(user.professionalId);
  if (user.role === "patient") return Boolean(user.patientId);
  return true;
}

export function defineAbilityFor(user: SessionUser | null | undefined): AppAbility {
  if (!user || !identidadCompleta(user)) return createMongoAbility<AppAbility>([]);
  const rules = PERMISOS[user.role].flatMap((permiso) =>
    permiso.reglas.flatMap((regla) =>
      [regla.sujeto].flat().map((sujeto) => ({
        action: regla.accion,
        subject: sujeto,
        conditions: regla.si?.(user),
      })),
    ),
  );
  return createMongoAbility<AppAbility>(rules);
}

/** Frases de "Qué podés hacer" para el perfil. */
export const permisosDe = (role: Role) => PERMISOS[role].map((permiso) => permiso.texto);

/**
 * true si el rol alcanza a todos los registros de ese tipo (sin condición de
 * dueño). Ej.: la secretaría ve todos los turnos; el profesional, los suyos.
 */
export function alcanzaTodo(ability: AppAbility, accion: Accion, sujeto: Sujeto) {
  return ability.rulesFor(accion, sujeto).some((rule) => !rule.inverted && !rule.conditions);
}

/* ---------- Registros, con solo los campos que miran las condiciones -------- */

export const turno = (item: { professionalId: string; patientId: string }) =>
  subject("Appointment", { professionalId: item.professionalId, patientId: item.patientId });

export const paciente = (id: string, professionalIds: Iterable<string>) =>
  subject("Patient", { id, professionalIds: [...professionalIds] });

export const profesional = (id: string) => subject("Professional", { id });

export const aviso = (item: { professionalId?: string }) =>
  subject("Notification", { professionalId: item.professionalId ?? null });
