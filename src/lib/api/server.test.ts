// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ProfessionalSummary } from "@/lib/api/types";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session/token";
import { resetDb } from "@/mocks/db";
import { toQueryString } from "./http";
import { api } from "./server";

// connection() y cookies() solo existen dentro de un request de Next.
const session = vi.hoisted(() => ({ token: undefined as string | undefined }));
vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => (name === "ns_session" && session.token ? { name, value: session.token } : undefined),
  })),
}));

beforeEach(() => {
  resetDb();
  session.token = createSessionToken("u-recta-secretaria");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("api (servidor)", () => {
  it("sin API_URL resuelve contra la API simulada, sin red, con el centro de la sesión", async () => {
    vi.stubEnv("API_URL", "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const result = await api.professionals.list({ q: "bilbao" });

    expect(result.map((item: ProfessionalSummary) => item.id)).toEqual(["bilbao"]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("sin sesión, la API simulada responde 401", async () => {
    vi.stubEnv("API_URL", "");
    session.token = undefined;
    await expect(api.professionals.list()).rejects.toMatchObject({ name: "ApiError", status: 401 });
  });

  it("con API_URL llama a la API real con headers JSON y la cookie de sesión", async () => {
    vi.stubEnv("API_URL", "https://api.example.com/v1");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json([]));

    await api.professionals.list({ q: "bilbao" });

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://api.example.com/v1/professionals?q=bilbao");
    const headers = new Headers(init?.headers);
    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("Cookie")).toBe(`${SESSION_COOKIE}=${session.token}`);
  });

  it("convierte las respuestas de error en ApiError", async () => {
    vi.stubEnv("API_URL", "https://api.example.com/v1");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ error: { status: 404, message: "No existe" } }, { status: 404 }));

    await expect(api.professionals.get("x")).rejects.toMatchObject({ name: "ApiError", status: 404, message: "No existe" });
  });
});

describe("toQueryString", () => {
  it("omite valores vacíos", () => {
    expect(toQueryString({ q: "", page: 2, status: undefined })).toBe("?page=2");
    expect(toQueryString({})).toBe("");
  });
});
