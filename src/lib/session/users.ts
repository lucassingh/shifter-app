/**
 * Usuarios de la demo. Los tres comparten la contraseña de demo, que está
 * guardada con hash en credentials.ts (nunca en claro).
 *
 * - Dirección: ve todo el centro.
 * - Profesional: el Dr. Fernando Bilbao; ve su agenda, sus turnos y sus pacientes.
 * - Paciente: Francisco Ledesma; saca turnos, ve los suyos y la cartilla.
 */

export type Role = "admin" | "professional" | "patient";

export type SessionUser = {
  email: string;
  name: string;
  /** Cómo se lo saluda en el Inicio. */
  greetingName: string;
  role: Role;
  roleLabel: string;
  /** Profesional vinculado (rol profesional). */
  professionalId?: string;
  /** Paciente vinculado (rol paciente). */
  patientId?: string;
  avatarUrl?: string;
};

export const DEMO_USERS: SessionUser[] = [
  {
    email: "direccion@bilbaobourdichon.test",
    name: "Dirección Médica",
    greetingName: "equipo",
    role: "admin",
    roleLabel: "Dirección",
  },
  {
    email: "profesional@bilbaobourdichon.test",
    name: "Dr. Fernando Bilbao",
    greetingName: "Fernando",
    role: "professional",
    roleLabel: "Profesional · Dermatología",
    professionalId: "bilbao",
  },
  {
    email: "cliente@bilbaobourdichon.test",
    name: "Francisco Ledesma",
    greetingName: "Francisco",
    role: "patient",
    roleLabel: "Paciente",
    patientId: "p-francisco",
  },
];

export function findDemoUser(email: string | null | undefined) {
  if (!email) return undefined;
  const normalized = email.trim().toLowerCase();
  return DEMO_USERS.find((user) => user.email === normalized);
}

export const ROLE_HOME_DESCRIPTION: Record<Role, string> = {
  admin: "Cómo viene el centro hoy y en los últimos 30 días.",
  professional: "Tu día, tus próximos turnos y cómo viene tu agenda.",
  patient: "Tus turnos y todo lo que necesitás para tu próxima consulta.",
};
