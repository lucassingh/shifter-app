"use client";

import { useCallback, useState } from "react";
import { toast } from "@/lib/toast";

/**
 * Cierra la sesión y vuelve a la pantalla de ingreso por la que se entró (la
 * del centro o la de Nodo Salud). Recarga la página entera: así no queda nada
 * del panel anterior (ni sus colores ni sus datos) en memoria.
 */
export function useSignOut() {
  const [pending, setPending] = useState(false);

  const handleSignOut = useCallback(async () => {
    setPending(true);
    try {
      const response = await fetch("/api/salir", { method: "POST" });
      const { redirectTo } = (await response.json()) as { redirectTo: string };
      window.location.assign(redirectTo);
    } catch {
      setPending(false);
      toast.error("No pudimos cerrar la sesión", { description: "Revisá la conexión y probá de nuevo." });
    }
  }, []);

  return { signOut: handleSignOut, pending };
}
