import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Sesión firmada en una cookie httpOnly (HMAC-SHA256). Lo usa el Proxy para
 * el chequeo rápido y las Server Actions para crearla y borrarla.
 *
 * En la demo no hay base de datos: la sesión vive solo en la cookie. En el
 * sistema real queda también en Postgres para poder revocarla (ver
 * docs/tecnica/tecnica.md, autenticación).
 */
export const SESSION_COOKIE = "ns_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12;

/** En la demo hay un secreto por defecto; en producción AUTH_SECRET es obligatoria. */
function secret() {
  return process.env.AUTH_SECRET ?? "demo-only-secret-change-me-nodo-salud";
}

/**
 * sub: id del usuario (personal) o "paciente:<centro>:<id>".
 * via: por dónde entró ("nodo" = /login, o el slug del centro): al cerrar
 * sesión vuelve a esa pantalla de ingreso.
 */
export type SessionPayload = { sub: string; via: string; exp: number };

const encode = (value: string) => Buffer.from(value).toString("base64url");
const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");

export function createSessionToken(subject: string, via = "nodo", now = Date.now()) {
  const payload: SessionPayload = {
    sub: subject,
    via,
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS,
  };
  const body = encode(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

/**
 * Devuelve la sesión (sub y via) o null si falta, está alterada o venció.
 * `now: null` no mira el vencimiento: solo para elegir la marca de la pestaña
 * (metadata), nunca para dar acceso.
 */
export function verifySessionToken(token: string | undefined, now: number | null = Date.now()) {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (typeof payload.sub !== "string" || (now !== null && payload.exp * 1000 < now)) return null;
    return { sub: payload.sub, via: typeof payload.via === "string" ? payload.via : "nodo" };
  } catch {
    return null;
  }
}

/** Pantalla de ingreso de una sesión: la del centro por el que entró, o /login (Nodo Salud). */
export const loginPathFor = (via: string | undefined) => (via && via !== "nodo" ? `/${via}/ingresar` : "/login");

/**
 * Ingreso al que vuelve una sesión que ya no sirve (vencida o de un centro
 * suspendido): se lee el `via` de la cookie firmada sin mirar el vencimiento,
 * para que la gente de un centro no termine en el ingreso de Nodo Salud.
 */
export const ingresoDe = (token: string | undefined) => loginPathFor(verifySessionToken(token, null)?.via);
