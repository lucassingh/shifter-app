import { createSessionToken, SESSION_COOKIE } from "@/lib/session/token";
import { patientSubject } from "@/lib/session/users";
import { MOCK_API_PREFIX } from "@/mocks/constants";
import { handleMockRequest } from "@/mocks/router";

/**
 * Ayuda para los tests de la API simulada: arma pedidos con la cookie de
 * sesión de un usuario de la demo, como los haría el navegador.
 */
export const COMO = {
  lucas: "u-lucas",
  rectaSecretaria: "u-recta-secretaria",
  bilbao: "u-recta-bilbao",
  demoSecretaria: "u-demo-secretaria",
  herrera: "u-demo-herrera",
  surSecretaria: "u-sur-secretaria",
  francisco: patientSubject("recta", "p-francisco"),
  camila: patientSubject("demo", "p-camila"),
} as const;

export async function callAs<T>(subject: string | null, path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (subject) headers.set("Cookie", `${SESSION_COOKIE}=${createSessionToken(subject)}`);
  const response = await handleMockRequest(new Request(`http://test.local${MOCK_API_PREFIX}${path}`, { ...init, headers }));
  return { status: response.status, body: (await response.json()) as T };
}

export const postAs = <T>(subject: string, path: string, body: unknown, method = "POST") =>
  callAs<T>(subject, path, { method, body: JSON.stringify(body) });
