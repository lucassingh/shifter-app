import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { DASHBOARD_HOME } from "@/config/site";
import { SESSION_COOKIE, verifySessionToken } from "./token";
import { findDemoUser, type Role, type SessionUser } from "./users";

/**
 * Usuario de la sesión. Lee la cookie, así que solo se llama dentro de un
 * <Suspense> (cacheComponents). El Proxy ya filtró a quien no tiene sesión.
 */
export async function getCurrentUser(): Promise<SessionUser> {
  await connection();
  const email = verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  const user = findDemoUser(email);
  if (!user) redirect("/login");
  return user;
}

/** Corta el acceso a una pantalla que el rol no puede ver. */
export async function requireRole(roles: Role[]) {
  const user = await getCurrentUser();
  if (!roles.includes(user.role)) redirect(DASHBOARD_HOME);
  return user;
}
