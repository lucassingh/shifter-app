"use server";

import { cookies } from "next/headers";
import { DASHBOARD_HOME } from "@/config/site";
import { normalizeText } from "@/lib/utils";
import { CENTRO_DEMO_ID } from "@/mocks/data/centros";
import { getCentro, getCentroBySlug, getDb, resetDb } from "@/mocks/db";
import { accesosDe } from "./accesos";
import { patientCode, verifyCredentials, verifyPatientCode } from "./credentials";
import { loginPathFor } from "./current";
import { resolveSession } from "./resolve";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken } from "./token";
import { findStaffByEmail, patientSubject } from "./users";

export type SignInState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; redirectTo: string; name: string };

export type CodeState =
  | { status: "idle" }
  | { status: "error"; message: string }
  /** En la demo el código vuelve en la respuesta para mostrarlo precargado; en el sistema real llega por WhatsApp. */
  | { status: "sent"; phone: string; code: string; dni: string };

/** Solo se aceptan rutas internas del panel como destino después del login. */
function safeRedirect(value: FormDataEntryValue | null) {
  const target = typeof value === "string" ? value : "";
  return target.startsWith(DASHBOARD_HOME) && !target.startsWith("//") ? target : DASHBOARD_HOME;
}

async function openSession(subject: string, via: string) {
  (await cookies()).set(SESSION_COOKIE, createSessionToken(subject, via), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

/**
 * Pantalla de ingreso: la de Nodo Salud (sin centro) o la de un centro. En la
 * de un centro solo entra su gente; el centro sale del slug de la URL.
 */
function loginContext(formData: FormData) {
  const slug = String(formData.get("centro") ?? "");
  if (!slug) return { via: "nodo", centro: undefined };
  return { via: slug, centro: getCentroBySlug(slug) };
}

const suspendido = (nombre: string) =>
  `El acceso a ${nombre} está suspendido. Para reactivarlo, el centro tiene que comunicarse con Nodo Salud.`;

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

  const { via, centro } = loginContext(formData);
  if (via !== "nodo" && (!centro || user.centroId !== centro.id)) {
    return { status: "error", message: `Ese usuario no pertenece a ${centro?.nombre ?? "este centro"}.` };
  }
  const suyo = getCentro(user.centroId);
  if (user.role !== "superadmin" && suyo?.estado !== "activo") {
    return { status: "error", message: suspendido(suyo?.nombre ?? "tu centro") };
  }

  await openSession(user.id, via);
  return { status: "success", redirectTo: safeRedirect(formData.get("next")), name: user.greetingName };
}

/** Paso 1 del paciente: nombre y DNI. Si coinciden con una ficha del centro, "manda" el código. */
export async function requestCodeAction(_prev: CodeState, formData: FormData): Promise<CodeState> {
  const name = normalizeText(String(formData.get("nombre") ?? "").trim());
  const dni = String(formData.get("dni") ?? "").replace(/\D/g, "");
  const centroId = patientCentro(formData);
  if (!centroId) return { status: "error", message: "No encontramos el centro." };
  const centro = getCentro(centroId);
  if (centro?.estado !== "activo") return { status: "error", message: suspendido(centro?.nombre ?? "el centro") };
  if (name.length < 3 || dni.length < 7) {
    return { status: "error", message: "Escribí tu nombre y apellido, y tu DNI sin puntos." };
  }

  const patient = getDb(centroId).patients.find((item) => item.dni === dni);
  const words = name.split(/\s+/);
  const matches = patient && words.some((word) => normalizeText(patient.fullName).split(/\s+/).includes(word));
  if (!patient || !matches) {
    return {
      status: "error",
      message: `No encontramos un paciente de ${centro.nombre} con esos datos. Revisá el DNI o sacá tu primer turno.`,
    };
  }
  const digits = patient.phone.replace(/\D/g, "");
  return { status: "sent", phone: `•••• ${digits.slice(-4)}`, code: patientCode(centroId, dni), dni };
}

/** Paso 2 del paciente: el código de 6 dígitos. */
export async function patientSignInAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const dni = String(formData.get("dni") ?? "").replace(/\D/g, "");
  const code = String(formData.get("codigo") ?? "");
  const centroId = patientCentro(formData);
  if (!centroId) return { status: "error", message: "No encontramos el centro." };
  if (!verifyPatientCode(centroId, dni, code)) {
    return { status: "error", message: "El código no es correcto o venció. Pedí uno nuevo." };
  }
  const patient = getDb(centroId).patients.find((item) => item.dni === dni);
  if (!patient) return { status: "error", message: "No encontramos tu ficha." };

  const { via } = loginContext(formData);
  await openSession(patientSubject(centroId, patient.id), via);
  return { status: "success", redirectTo: safeRedirect(formData.get("next")), name: patient.firstName };
}

/** El paciente entra al centro de la pantalla de ingreso; en /login, al Centro Demo. */
function patientCentro(formData: FormData) {
  const { via, centro } = loginContext(formData);
  if (via === "nodo") return CENTRO_DEMO_ID;
  return centro?.id;
}

export async function signOutAction() {
  const store = await cookies();
  const via = resolveSession(store.get(SESSION_COOKIE)?.value)?.via;
  store.delete(SESSION_COOKIE);
  return { ok: true, redirectTo: loginPathFor(via) };
}

/**
 * Ayuda de la demo: cambiar de rol sin volver a loguearse. Solo entre los
 * accesos de la misma pantalla de ingreso por la que se entró.
 */
export async function switchAccessAction(accessId: string) {
  const store = await cookies();
  const current = resolveSession(store.get(SESSION_COOKIE)?.value);
  if (!current) return { ok: false as const };

  const via = current.via;
  const centro = via === "nodo" ? null : (getCentroBySlug(via)?.id ?? null);
  const acceso = accesosDe(centro).find((item) => item.id === accessId);
  if (!acceso) return { ok: false as const };

  if (acceso.tipo === "personal") {
    const user = findStaffByEmail(acceso.email);
    if (!user) return { ok: false as const };
    await openSession(user.id, via);
  } else {
    const centroId = centro ?? CENTRO_DEMO_ID;
    const patient = getDb(centroId).patients.find((item) => item.dni === acceso.dni);
    if (!patient) return { ok: false as const };
    await openSession(patientSubject(centroId, patient.id), via);
  }
  return { ok: true as const };
}

/** Ayuda de la demo: vuelve todos los centros a sus datos semilla. Lo puede usar cualquiera con sesión. */
export async function resetDemoAction() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!resolveSession(token)) return { ok: false };
  resetDb();
  return { ok: true };
}
