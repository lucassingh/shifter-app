import { NextResponse, type NextRequest } from "next/server";
import { loginPathFor, SESSION_COOKIE, verifySessionToken } from "@/lib/session/token";

/**
 * Cierra la sesión y dice a qué ingreso volver: el del centro por el que se
 * entró, o /login. Es una ruta y no una Server Action para que el panel no se
 * vuelva a pedir sin sesión en el medio (eso terminaba en el ingreso de Nodo
 * Salud con los colores del centro).
 */
export function POST(request: NextRequest) {
  const via = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, null)?.via;
  const response = NextResponse.json({ redirectTo: `${loginPathFor(via)}?sesion=cerrada` });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
