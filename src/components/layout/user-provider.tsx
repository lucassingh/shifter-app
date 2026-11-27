"use client";

import { createContext, useContext } from "react";
import type { SessionUser } from "@/lib/session/users";

const UserContext = createContext<SessionUser | null>(null);

/** Comparte el usuario de la sesión con los componentes de cliente del layout. */
export function UserProvider({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

/** Usuario actual, o null fuera del panel (por ejemplo, en el login). */
export function useCurrentUser() {
  return useContext(UserContext);
}
