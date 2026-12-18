import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { DASHBOARD_HOME } from "@/config/site";
import type { Apariencia } from "@/lib/api/types";
import { defineAbilityFor, type Accion, type Sujeto } from "@/lib/permisos";
import { getCentro } from "@/mocks/db";
import { resolveSession } from "./resolve";
import { SESSION_COOKIE } from "./token";
import type { SessionUser } from "./users";

/** El centro de la sesión, con lo que necesita el panel para vestirse con su marca. */
export type SessionCentro = {
  id: string;
  slug: string;
  nombre: string;
  apariencia: Apariencia;
};

export type Session = {
  user: SessionUser;
  /** null para el superadmin: trabaja con la marca de Nodo Salud. */
  centro: SessionCentro | null;
  /** Por dónde entró ("nodo" o el slug del centro). */
  via: string;
};

/** Pantalla de ingreso a la que vuelve quien cierra sesión o la pierde. */
export const loginPathFor = (via: string | undefined) => (via && via !== "nodo" ? `/${via}/ingresar` : "/login");

/**
 * Sesión actual. Lee la cookie, así que solo se llama dentro de un
 * <Suspense> (cacheComponents). Sin sesión válida, vuelve al login.
 */
export async function getSession(): Promise<Session> {
  await connection();
  const resolved = resolveSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!resolved) redirect("/login");

  const registro = getCentro(resolved.user.centroId);
  return {
    user: resolved.user,
    via: resolved.via,
    centro: registro
      ? { id: registro.id, slug: registro.slug, nombre: registro.nombre, apariencia: registro.apariencia }
      : null,
  };
}

export async function getCurrentUser(): Promise<SessionUser> {
  return (await getSession()).user;
}

/** Usuario actual y lo que puede hacer (src/lib/permisos). */
export async function getAbility() {
  const user = await getCurrentUser();
  return { user, ability: defineAbilityFor(user) };
}

/**
 * Corta el acceso a una pantalla sin el permiso que pide: vuelve al inicio.
 * La API vuelve a chequear cada dato, así que esto es la primera barrera, no la única.
 */
export async function requireAbility(accion: Accion, sujeto: Sujeto) {
  const session = await getAbility();
  if (!session.ability.can(accion, sujeto)) redirect(DASHBOARD_HOME);
  return session;
}
