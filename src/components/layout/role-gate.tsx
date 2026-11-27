"use client";

import { useCurrentUser } from "@/components/layout/user-provider";
import type { Role } from "@/lib/session/users";

/** Muestra su contenido solo a los roles indicados (comodidad de UI, no seguridad). */
export function RoleGate({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const user = useCurrentUser();
  return user && roles.includes(user.role) ? <>{children}</> : null;
}
