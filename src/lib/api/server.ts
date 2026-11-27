import "server-only";

import { connection } from "next/server";
import { handleMockRequest, MOCK_API_PREFIX } from "@/mocks/router";
import { createApi } from "./endpoints";
import { parseResponse, withDefaults } from "./http";

/**
 * API para Server Components, Route Handlers y Server Actions.
 *
 * - Con `API_URL` definida: hace fetch a la API real.
 * - Sin `API_URL`: usa la API simulada en el mismo proceso (sin salto de red).
 *   `connection()` hace que se consulte en cada request, igual que un fetch real.
 */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = process.env.API_URL;

  if (baseUrl) {
    return parseResponse<T>(await fetch(`${baseUrl}${path}`, withDefaults(init)));
  }

  await connection();
  const mockRequest = new Request(`http://mock.local${MOCK_API_PREFIX}${path}`, withDefaults(init));
  return parseResponse<T>(await handleMockRequest(mockRequest));
}

export const api = createApi(request);
