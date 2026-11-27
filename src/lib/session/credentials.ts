import "server-only";

import { scryptSync, timingSafeEqual } from "node:crypto";
import { findDemoUser } from "./users";

/**
 * La contraseña de demo NO está en claro: se guarda su hash scrypt
 * (`scrypt$<salt>$<hash>`), igual que guardaría el sistema real cada
 * contraseña de su base. Los tres usuarios de la demo comparten la misma.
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
  const user = findDemoUser(email);
  // Se calcula el hash aunque el email no exista: misma demora en los dos casos.
  const passwordOk = verifyPassword(password);
  return user && passwordOk ? user : null;
}
