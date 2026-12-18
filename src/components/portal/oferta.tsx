"use client";

import { ArrowRight, Check, Clock, FlaskConical, Info, MapPin, ScanFace, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { AreaIcono } from "@/mocks/data/centros";
import { cn, getInitials, normalizeText } from "@/lib/utils";
import { AreaIcon } from "./area-icon";
import { Reveal, useScrollToSection } from "./motion";

export type OfertaArea = {
  id: string;
  nombre: string;
  icono: AreaIcono;
  resumen: string;
  cantidad: number;
  especialidades: string[];
};

export type OfertaItem = {
  id: string;
  tipo: "profesional" | "servicio";
  nombre: string;
  nombreOrden: string;
  areaId: string;
  especialidad: string;
  consultorio: string;
  modalidad: "turno-online" | "orden-de-llegada";
  coberturas: string[];
  coberturaIds: string[];
  honorario: string | null;
  avisos: string[];
  detalle?: string;
  integrantes: string[];
  href: string;
};

type Props = {
  areas: OfertaArea[];
  items: OfertaItem[];
  coberturas: { id: string; nombre: string }[];
  datosDeDemo: boolean;
  totalProfesionales: number;
};

/** Fichas visibles antes de "Ver todos", cuando no hay filtros. */
const ADELANTO = 6;

/**
 * Especialidades + cartilla. Comparten el filtro: tocar una especialidad
 * filtra la cartilla y lleva la vista hasta ella.
 */
export function Oferta({ areas, items, coberturas, datosDeDemo, totalProfesionales }: Props) {
  const [area, setArea] = useState<string | null>(null);
  const [cobertura, setCobertura] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [completa, setCompleta] = useState(false);
  const lista = useRef<HTMLUListElement>(null);
  const consulta = useDeferredValue(busqueda);
  const scrollTo = useScrollToSection();

  const nombreArea = useMemo(() => new Map(areas.map((item) => [item.id, item.nombre])), [areas]);
  const nombreCobertura = coberturas.find((item) => item.id === cobertura)?.nombre;

  const visibles = useMemo(() => {
    const texto = normalizeText(consulta.trim());
    return items
      .filter((item) => !area || item.areaId === area)
      .filter((item) => !cobertura || item.coberturaIds.includes(cobertura))
      .filter((item) => {
        if (!texto) return true;
        const campos = [item.nombre, item.especialidad, nombreArea.get(item.areaId) ?? "", ...item.integrantes];
        return campos.some((campo) => normalizeText(campo).includes(texto));
      });
  }, [items, area, cobertura, consulta, nombreArea]);

  const hayFiltros = Boolean(area || cobertura || busqueda);
  // Sin filtros, la cartilla arranca con un adelanto; con filtros muestra todo lo que coincide.
  const recortada = !hayFiltros && !completa && visibles.length > ADELANTO;
  const mostradas = recortada ? visibles.slice(0, ADELANTO) : visibles;

  // Al abrir la cartilla completa, el foco pasa a la primera ficha nueva.
  const verTodos = () => {
    flushSync(() => setCompleta(true));
    lista.current?.children[ADELANTO]?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  };
  const limpiar = () => {
    setArea(null);
    setCobertura("");
    setBusqueda("");
  };

  const elegirArea = (id: string) => {
    setArea(id);
    scrollTo("profesionales");
  };

  return (
    <>
      <section id="especialidades" tabIndex={-1} aria-labelledby="especialidades-titulo" className="scroll-mt-24 bg-white py-24 outline-none md:py-32">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <p className="flex items-center gap-2 text-[14px] font-semibold text-centro">
                <span aria-hidden className="h-px w-8 bg-centro-accent" />
                Especialidades
              </p>
              <h2 id="especialidades-titulo" className="mt-4 font-display text-[clamp(2.1rem,4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-centro-ink">
                {areas.length} especialidades bajo un mismo techo.
              </h2>
            </div>
            <p className="max-w-[48ch] text-[17px] leading-relaxed text-[#46645b] md:justify-self-end">
              Desde la consulta clínica hasta la odontopediatría. Tocá una especialidad y te mostramos quién atiende y con
              qué coberturas.
            </p>
          </Reveal>

          <ul className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-14 sm:gap-3 lg:grid-cols-4">
            {areas.map((item, index) => (
              <Reveal as="li" key={item.id} delay={Math.min(index, 8) * 0.03}>
                <button
                  type="button"
                  onClick={() => elegirArea(item.id)}
                  className="group flex h-full w-full flex-col items-start gap-3 rounded-2xl border border-[#e2ece8] bg-white p-4 text-left sm:gap-4 sm:p-5 transition-[border-color,box-shadow,transform] duration-300 ease-snappy hover:-translate-y-1 hover:border-[#a9dcc9] hover:shadow-[0_20px_40px_-28px_rgb(10_58_48/0.45)] active:scale-[0.99]"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-centro-tint sm:size-11 text-centro transition-colors duration-300 group-hover:bg-centro group-hover:text-white">
                    <AreaIcon icono={item.icono} className="size-5" />
                  </span>
                  <span className="block">
                    <span className="block font-display text-[15.5px] font-bold leading-snug sm:text-[17px] tracking-[-0.015em] text-centro-ink">
                      {item.nombre}
                    </span>
                    <span className="mt-1.5 hidden text-[14.5px] leading-relaxed text-[#55627a] sm:block">{item.resumen}</span>
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-centro">
                    {item.cantidad} {item.cantidad === 1 ? "profesional" : "profesionales"}
                    <ArrowRight aria-hidden className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </button>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section id="profesionales" tabIndex={-1} aria-labelledby="profesionales-titulo" className="scroll-mt-20 bg-[#f6faf8] py-24 outline-none md:py-32">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="flex items-center gap-2 text-[14px] font-semibold text-centro">
                <span aria-hidden className="h-px w-8 bg-centro-accent" />
                Cartilla
              </p>
              <h2 id="profesionales-titulo" className="mt-4 font-display text-[clamp(2.1rem,4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-centro-ink">
                Los {totalProfesionales} profesionales del centro.
              </h2>
            </div>
            {datosDeDemo && (
              <p className="inline-flex items-center gap-2 rounded-full border border-[#e6d9bf] bg-[#fbf6ea] px-3.5 py-1.5 text-[13px] text-[#6b5a2e]">
                <Info aria-hidden className="size-3.5" />
                Honorarios, consultorios y coberturas de ejemplo para la demo
              </p>
            )}
          </Reveal>

          {/* Filtros */}
          <div className="mt-10 rounded-2xl border border-[#e2ece8] bg-white p-4 sm:px-5">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_260px]">
              <label className="relative block">
                <span className="sr-only">Buscar por profesional o especialidad</span>
                <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#66728a]" />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(event) => setBusqueda(event.target.value)}
                  placeholder="Buscá por nombre o especialidad"
                  className="h-12 w-full rounded-xl border border-[#cdd9d4] bg-white pl-10 pr-3 text-base text-ns-ink outline-none transition-[border-color,box-shadow] placeholder:text-[#66728a] focus:border-centro focus:ring-4 focus:ring-[rgb(14_122_99/0.15)]"
                />
              </label>
              <label className="block">
                <span className="sr-only">Tu cobertura</span>
                <select
                  value={cobertura}
                  onChange={(event) => setCobertura(event.target.value)}
                  className="h-12 w-full rounded-xl border border-[#cdd9d4] bg-white px-3 text-base text-ns-ink outline-none transition-[border-color,box-shadow] focus:border-centro focus:ring-4 focus:ring-[rgb(14_122_99/0.15)]"
                >
                  <option value="">Todas las coberturas</option>
                  {coberturas.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Filtrar por especialidad">
              <Chip activo={!area} onClick={() => setArea(null)}>
                Todas
              </Chip>
              {areas.map((item) => (
                <Chip key={item.id} activo={area === item.id} onClick={() => setArea(area === item.id ? null : item.id)}>
                  {item.nombre}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
            <p className="text-[15px] text-[#46645b]">
              {recortada
                ? `${mostradas.length} de ${items.length} en la cartilla`
                : visibles.length === items.length
                  ? `Mostrando toda la cartilla (${items.length})`
                  : `${visibles.length} de ${items.length} en la cartilla`}
              {nombreCobertura && ` · que atienden ${nombreCobertura}`}
            </p>
            {hayFiltros && (
              <button
                type="button"
                onClick={limpiar}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold text-centro transition-colors hover:bg-centro-tint"
              >
                <X aria-hidden className="size-3.5" />
                Limpiar filtros
              </button>
            )}
          </div>

          <motion.ul ref={lista} layout className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
              {mostradas.map((item) => (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                >
                  <Ficha item={item} area={nombreArea.get(item.areaId) ?? ""} cobertura={cobertura} nombreCobertura={nombreCobertura} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>

          {recortada && (
            <div className="relative mt-4">
              {/* Las fichas siguen debajo: un velo indica que hay más. */}
              <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-28 h-28 bg-linear-to-b from-transparent to-[#f6faf8]" />
              <button
                type="button"
                onClick={verTodos}
                className="group mx-auto flex h-12 items-center gap-2 rounded-xl border border-[#cdd9d4] bg-white px-6 text-[15px] font-semibold text-centro-ink shadow-[0_10px_30px_-20px_rgb(10_58_48/0.5)] transition-[border-color,transform] duration-300 ease-snappy hover:border-centro active:scale-[0.97]"
              >
                Ver toda la cartilla ({items.length})
                <ArrowRight aria-hidden className="size-4 rotate-90 text-centro transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>
          )}

          {visibles.length === 0 && (
            <div className="mt-6 rounded-2xl border border-dashed border-[#bfd8ce] bg-white px-6 py-14 text-center">
              <p className="font-display text-xl font-bold text-centro-ink">No encontramos a nadie con esos filtros.</p>
              <p className="mt-2 text-[15px] text-[#55627a]">Probá con otra especialidad o cobertura, o escribinos por WhatsApp.</p>
              <button type="button" onClick={limpiar} className="mt-5 inline-flex h-11 items-center rounded-xl bg-centro px-5 text-[15px] font-semibold text-white hover:bg-centro-deep">
                Ver toda la cartilla
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={cn(
        "h-9 shrink-0 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors",
        activo
          ? "border-centro bg-centro text-white"
          : "border-[#cdd9d4] bg-white text-[#2f4a43] hover:border-centro hover:text-centro-ink",
      )}
    >
      {children}
    </button>
  );
}

function Ficha({
  item,
  area,
  cobertura,
  nombreCobertura,
}: {
  item: OfertaItem;
  area: string;
  cobertura: string;
  nombreCobertura?: string;
}) {
  const otras = item.coberturas.filter((nombre) => nombre !== "Particular");
  const visibles = otras.slice(0, 3);
  const resto = otras.length - visibles.length;
  const porLlegada = item.modalidad === "orden-de-llegada";

  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#e2ece8] bg-white p-5 transition-shadow duration-300 hover:shadow-[0_24px_48px_-32px_rgb(10_58_48/0.5)]">
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-full bg-centro-tint font-display text-[15px] font-bold text-centro-ink"
        >
          {item.tipo === "servicio" ? (
            item.id === "laboratorio" ? <FlaskConical className="size-5" /> : <ScanFace className="size-5" />
          ) : (
            getInitials(item.nombreOrden.replace(",", ""))
          )}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-[17px] font-bold leading-snug tracking-[-0.015em] text-ns-ink">{item.nombre}</h3>
          <p className="text-[14.5px] text-[#46645b]">{item.especialidad === "Servicio" ? area : item.especialidad}</p>
        </div>
      </div>

      {(item.detalle || item.integrantes.length > 0) && (
        <p className="mt-3 text-[14px] leading-relaxed text-[#55627a]">
          {item.detalle}
          {item.integrantes.length > 0 && ` A cargo de ${item.integrantes.join(" y ")}.`}
        </p>
      )}

      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-[#55627a]">
        <span className="inline-flex items-center gap-1.5">
          <MapPin aria-hidden className="size-3.5 text-centro" />
          {item.consultorio}
        </span>
        {porLlegada && (
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden className="size-3.5 text-centro" />
            Por orden de llegada
          </span>
        )}
      </p>

      {item.avisos.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {item.avisos.map((aviso) => (
            <li key={aviso} className="flex gap-2 rounded-lg bg-[#f4f8f6] px-2.5 py-1.5 text-[13px] leading-snug text-[#2f4a43]">
              <Info aria-hidden className="mt-px size-3.5 shrink-0 text-centro" />
              {aviso}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        {cobertura && nombreCobertura ? (
          <p className="inline-flex items-center gap-1.5 rounded-full bg-centro-tint px-2.5 py-1 text-[13px] font-semibold text-centro-ink">
            <Check aria-hidden className="size-3.5" />
            Atiende {nombreCobertura}
          </p>
        ) : (
          <p className="text-[13.5px] leading-relaxed text-[#55627a]">
            <span className="font-semibold text-[#2f4a43]">Coberturas:</span> Particular
            {visibles.length > 0 && `, ${visibles.join(", ")}`}
            {resto > 0 && (
              <span title={otras.slice(3).join(", ")}> y {resto} más</span>
            )}
          </p>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#edf3f0] pt-4 [margin-top:max(1.25rem,auto)]">
        <p className="text-[13px] leading-tight text-[#55627a]">
          {item.honorario ? (
            <>
              Consulta particular
              <span className="block font-display text-[16px] font-bold tabular-nums text-ns-ink">{item.honorario}</span>
            </>
          ) : (
            <span className="font-medium text-[#2f4a43]">{porLlegada ? "Sin turno previo" : "Consultá el valor"}</span>
          )}
        </p>
        {porLlegada ? (
          <span className="text-[13.5px] font-semibold text-[#46645b]">Acercate en el horario</span>
        ) : (
          <Link
            href={item.href}
            className="group inline-flex h-10 items-center gap-1.5 rounded-xl bg-centro px-4 text-[14px] font-semibold text-white transition-[background-color,transform] duration-200 ease-snappy hover:bg-centro-deep active:scale-[0.97]"
            aria-label={`Sacar turno con ${item.nombre}`}
          >
            Sacar turno
            <ArrowRight aria-hidden className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </article>
  );
}
