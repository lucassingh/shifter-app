import { NextResponse, type NextRequest } from "next/server";
import { DASHBOARD_HOME } from "@/config/site";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session/token";

/**
 * Chequeo optimista de sesión: el panel exige una cookie firmada válida. El
 * login queda abierto aunque haya sesión, para entrar con otro perfil en la
 * demo. Las landings y los portales de los centros son públicos.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith(DASHBOARD_HOME) && !session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
