"use server";

import { cookies } from "next/headers";
import { DASHBOARD_HOME } from "@/config/site";
import { verifyCredentials } from "./credentials";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken } from "./token";

export type SignInState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; redirectTo: string; name: string };

/** Solo se aceptan rutas internas del panel como destino después del login. */
function safeRedirect(value: FormDataEntryValue | null) {
  const target = typeof value === "string" ? value : "";
  return target.startsWith(DASHBOARD_HOME) && !target.startsWith("//") ? target : DASHBOARD_HOME;
}

export async function signInAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { status: "error", message: "Completá el email y la contraseña." };
  }
  const user = verifyCredentials(email, password);
  if (!user) {
    return { status: "error", message: "El email o la contraseña no son correctos." };
  }

  (await cookies()).set(SESSION_COOKIE, createSessionToken(user.email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return { status: "success", redirectTo: safeRedirect(formData.get("next")), name: user.greetingName };
}

export async function signOutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  return { ok: true };
}
