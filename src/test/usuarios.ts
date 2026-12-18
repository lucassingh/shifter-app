import type { Role, SessionUser } from "@/lib/session/users";

/** Un usuario mínimo de cada rol, para tests de permisos y navegación. */
export function usuarioDePrueba(role: Role, extra: Partial<SessionUser> = {}): SessionUser {
  const base: SessionUser = {
    id: `u-test-${role}`,
    email: `${role}@test.test`,
    name: role,
    greetingName: role,
    role,
    roleLabel: role,
    centroId: role === "superadmin" ? null : "recta",
  };
  if (role === "professional") base.professionalId = "bilbao";
  if (role === "patient") base.patientId = "p-francisco";
  return { ...base, ...extra };
}
