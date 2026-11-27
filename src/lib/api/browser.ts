import { MOCK_API_PREFIX } from "@/mocks/constants";
import { createApi } from "./endpoints";
import { parseResponse, withDefaults } from "./http";

/**
 * API para Client Components. Llama a `NEXT_PUBLIC_API_URL` o, si no está
 * definida, a la API simulada servida en /api/mock.
 */
const baseUrl = process.env.NEXT_PUBLIC_API_URL || MOCK_API_PREFIX;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  return parseResponse<T>(await fetch(`${baseUrl}${path}`, withDefaults(init)));
}

export const api = createApi(request);
