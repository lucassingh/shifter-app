import { NextResponse, type NextRequest } from "next/server";
import { DASHBOARD_HOME } from "@/config/site";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session/token";

/**
 * Chequeo optimista de sesión: el panel exige una cookie firmada válida y el
 * login lleva directo al panel si ya hay sesión. La landing y la reserva del
 * paciente son públicas.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith(DASHBOARD_HOME) && !session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL(DASHBOARD_HOME, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/login"],
};
