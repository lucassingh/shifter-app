"use client";

import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";
import { signOutAction } from "@/lib/session/actions";
import { toast } from "@/lib/toast";

/** Cierra la sesión y vuelve a la pantalla de ingreso por la que se entró (la del centro o la de Nodo Salud). */
export function useSignOut() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleSignOut = useCallback(() => {
    startTransition(async () => {
      const { redirectTo } = await signOutAction();
      toast.success("Cerraste sesión", { description: "Te esperamos de vuelta." });
      router.push(redirectTo);
    });
  }, [router]);

  return { signOut: handleSignOut, pending };
}
