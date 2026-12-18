import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortalIntro } from "@/components/portal/intro";
import { PortalMotion } from "@/components/portal/motion";
import { PortalFooter } from "@/components/portal/portal-footer";
import { PortalNav } from "@/components/portal/portal-nav";
import { estiloCentro } from "@/lib/portal/apariencia";
import { getPortalCentro, sacarTurnoHref, slugsPublicados } from "@/lib/portal/centros";

/**
 * Portal público de un centro (/<slug>), en marca blanca: logo, colores,
 * favicon y título salen de la apariencia que el centro tiene cargada. Nodo
 * Salud no aparece en la navbar ni en el footer; solo firma el copyright.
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

    return (
        <div
            data-centro={centro.id}
            data-tipografia={centro.marca.tipografia ?? "nodo"}
            style={estiloCentro(centro.marca)}
            className="min-h-dvh bg-white font-sans text-ns-ink scheme-light"
        >
            <a
                href="#contenido"
                className="sr-only z-50 rounded-xl bg-centro px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
                Saltar al contenido
            </a>
            {/* Sin JavaScript, el loader no se pinta: la página se ve entera de entrada. */}
            <noscript>
                <style>{".portal-intro{display:none}"}</style>
            </noscript>
            <PortalMotion>
                <PortalIntro logo={centro.marca.logoReverso} nombre={centro.nombre} direccion={centro.direccion}>
                    <PortalNav nombre={centro.nombre} logo={centro.marca.logo} slug={centro.slug} sacarTurno={sacarTurno} />
                    <main id="contenido" tabIndex={-1} className="outline-none">
                        {children}
                    </main>
                    <PortalFooter
                        nombre={centro.nombre}
                        logo={centro.marca.logoReverso}
                        direccion={centro.direccion}
                        whatsapp={centro.whatsapp}
                        slug={centro.slug}
                        sacarTurno={sacarTurno}
                        presentacion={`${centro.totales.especialidades} especialidades y ${centro.totales.profesionales} profesionales en un mismo lugar.`}
                    />
                </PortalIntro>
            </PortalMotion>
        </div>
    );
}
