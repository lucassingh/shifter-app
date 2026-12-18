import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoginScreen } from "@/components/auth/login-screen";
import { brandCss, brandFor, NODO_SALUD } from "@/lib/brand";
import { slugValido } from "@/lib/portal/centros";
import { accesosDe } from "@/lib/session/accesos";
import { getCentroBySlug } from "@/mocks/db";

/**
 * Ingreso de un centro, en marca blanca: su logo, sus colores y su favicon.
 * Entra solo su gente (secretaría y profesionales con email; pacientes con
 * nombre, DNI y código por WhatsApp). Lo que el centro no cargó, cae en Nodo
 * Salud. Un centro suspendido muestra el aviso y no deja entrar.
 */
type Params = { params: Promise<{ centro: string }> };

function centroDe(slug: string) {
  return slugValido(slug) ? getCentroBySlug(slug) : undefined;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const centro = centroDe((await params).centro);
  if (!centro) return {};
  const own = brandFor(centro).own;
  return {
    title: { absolute: `Ingresar · ${own ? centro.nombre : NODO_SALUD.name}` },
    icons: own && centro.apariencia.favicon ? { icon: centro.apariencia.favicon } : undefined,
    robots: { index: false },
  };
}

export default function CentroLoginPage({ params }: Params) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-canvas" />}>
      <CentroLogin params={params} />
    </Suspense>
  );
}

async function CentroLogin({ params }: Params) {
  const centro = centroDe((await params).centro);
  if (!centro) notFound();

  const brand = brandFor(centro);
  const suspendido = centro.estado !== "activo";

  return (
    <LoginScreen
      logo={brand.own ? (centro.apariencia.logo ?? null) : NODO_SALUD.logo}
      isotipo={brand.isotipo}
      initials={brand.initials}
      name={centro.nombre}
      title={suspendido ? "El acceso está suspendido" : `Ingresá a ${centro.nombre}`}
      subtitle={
        suspendido
          ? "El centro tiene que comunicarse con Nodo Salud para reactivarlo."
          : `Turnos y gestión · ${centro.ciudad}`
      }
      back={centro.publicado ? { href: `/${centro.slug}`, label: "Volver al portal" } : { href: "/", label: "Volver" }}
      accesos={suspendido ? [] : accesosDe(centro.id)}
      centro={centro.slug}
      css={brandCss(centro.apariencia)}
    />
  );
}
