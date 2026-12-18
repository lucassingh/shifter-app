import "server-only";

import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { findStaffByEmail } from "./users";

/**
 * La contraseña de demo NO está en claro: se guarda su hash scrypt
 * (`scrypt$<salt>$<hash>`), igual que guardaría el sistema real cada
 * contraseña de su base. El personal de la demo comparte la misma.
 */
const DEMO_PASSWORD_HASH =
  "scrypt$ae7067cb33cb08aad10d18b5a78d3cc1$162817a924f0d856f1197e11952393b9c7b60edc999c4f7ac359f3845682ff10ee9141c637d7fc22e455a49c83bcb3639631cf130dae99082ed9c095bf672b69";

export function verifyPassword(password: string, stored = DEMO_PASSWORD_HASH) {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;

  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(expected, actual);
}

/** Devuelve el usuario si email y contraseña son correctos. */
export function verifyCredentials(email: string, password: string) {
  const user = findStaffByEmail(email);
  // Se calcula el hash aunque el email no exista: misma demora en los dos casos.
  const passwordOk = verifyPassword(password);
  return user && passwordOk ? user : null;
}

/* -------------------------------------------------------------------------- */
/* Código por WhatsApp del paciente                                           */
/* -------------------------------------------------------------------------- */

const CODE_WINDOW_MS = 10 * 60_000;

function codeSecret() {
  return process.env.AUTH_SECRET ?? "demo-only-secret-change-me-nodo-salud";
}

/**
 * Código de 6 dígitos para ingresar, válido por la ventana de 10 minutos en
 * curso (y la anterior, para no cortar a quien lo pidió justo al final). En el
 * sistema real se manda por WhatsApp; en la demo lo devuelve la acción para
 * mostrarlo precargado.
 */
export function patientCode(centroId: string, dni: string, now = Date.now(), windowOffset = 0) {
  const window = Math.floor(now / CODE_WINDOW_MS) - windowOffset;
  const digest = createHmac("sha256", codeSecret()).update(`${centroId}:${dni}:${window}`).digest();
  return String(digest.readUInt32BE(0) % 1_000_000).padStart(6, "0");
}

export function verifyPatientCode(centroId: string, dni: string, code: string, now = Date.now()) {
  const clean = code.replace(/\D/g, "");
  if (clean.length !== 6) return false;
  return [0, 1].some((offset) => {
    const expected = Buffer.from(patientCode(centroId, dni, now, offset));
    return timingSafeEqual(expected, Buffer.from(clean));
  });
}
