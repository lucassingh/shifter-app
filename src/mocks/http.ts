import type { ApiErrorBody, Role } from "@/lib/api/types";
import type { SessionUser } from "@/lib/session/users";
import type { CentroRegistro, MockDb } from "./db";

/** Piezas comunes de las rutas de la API simulada. */

export type BaseContext = {
  url: URL;
  params: string[];
  request: Request;
  /** Quién pide: sale de la cookie de sesión, nunca de parámetros. */
  actor: SessionUser;
};

/** Contexto de una ruta de un centro: la base es la del centro de la sesión, y solo esa. */
export type CentroContext = BaseContext & { db: MockDb; centro: CentroRegistro };

type Handler<C> = (context: C) => Response | Promise<Response>;

export type Route =
  | {
      method: string;
      pattern: RegExp;
      /** Datos de un centro. El superadmin no entra (no ve pacientes). */
      scope: "centro";
      /** Roles del centro que pueden usarla. Sin definir: todos los del centro. */
      roles?: Role[];
      handler: Handler<CentroContext>;
    }
  | {
      method: string;
      pattern: RegExp;
      /** Administración de la plataforma: solo superadmin. */
      scope: "plataforma";
      handler: Handler<BaseContext>;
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
