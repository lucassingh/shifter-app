import type { ActivityPoint, Paginated, RecordItem, RecordStatus } from "@/lib/api/types";
import { normalizeText } from "@/lib/utils";
import { MOCK_API_PREFIX } from "./constants";
import { getDb } from "./db";
import { errorResponse, readInt, type Route } from "./http";
import { turneroRoutes } from "./turnero-routes";

export { MOCK_API_PREFIX };

/**
 * Router de la API simulada. Lo usan el Route Handler (/api/mock/*, para el
 * navegador) y lib/api/server.ts (en proceso, para Server Components).
 *
 * Variables de entorno:
 *   MOCK_API_DELAY_MS      latencia base en ms (default 350, con ±30 % de variación)
 *   MOCK_API_FAILURE_RATE  probabilidad de 0 a 1 de responder 503 (default 0)
 */


const RECORD_STATUSES: RecordStatus[] = ["active", "review", "paused", "done"];


const routes: Route[] = [
  ...turneroRoutes,
  {
    method: "GET",
    pattern: /^\/dashboard\/stats$/,
    handler: () => Response.json(getDb().stats),
  },
  {
    method: "GET",
    pattern: /^\/dashboard\/activity$/,
    handler: ({ url }) => {
      const series = getDb().activity;
      const days = readInt(url.searchParams.get("days"), series.length, series.length);
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const points: ActivityPoint[] = series.slice(-days).map((value, index, list) => {
        const date = new Date(today);
        date.setUTCDate(today.getUTCDate() - (list.length - 1 - index));
        return { date: date.toISOString().slice(0, 10), value };
      });
      return Response.json(points);
    },
  },
  {
    method: "GET",
    pattern: /^\/dashboard\/channels$/,
    handler: () => Response.json(getDb().channels),
  },
  {
    method: "GET",
    pattern: /^\/records$/,
    handler: ({ url }) => {
      const query = normalizeText(url.searchParams.get("q")?.trim() ?? "");
      const status = url.searchParams.get("status") as RecordStatus | null;
      const pageSize = readInt(url.searchParams.get("pageSize"), 10, 50);

      const rows = getDb()
        .records.filter((record) =>
          query
            ? normalizeText(`${record.name} ${record.category} ${record.owner}`).includes(query)
            : true,
        )
        .filter((record) =>
          status && RECORD_STATUSES.includes(status) ? record.status === status : true,
        )
        .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));

      const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
      const page = Math.min(readInt(url.searchParams.get("page"), 1), totalPages);
      const result: Paginated<RecordItem> = {
        data: rows.slice((page - 1) * pageSize, page * pageSize),
        page,
        pageSize,
        total: rows.length,
        totalPages,
      };
      return Response.json(result);
    },
  },
  {
    method: "GET",
    pattern: /^\/records\/([^/]+)$/,
    handler: ({ params: [id] }) => {
      const record = getDb().records.find((item) => item.id === decodeURIComponent(id));
      return record ? Response.json(record) : errorResponse(404, `No existe el registro ${id}.`);
    },
  },
  {
    method: "GET",
    pattern: /^\/notifications$/,
    handler: () =>
      Response.json(
        getDb().notifications.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
      ),
  },
  {
    method: "POST",
    pattern: /^\/notifications\/read-all$/,
    handler: () => {
      const db = getDb();
      const updated = db.notifications.filter((item) => !item.read).length;
      db.notifications = db.notifications.map((item) => ({ ...item, read: true }));
      return Response.json({ updated });
    },
  },
];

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

  for (const route of routes) {
    const match = route.method === request.method ? path.match(route.pattern) : null;
    if (match) return route.handler({ url, params: match.slice(1), request });
  }
  return errorResponse(404, `No existe ${request.method} ${path} en la API simulada.`);
}
