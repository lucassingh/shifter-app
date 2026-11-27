import { handleMockRequest } from "@/mocks/router";

/**
 * API simulada para el navegador: /api/mock/*. Delega en src/mocks/router.ts.
 * Cuando haya backend real, definí NEXT_PUBLIC_API_URL y API_URL (ver .env.example).
 */
export const GET = handleMockRequest;
export const POST = handleMockRequest;
export const PATCH = handleMockRequest;
export const PUT = handleMockRequest;
export const DELETE = handleMockRequest;
