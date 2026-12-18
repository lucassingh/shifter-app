import type { Metadata } from "next";
import { NodoCaso } from "@/components/nodo/caso";
import { NodoCierre } from "@/components/nodo/cierre";
import { NodoFooter } from "@/components/nodo/footer";
import { NodoHero } from "@/components/nodo/hero";
import { NodoImplementacion } from "@/components/nodo/implementacion";
import { NodoIntro } from "@/components/nodo/intro";
import { NodoNav } from "@/components/nodo/nav";
import { NodoPrecios } from "@/components/nodo/precios";
import { NodoProblema } from "@/components/nodo/problema";
import { NodoProducto } from "@/components/nodo/producto";
import { NodoSolucion } from "@/components/nodo/solucion";
import { PortalMotion } from "@/components/portal/motion";

const DESCRIPCION =
  "El sistema que ordena la agenda de todo el centro: el paciente saca su turno solo, desde el celular, y la secretaría deja de responder WhatsApp de a uno.";

export const metadata: Metadata = {
  title: { absolute: "Nodo Salud · Turnos y gestión para centros de salud" },
  description: DESCRIPCION,
  openGraph: {
    title: "Nodo Salud · Cada turno, en su lugar.",
    description: DESCRIPCION,
    images: [{ url: "/producto/panel-inicio.webp", alt: "Panel de Nodo Salud con los indicadores de un centro" }],
    locale: "es_AR",
    type: "website",
  },
};

/** Landing del producto: qué es Nodo Salud, para qué centros y cómo trabajamos. */
export default function HomePage() {
  return (
    <div className="min-h-dvh bg-white font-sans text-ns-ink scheme-light">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-ns-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <noscript>
        <style>{".portal-intro{display:none}"}</style>
      </noscript>
      <PortalMotion desfase={0}>
        <NodoIntro>
          <NodoNav />
          <main id="contenido" tabIndex={-1} className="outline-none">
            <NodoHero />
            <NodoProblema />
            <NodoSolucion />
            <NodoProducto />
            <NodoCaso />
            <NodoImplementacion />
            <NodoPrecios />
            <NodoCierre />
          </main>
          <NodoFooter />
        </NodoIntro>
      </PortalMotion>
    </div>
  );
}
