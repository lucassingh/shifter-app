"use client";

import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";
import { signOutAction } from "@/lib/session/actions";
import { toast } from "@/lib/toast";

export function useSignOut() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleSignOut = useCallback(() => {
    startTransition(async () => {
      await signOutAction();
      toast.success("Cerraste sesión", { description: "Te esperamos de vuelta." });
      router.push("/login");
    });
  }, [router]);

  return { signOut: handleSignOut, pending };
}
