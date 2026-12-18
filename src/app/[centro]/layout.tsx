import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortalIntro } from "@/components/portal/intro";
import { PortalMotion } from "@/components/portal/motion";
import { PortalFooter } from "@/components/portal/portal-footer";
import { PortalNav } from "@/components/portal/portal-nav";
import { estiloCentro } from "@/lib/portal/apariencia";
import { getPortalCentro, sacarTurnoHref, slugsPublicados } from "@/lib/portal/centros";
import { introClave, introScript } from "@/lib/portal/intro";

/**
 * Portal público de un centro (/<slug>). Navbar y footer de Nodo Salud; en el
 * medio, la oferta del centro con su marca. Todo sale de la apariencia que el
 * centro tiene cargada: logo, colores, favicon y título.
 */
// Todo el portal depende del centro de la URL (marca, colores, oferta): no hay
// un esqueleto compartido que mostrar antes. Cada centro publicado sale
// prerenderizado por generateStaticParams, así que entrar es inmediato igual.
export const instant = false;

export function generateStaticParams() {
  return slugsPublicados().map((centro) => ({ centro }));
}

export async function generateMetadata({ params }: LayoutProps<"/[centro]">): Promise<Metadata> {
  const { centro: slug } = await params;
  const centro = getPortalCentro(slug);
  if (!centro) return {};
  const titulo = `${centro.nombre} · Turnos online`;
  return {
    title: { absolute: titulo, template: `%s · ${centro.nombre}` },
    description: centro.bienvenida.bajada,
    // El favicon del centro; si no cargó uno, queda el de Nodo Salud (layout raíz).
    icons: centro.marca.favicon ? { icon: centro.marca.favicon, apple: centro.marca.isotipo } : undefined,
    openGraph: {
      title: titulo,
      description: centro.bienvenida.bajada,
      images: [{ url: centro.marca.portada.src, alt: centro.marca.portada.alt }],
      locale: "es_AR",
      type: "website",
    },
  };
}

export default async function PortalLayout({ children, params }: LayoutProps<"/[centro]">) {
  const { centro: slug } = await params;
  const centro = getPortalCentro(slug);
  if (!centro) notFound();

  const sacarTurno = sacarTurnoHref(centro.slug);
  const clave = introClave(centro.id);

  return (
    <div data-centro={centro.id} style={estiloCentro(centro.marca)} className="min-h-dvh bg-white text-ns-ink scheme-light">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-xl bg-centro px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      {/* Antes del primer paint: si el loader ya se vio en esta pestaña, no se pinta. */}
      <script dangerouslySetInnerHTML={{ __html: introScript(clave) }} />
      <PortalMotion>
        <PortalIntro clave={clave} logo={centro.marca.logoReverso} nombre={centro.nombre} direccion={centro.direccion}>
          <PortalNav nombre={centro.nombre} logo={centro.marca.logo} slug={centro.slug} sacarTurno={sacarTurno} />
          <main id="contenido" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <PortalFooter
            nombre={centro.nombre}
            ciudad={centro.direccion}
            whatsapp={centro.whatsapp}
            slug={centro.slug}
            sacarTurno={sacarTurno}
            datosDeDemo={centro.datosDeDemo}
          />
        </PortalIntro>
      </PortalMotion>
    </div>
  );
}
