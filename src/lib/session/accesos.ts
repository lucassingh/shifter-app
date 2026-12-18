import { CENTRO_DEMO_ID } from "@/mocks/data/centros";
import { PACIENTES_DEMO } from "@/mocks/data/pacientes-demo";
import { STAFF_USERS, staffUsers, type Role } from "./users";

/**
 * Accesos rápidos de la demo: las pills del login y el "Ver como" del menú.
 *
 * - /login (Nodo Salud): el superadmin y los tres roles del Centro Demo, que no
 *   cargó apariencia propia y por eso se ve con la marca de Nodo Salud.
 * - /<slug>/ingresar: la secretaría, un profesional y el paciente de ese centro.
 */
export type Acceso = {
  id: string;
  rol: Role;
  /** Texto de la pill. */
  titulo: string;
  /** Quién es, en una línea. */
  detalle: string;
} & ({ tipo: "personal"; email: string } | { tipo: "paciente"; nombre: string; dni: string });

const ORDEN: Role[] = ["superadmin", "admin", "professional", "patient"];
const TITULO: Record<Role, string> = {
  superadmin: "Superadmin",
  admin: "Secretaría",
  professional: "Profesional",
  patient: "Paciente",
};

/** "Dra. Lucía Herrera" → "Dra. Herrera": entra en la pill. */
const corto = (name: string) => {
  const words = name.split(" ");
  return words.length > 2 && /^(Dr|Dra|Lic)\.$/.test(words[0]) ? `${words[0]} ${words.at(-1)}` : name;
};

function delCentro(centroId: string, centroEnDetalle = false): Acceso[] {
  const personal: Acceso[] = staffUsers().filter((user) => user.centroId === centroId).map((user) => ({
    id: user.id,
    rol: user.role,
    titulo: TITULO[user.role],
    detalle: user.role === "admin" ? (centroEnDetalle ? "Centro Demo" : "General") : corto(user.name),
    tipo: "personal",
    email: user.email,
  }));
  const paciente = PACIENTES_DEMO[centroId];
  const pacientes: Acceso[] = paciente
    ? [
        {
          id: `paciente-${centroId}`,
          rol: "patient",
          titulo: TITULO.patient,
          detalle: `${paciente.firstName} ${paciente.lastName}`,
          tipo: "paciente",
          nombre: `${paciente.firstName} ${paciente.lastName}`,
          dni: paciente.dni,
        },
      ]
    : [];
  return [...personal, ...pacientes];
}

/** Accesos de una pantalla de ingreso: null es /login, de Nodo Salud. */
export function accesosDe(centroId: string | null): Acceso[] {
  const lista = centroId
    ? delCentro(centroId)
    : [
        ...STAFF_USERS.filter((user) => user.role === "superadmin").slice(0, 1).map((user): Acceso => ({
          id: user.id,
          rol: user.role,
          titulo: TITULO.superadmin,
          detalle: "Nodo Salud",
          tipo: "personal",
          email: user.email,
        })),
        ...delCentro(CENTRO_DEMO_ID, true),
      ];
  // Uno por rol, en el orden de la plataforma al paciente.
  const unoPorRol = new Map<Role, Acceso>();
  for (const acceso of lista) if (!unoPorRol.has(acceso.rol)) unoPorRol.set(acceso.rol, acceso);
  return ORDEN.flatMap((rol) => unoPorRol.get(rol) ?? []);
}
