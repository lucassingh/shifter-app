"use client";

import { createContext, useContext, useMemo } from "react";
import type { BrandInfo } from "@/lib/brand";
import { defineAbilityFor, type Accion, type AppAbility, type Sujeto } from "@/lib/permisos";
import type { SessionUser } from "@/lib/session/users";

type SessionContext = {
  user: SessionUser;
  brand: BrandInfo;
};

const UserContext = createContext<(SessionContext & { ability: AppAbility }) | null>(null);

/** Comparte la sesión (usuario, marca y permisos) con los componentes de cliente del panel. */
export function UserProvider({ value, children }: { value: SessionContext; children: React.ReactNode }) {
  const { user, brand } = value;
  // Los permisos salen de la misma tabla que usa la API (src/lib/permisos).
  const context = useMemo(() => ({ user, brand, ability: defineAbilityFor(user) }), [user, brand]);
  return <UserContext.Provider value={context}>{children}</UserContext.Provider>;
}

/** Usuario actual, o null fuera del panel (por ejemplo, en el login). */
export function useCurrentUser() {
  return useContext(UserContext)?.user ?? null;
}

export function useBrand() {
  return useContext(UserContext)?.brand ?? null;
}

const SIN_PERMISOS = defineAbilityFor(null);

/** Lo que puede hacer la sesión. Fuera del panel, nada. */
export function useAbility(): AppAbility {
  return useContext(UserContext)?.ability ?? SIN_PERMISOS;
}

/**
 * Muestra su contenido solo con el permiso indicado. Es comodidad de interfaz:
 * la API vuelve a chequear lo mismo.
 */
export function Can({ I, a, children }: { I: Accion; a: Sujeto; children: React.ReactNode }) {
  return useAbility().can(I, a) ? <>{children}</> : null;
}
