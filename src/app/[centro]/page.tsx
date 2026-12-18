import { notFound } from "next/navigation";
import { PortalHero } from "@/components/portal/hero";
import { Oferta, type OfertaArea, type OfertaItem } from "@/components/portal/oferta";
import {
  ComoFunciona,
  Coberturas,
  CtaFinal,
  WhatsAppConfirmacion,
  type CoberturaDetalle,
  type PasosDatos,
} from "@/components/portal/secciones";
import { formatNumber } from "@/lib/format";
import { getPortalCentro, sacarTurnoHref } from "@/lib/portal/centros";
import { getInitials } from "@/lib/utils";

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

  // Vista previa de cada especialidad: hasta tres de quienes atienden.
  const areas: OfertaArea[] = centro.areas.map((area) => ({
    ...area,
    destacados: items
      .filter((item) => item.areaId === area.id)
      .flatMap((item) => (item.tipo === "servicio" ? item.integrantes : [item.nombre]))
      .slice(0, 3),
  }));

  // Un mismo ejemplo real del centro recorre los tres pasos y el WhatsApp:
  // clínica médica (o, si el centro no la tiene, su especialidad más grande),
  // filtrada por la cobertura que más comparten sus profesionales.
  const areaEjemplo =
    centro.areas.find((area) => area.id === "clinica-medica" && area.cantidad >= 2) ??
    [...centro.areas].sort((a, b) => b.cantidad - a.cantidad)[0];
  const delArea = profesionales.filter((item) => item.areaId === areaEjemplo?.id);
  const enElArea = (id: string) => delArea.filter((item) => item.coberturaIds.includes(id)).length;
  const coberturaEjemplo = [...coberturas].sort(
    (a, b) => enElArea(b.id) - enElArea(a.id) || b.profesionales - a.profesionales,
  )[0];
  const conCobertura = delArea.filter((item) => coberturaEjemplo && item.coberturaIds.includes(coberturaEjemplo.id));
  const filtraCobertura = conCobertura.length >= 2;
  const muestra = (filtraCobertura ? conCobertura : delArea.length > 0 ? delArea : profesionales).slice(0, 3);
  const elegido = Math.min(1, muestra.length - 1);
  const referente = muestra[elegido];
  const ejemplo = {
    profesional: referente?.nombre ?? "tu profesional",
    especialidad: referente?.especialidad ?? "consulta",
    consultorio: (referente?.consultorio ?? "consultorio").toLowerCase(),
  };

  const pasos: PasosDatos = {
    area: { nombre: areaEjemplo?.nombre ?? "Especialidad", icono: areaEjemplo?.icono ?? "clinica" },
    cobertura: filtraCobertura ? (coberturaEjemplo?.nombre ?? null) : null,
    profesionales: muestra.map((item) => ({
      nombre: item.nombre,
      detalle: `${item.especialidad} · ${item.consultorio}`,
      iniciales: getInitials(item.nombreOrden.replace(",", "")),
    })),
    elegido: Math.max(0, elegido),
    turno: ejemplo,
    nombreCentro: centro.nombre,
    isotipo: centro.marca.isotipo,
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
        areas={areas}
        items={items}
        coberturas={todas.map(({ id, nombre }) => ({ id, nombre }))}
        datosDeDemo={centro.datosDeDemo}
        totalProfesionales={centro.totales.profesionales}
      />
      <Coberturas coberturas={coberturas} totalProfesionales={profesionales.length} />
      <ComoFunciona sacarTurno={sacarTurno} datos={pasos} />
      <WhatsAppConfirmacion nombreCentro={centro.nombre} isotipo={centro.marca.isotipo} ejemplo={ejemplo} />
      <CtaFinal nombre={centro.nombre} direccion={centro.direccion} sacarTurno={sacarTurno} />
    </>
  );
}
