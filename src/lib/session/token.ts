import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Sesión firmada en una cookie httpOnly (HMAC-SHA256). Lo usa el Proxy para
 * el chequeo rápido y las Server Actions para crearla y borrarla.
 *
 * En la demo no hay base de datos: la sesión vive solo en la cookie. En el
 * sistema real queda también en Postgres para poder revocarla (ver
 * docs/tecnica/tecnica.md, autenticación).
 */
export const SESSION_COOKIE = "bb_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12;

/** En la demo hay un secreto por defecto; en producción AUTH_SECRET es obligatoria. */
function secret() {
  return process.env.AUTH_SECRET ?? "demo-only-secret-change-me-bilbao-bourdichon";
}

type SessionPayload = { sub: string; exp: number };

const encode = (value: string) => Buffer.from(value).toString("base64url");
const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");

export function createSessionToken(subject: string, now = Date.now()) {
  const payload: SessionPayload = {
    sub: subject,
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS,
  };
  const body = encode(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

/** Devuelve el usuario de la sesión o null si falta, está alterada o venció. */
export function verifySessionToken(token: string | undefined, now = Date.now()) {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (typeof payload.sub !== "string" || payload.exp * 1000 < now) return null;
    return payload.sub;
  } catch {
    return null;
  }
}
