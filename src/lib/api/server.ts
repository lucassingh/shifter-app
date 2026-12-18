import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { SESSION_COOKIE } from "@/lib/session/token";
import { handleMockRequest, MOCK_API_PREFIX } from "@/mocks/router";
import { createApi } from "./endpoints";
import { parseResponse, withDefaults } from "./http";

/**
 * API para Server Components, Route Handlers y Server Actions.
 *
 * - Con `API_URL` definida: hace fetch a la API real.
 * - Sin `API_URL`: usa la API simulada en el mismo proceso (sin salto de red).
 *   `connection()` hace que se consulte en cada request, igual que un fetch real.
 *
 * En los dos casos viaja la cookie de sesión: la API saca de ahí el centro y el
 * rol de quien pide (el aislamiento entre centros no depende del panel).
 */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const options = withDefaults(init);
  const headers = new Headers(options.headers);
  if (token) headers.set("cookie", `${SESSION_COOKIE}=${encodeURIComponent(token)}`);

  const baseUrl = process.env.API_URL;
  if (baseUrl) {
    return parseResponse<T>(await fetch(`${baseUrl}${path}`, { ...options, headers }));
  }
  const mockRequest = new Request(`http://mock.local${MOCK_API_PREFIX}${path}`, { ...options, headers });
  return parseResponse<T>(await handleMockRequest(mockRequest));
}

export const api = createApi(request);
