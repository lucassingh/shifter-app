import { notFound } from "next/navigation";
import { PortalHero } from "@/components/portal/hero";
import { Oferta, type OfertaItem } from "@/components/portal/oferta";
import { ComoFunciona, Coberturas, CtaFinal, WhatsAppConfirmacion, type CoberturaDetalle } from "@/components/portal/secciones";
import { formatNumber } from "@/lib/format";
import { getPortalCentro, sacarTurnoHref } from "@/lib/portal/centros";

// Ver layout: el portal entero depende del centro de la URL.
export const instant = false;

export default async function PortalPage({ params }: PageProps<"/[centro]">) {
  const { centro: slug } = await params;
  const centro = getPortalCentro(slug);
  if (!centro) notFound();

  const sacarTurno = sacarTurnoHref(centro.slug);
  const pesos = (valor: number) => formatNumber(valor, { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

  const items: OfertaItem[] = centro.cartilla
    .map((item) => ({
      ...item,
      honorario: item.honorarioParticular === null ? null : pesos(item.honorarioParticular),
      href: sacarTurnoHref(centro.slug, item.id),
    }))
    .sort((a, b) => a.nombreOrden.localeCompare(b.nombreOrden, "es"));

  const todas = [...centro.coberturas.prepaga, ...centro.coberturas["obra-social"], ...centro.coberturas.mutual].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es"),
  );
  const nombreArea = new Map(centro.areas.map((area) => [area.id, area.nombre]));
  const profesionales = centro.cartilla.filter((item) => item.tipo === "profesional");

  // Para el buscador de coberturas: cuántos profesionales la aceptan y en qué áreas.
  const coberturas: CoberturaDetalle[] = todas.map((cobertura) => {
    const conCobertura = profesionales.filter((item) => item.coberturaIds.includes(cobertura.id));
    return {
      id: cobertura.id,
      nombre: cobertura.nombre,
      tipo: cobertura.tipo as CoberturaDetalle["tipo"],
      profesionales: conCobertura.length,
      areas: [...new Set(conCobertura.map((item) => nombreArea.get(item.areaId) ?? ""))].filter(Boolean),
    };
  });

  // Ejemplo real del centro para el mensaje de WhatsApp.
  const referente = profesionales.find((item) => item.areaId === "clinica-medica") ?? profesionales[0];
  const ejemplo = {
    profesional: referente?.nombre ?? "tu profesional",
    especialidad: referente?.especialidad ?? "consulta",
    consultorio: (referente?.consultorio ?? "consultorio").toLowerCase(),
  };

  return (
    <>
      <PortalHero
        nombre={centro.nombre}
        ciudad={centro.ciudad}
        titulo={centro.bienvenida.titulo}
        bajada={centro.bienvenida.bajada}
        sacarTurno={sacarTurno}
        portada={centro.marca.portada}
        totales={centro.totales}
      />
      <Oferta
        areas={centro.areas}
        items={items}
        coberturas={todas.map(({ id, nombre }) => ({ id, nombre }))}
        datosDeDemo={centro.datosDeDemo}
        totalProfesionales={centro.totales.profesionales}
      />
      <Coberturas coberturas={coberturas} totalProfesionales={profesionales.length} />
      <ComoFunciona sacarTurno={sacarTurno} />
      <WhatsAppConfirmacion nombreCentro={centro.nombre} isotipo={centro.marca.isotipo} ejemplo={ejemplo} />
      <CtaFinal nombre={centro.nombre} direccion={centro.direccion} whatsapp={centro.whatsapp} sacarTurno={sacarTurno} />
    </>
  );
}
