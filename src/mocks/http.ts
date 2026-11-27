import type { ApiErrorBody } from "@/lib/api/types";

/** Piezas comunes de las rutas de la API simulada. */

export type RouteContext = { url: URL; params: string[]; request: Request };

export type Route = {
  method: string;
  pattern: RegExp;
  handler: (context: RouteContext) => Response | Promise<Response>;
};

export function errorResponse(status: number, message: string, extra?: Record<string, unknown>) {
  const body: ApiErrorBody & Record<string, unknown> = { error: { status, message }, ...extra };
  return Response.json(body, { status });
}

export function readInt(value: string | null, fallback: number, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function paginate<T>(rows: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, totalPages);
  return {
    data: rows.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    pageSize,
    total: rows.length,
    totalPages,
  };
}
