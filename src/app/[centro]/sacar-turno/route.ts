import { NextResponse, type NextRequest } from "next/server";
import { defineAbilityFor } from "@/lib/permisos";
import { resolveSession } from "@/lib/session/resolve";
import { SESSION_COOKIE } from "@/lib/session/token";
import { getCentroBySlug } from "@/mocks/db";

/**
 * "Sacar turno" del portal de un centro. El turnero vive en el panel del
 * paciente: si ya entró a este centro, va directo; si no, pasa por el ingreso
 * del centro (nombre, DNI y código por WhatsApp) y vuelve con el profesional
 * ya elegido.
 */
const ID = /^[a-z0-9-]{1,60}$/;

export function GET(request: NextRequest, { params }: { params: Promise<{ centro: string }> }) {
  return params.then(({ centro: slug }) => {
    const centro = getCentroBySlug(slug);
    if (!centro) return NextResponse.redirect(new URL("/", request.url));

    const destino = new URLSearchParams();
    for (const key of ["profesional", "consultorio"]) {
      const value = request.nextUrl.searchParams.get(key);
      if (value && ID.test(value)) destino.set(key, value);
    }
    const next = `/dashboard/nuevo-turno${destino.size ? `?${destino}` : ""}`;

    const session = resolveSession(request.cookies.get(SESSION_COOKIE)?.value);
    // Ya adentro de este centro y con permiso para sacar turno (paciente): directo al turnero.
    if (session?.user.centroId === centro.id && defineAbilityFor(session.user).can("create", "Appointment")) {
      return NextResponse.redirect(new URL(next, request.url));
    }

    const ingresar = new URL(`/${centro.slug}/ingresar`, request.url);
    ingresar.searchParams.set("next", next);
    return NextResponse.redirect(ingresar);
  });
}
