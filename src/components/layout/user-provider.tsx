"use client";

import { createContext, useContext } from "react";
import type { BrandInfo } from "@/lib/brand";
import type { Acceso } from "@/lib/session/accesos";
import type { SessionUser } from "@/lib/session/users";

type SessionContext = {
  user: SessionUser;
  brand: BrandInfo;
  /** Accesos rápidos de la demo para "Ver como". */
  accesos: Acceso[];
};

const UserContext = createContext<SessionContext | null>(null);

/** Comparte la sesión (usuario y marca) con los componentes de cliente del panel. */
export function UserProvider({ value, children }: { value: SessionContext; children: React.ReactNode }) {
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

/** Usuario actual, o null fuera del panel (por ejemplo, en el login). */
export function useCurrentUser() {
  return useContext(UserContext)?.user ?? null;
}

export function useBrand() {
  return useContext(UserContext)?.brand ?? null;
}

export function useDemoAccess() {
  return useContext(UserContext)?.accesos ?? [];
}
