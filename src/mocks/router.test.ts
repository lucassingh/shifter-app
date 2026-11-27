// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ActivityPoint, ApiErrorBody, Notification, Paginated, RecordItem } from "@/lib/api/types";
import { resetDb } from "./db";
import { handleMockRequest, MOCK_API_PREFIX } from "./router";

async function call<T>(path: string, init?: RequestInit) {
  const response = await handleMockRequest(
    new Request(`http://test.local${MOCK_API_PREFIX}${path}`, init),
  );
  return { status: response.status, body: (await response.json()) as T };
}

beforeEach(() => {
  resetDb();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /records", () => {
  it("pagina y ordena del más reciente al más viejo", async () => {
    const { body } = await call<Paginated<RecordItem>>("/records?page=1&pageSize=5");

    expect(body.data).toHaveLength(5);
    expect(body).toMatchObject({ page: 1, pageSize: 5, total: 12, totalPages: 3 });
    const dates = body.data.map((record) => record.updatedAt);
    expect(dates).toEqual(dates.toSorted().reverse());
  });

  it("busca sin distinguir acentos ni mayúsculas", async () => {
    const { body } = await call<Paginated<RecordItem>>("/records?q=SOFIA");
    expect(body.data.map((record) => record.owner)).toEqual(["Sofía Herrera"]);
  });

  it("filtra por estado y ajusta una página fuera de rango", async () => {
    const { body } = await call<Paginated<RecordItem>>("/records?status=done&page=99");
    expect(body.data.every((record) => record.status === "done")).toBe(true);
    expect(body.page).toBe(body.totalPages);
  });

  it("responde 404 para un registro inexistente", async () => {
    const { status, body } = await call<ApiErrorBody>("/records/9999");
    expect(status).toBe(404);
    expect(body.error.message).toMatch(/9999/);
  });
});

describe("GET /dashboard/activity", () => {
  it("devuelve la cantidad de días pedida y termina hoy", async () => {
    const { body } = await call<ActivityPoint[]>("/dashboard/activity?days=7");
    expect(body).toHaveLength(7);
    expect(body.at(-1)?.date).toBe(new Date().toISOString().slice(0, 10));
  });
});

describe("notificaciones", () => {
  it("POST /notifications/read-all marca todo como leído", async () => {
    const { body } = await call<{ updated: number }>("/notifications/read-all", {
      method: "POST",
    });
    expect(body.updated).toBe(3);

    const list = await call<Notification[]>("/notifications");
    expect(list.body.every((item) => item.read)).toBe(true);
  });
});

describe("errores", () => {
  it("responde 404 en rutas o métodos desconocidos", async () => {
    expect((await call("/no-existe")).status).toBe(404);
    expect((await call("/records", { method: "DELETE" })).status).toBe(404);
  });

  it("simula fallas con MOCK_API_FAILURE_RATE", async () => {
    vi.stubEnv("MOCK_API_FAILURE_RATE", "1");
    const { status, body } = await call<ApiErrorBody>("/dashboard/stats");
    expect(status).toBe(503);
    expect(body.error.status).toBe(503);
  });
});
