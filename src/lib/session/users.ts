import type { Role } from "@/lib/api/types";

export type { Role };

/**
 * Usuarios de la demo. Todos con dominio .test (el repo es público).
 *
 * - Superadmin (Nodo Salud): administra los centros, sus URL y su cuenta. No
 *   pertenece a ningún centro y no ve datos de pacientes.
 * - Secretaría general (`admin`): ve todo su centro y nada de otro.
 * - Profesional: su agenda, sus turnos y sus pacientes, dentro de su centro.
 * - Paciente: entra con nombre, DNI y un código por WhatsApp (no tiene
 *   contraseña); se arma desde la ficha de su centro (resolve.ts).
 *
 * El personal comparte la contraseña de demo, guardada con hash en
 * credentials.ts (nunca en claro).
 */

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  /** Cómo se lo saluda en el Inicio. */
  greetingName: string;
  role: Role;
  roleLabel: string;
  /** Centro (tenant) al que pertenece. null: superadmin de Nodo Salud. */
  centroId: string | null;
  /** Profesional vinculado (rol profesional). */
  professionalId?: string;
  /** Paciente vinculado (rol paciente). */
  patientId?: string;
  avatarUrl?: string;
};

export const STAFF_USERS: SessionUser[] = [
  {
    id: "u-lucas",
    email: "lucas@nodosalud.test",
    name: "Lucas",
    greetingName: "Lucas",
    role: "superadmin",
    roleLabel: "Superadmin · Nodo Salud",
    centroId: null,
  },
  {
    id: "u-francisco",
    email: "francisco@nodosalud.test",
    name: "Francisco",
    greetingName: "Francisco",
    role: "superadmin",
    roleLabel: "Superadmin · Nodo Salud",
    centroId: null,
  },
  {
    id: "u-recta-secretaria",
    email: "secretaria@recta.test",
    name: "Secretaría general",
    greetingName: "equipo",
    role: "admin",
    roleLabel: "Secretaría general",
    centroId: "recta",
  },
  {
    id: "u-recta-bilbao",
    email: "bilbao@recta.test",
    name: "Dr. Fernando Bilbao",
    greetingName: "Fernando",
    role: "professional",
    roleLabel: "Profesional · Dermatología",
    centroId: "recta",
    professionalId: "bilbao",
  },
  {
    id: "u-demo-secretaria",
    email: "secretaria@centrodemo.test",
    name: "Secretaría general",
    greetingName: "equipo",
    role: "admin",
    roleLabel: "Secretaría general",
    centroId: "demo",
  },
  {
    id: "u-demo-herrera",
    email: "herrera@centrodemo.test",
    name: "Dra. Lucía Herrera",
    greetingName: "Lucía",
    role: "professional",
    roleLabel: "Profesional · Dermatología",
    centroId: "demo",
    professionalId: "herrera",
  },
  {
    id: "u-sur-secretaria",
    email: "secretaria@demosur.test",
    name: "Secretaría general",
    greetingName: "equipo",
    role: "admin",
    roleLabel: "Secretaría general",
    centroId: "demo-sur",
  },
];

/*
 * Personal dado de alta desde el panel: la secretaría de un centro nuevo. Vive
 * en memoria, como la API simulada, y se borra con "Reiniciar demo".
 */
const memoria = globalThis as typeof globalThis & { __nodoEquipo?: SessionUser[] };

export function staffUsers(): SessionUser[] {
  return [...STAFF_USERS, ...(memoria.__nodoEquipo ?? [])];
}

export function addStaffUser(user: SessionUser) {
  (memoria.__nodoEquipo ??= []).push(user);
}

export function resetStaffUsers() {
  memoria.__nodoEquipo = [];
}

export function findStaffByEmail(email: string | null | undefined) {
  if (!email) return undefined;
  const normalized = email.trim().toLowerCase();
  return staffUsers().find((user) => user.email === normalized);
}

export function findStaffById(id: string) {
  return staffUsers().find((user) => user.id === id);
}

/** Sujeto de la sesión de un paciente: siempre atado a un centro. */
export const patientSubject = (centroId: string, patientId: string) => `paciente:${centroId}:${patientId}`;

export const ROLE_HOME_DESCRIPTION: Record<Role, string> = {
  superadmin: "Los centros de Nodo Salud: cuenta, licencias y portales.",
  admin: "Cómo viene el centro hoy y en los últimos 30 días.",
  professional: "Tu día, tus próximos turnos y cómo viene tu agenda.",
  patient: "Tus turnos y todo lo que necesitás para tu próxima consulta.",
};

export const ROLE_LABEL: Record<Role, string> = {
  superadmin: "Superadmin",
  admin: "Secretaría",
  professional: "Profesional",
  patient: "Paciente",
};
