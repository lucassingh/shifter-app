// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetDb } from "@/mocks/db";
import { toQueryString } from "./http";
import { api } from "./server";

// connection() solo existe dentro de un request de Next.
vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));

beforeEach(() => {
  resetDb();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("api (servidor)", () => {
  it("sin API_URL resuelve contra la API simulada, sin red", async () => {
    vi.stubEnv("API_URL", "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const result = await api.records.list({ q: "atlas" });

    expect(result.data.map((record) => record.name)).toEqual(["Proyecto Atlas"]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("con API_URL llama a la API real con headers JSON", async () => {
    vi.stubEnv("API_URL", "https://api.example.com/v1");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json([]));

    await api.records.list({ q: "atlas", page: 2 });

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://api.example.com/v1/records?q=atlas&page=2");
    expect(new Headers(init?.headers).get("Accept")).toBe("application/json");
  });

  it("convierte las respuestas de error en ApiError", async () => {
    vi.stubEnv("API_URL", "https://api.example.com/v1");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ error: { status: 404, message: "No existe" } }, { status: 404 }),
    );

    await expect(api.records.get("x")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "No existe",
    });
  });
});

describe("toQueryString", () => {
  it("omite valores vacíos", () => {
    expect(toQueryString({ q: "", page: 2, status: undefined })).toBe("?page=2");
    expect(toQueryString({})).toBe("");
  });
});
