import { defineAbilityFor } from "@/lib/permisos";
import { readCookie, resolveSession } from "@/lib/session/resolve";
import { SESSION_COOKIE } from "@/lib/session/token";
import { catalogoRoutes } from "./catalogo-routes";
import { centroRoutes } from "./centro-routes";
import { MOCK_API_PREFIX } from "./constants";
import { getCentro, getDb } from "./db";
import { errorResponse, type Route } from "./http";
import { plataformaRoutes } from "./plataforma-routes";
import { turneroRoutes } from "./turnero-routes";

export { MOCK_API_PREFIX };

/**
 * Router de la API simulada. Lo usan el Route Handler (/api/mock/*, para el
 * navegador) y lib/api/server.ts (en proceso, para Server Components).
 *
 * Aislamiento entre centros: cada pedido se resuelve con la sesión de la
 * cookie. El centro y el rol salen de ahí; una ruta de centro recibe solo la
 * base de ese centro, y el superadmin no entra a ninguna (no ve pacientes).
 *
 * Permisos: cada ruta declara el suyo y se chequea con la tabla única de
 * src/lib/permisos antes del handler. Lo que depende del registro (sus turnos,
 * sus pacientes) lo filtra el handler con la misma tabla.
 *
 * Variables de entorno:
 *   MOCK_API_DELAY_MS      latencia base en ms (default 350, con ±30 % de variación)
 *   MOCK_API_FAILURE_RATE  probabilidad de 0 a 1 de responder 503 (default 0)
 */

const routes: Route[] = [...turneroRoutes, ...centroRoutes, ...catalogoRoutes, ...plataformaRoutes];

function simulateLatency() {
  const base = Number(process.env.MOCK_API_DELAY_MS ?? 350);
  if (!Number.isFinite(base) || base <= 0) return Promise.resolve();
  const jitter = base * 0.3 * (Math.random() * 2 - 1);
  return new Promise((resolve) => setTimeout(resolve, Math.round(base + jitter)));
}

function shouldFail() {
  const rate = Number(process.env.MOCK_API_FAILURE_RATE ?? 0);
  return Number.isFinite(rate) && rate > 0 && Math.random() < rate;
}

export async function handleMockRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.slice(MOCK_API_PREFIX.length) || "/";

  await simulateLatency();
  if (shouldFail()) {
    return errorResponse(503, "La API simulada falló a propósito (MOCK_API_FAILURE_RATE).");
  }

  const route = routes.find((item) => item.method === request.method && item.pattern.test(path));
  if (!route) return errorResponse(404, `No existe ${request.method} ${path} en la API simulada.`);
  const params = (path.match(route.pattern) ?? []).slice(1);

  const session = resolveSession(readCookie(request.headers.get("cookie"), SESSION_COOKIE));
  if (!session) return errorResponse(401, "Tu sesión venció. Volvé a ingresar.");
  const actor = session.user;
  const ability = defineAbilityFor(actor);

  if (route.scope === "plataforma") {
    if (!ability.can(...route.permiso)) return errorResponse(403, "Solo el equipo de Nodo Salud administra la plataforma.");
    return route.handler({ url, params, request, actor, ability });
  }

  // Aislamiento: la base es la del centro de la sesión. Sin centro (superadmin), no hay datos de ninguno.
  const centro = getCentro(actor.centroId);
  if (!centro) return errorResponse(403, "Los datos de cada centro los ve solo su gente.");
  if (!ability.can(...route.permiso)) return errorResponse(403, "Tu usuario no tiene permiso para esto.");
  return route.handler({ url, params, request, actor, ability, db: getDb(centro.id), centro });
}
