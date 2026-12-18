"use client";

import { ArrowRight, Check, Clock, FlaskConical, Info, MapPin, ScanFace, Search, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import Link from "next/link";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { AreaIcono } from "@/mocks/data/centros";
import { cn, getInitials, normalizeText } from "@/lib/utils";
import { AreaIcon } from "./area-icon";
import { EASE, Indice, Titular, useScrollToSection } from "./motion";

export type OfertaArea = {
  id: string;
  nombre: string;
  icono: AreaIcono;
  resumen: string;
  cantidad: number;
  especialidades: string[];
  /** Hasta tres nombres de quienes atienden, para la vista previa. */
  destacados: string[];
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

/** Filas visibles en celular antes de "Ver toda la cartilla", cuando no hay filtros. */
const ADELANTO = 10;

const dosDigitos = (numero: number) => String(numero).padStart(2, "0");
const letraDe = (item: OfertaItem) => normalizeText(item.nombreOrden).charAt(0).toUpperCase();
const iniciales = (item: OfertaItem) => getInitials(item.nombreOrden.replace(",", ""));

/**
 * Especialidades + cartilla. Comparten el filtro: tocar una especialidad
 * filtra la cartilla y lleva la vista hasta ella.
 */
export function Oferta({ areas, items, coberturas, datosDeDemo, totalProfesionales }: Props) {
  const [area, setArea] = useState<string | null>(null);
  const scrollTo = useScrollToSection();

  const elegirArea = (id: string) => {
    setArea(id);
    scrollTo("profesionales");
  };

  return (
    <>
      <Especialidades areas={areas} onElegir={elegirArea} />
      <Cartilla
        areas={areas}
        items={items}
        coberturas={coberturas}
        datosDeDemo={datosDeDemo}
        totalProfesionales={totalProfesionales}
        area={area}
        setArea={setArea}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 01 · Especialidades: lista editorial con vista previa que sigue al cursor  */
/* -------------------------------------------------------------------------- */

function Especialidades({ areas, onElegir }: { areas: OfertaArea[]; onElegir: (id: string) => void }) {
  const [activa, setActiva] = useState<number | null>(null);
  const [cerca, setCerca] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.5 });

  const mover = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== "mouse") return;
    const caja = event.currentTarget.getBoundingClientRect();
    // Arriba a la derecha del cursor: no tapa el nombre de la fila activa.
    x.set(Math.min(event.clientX - caja.left + 36, caja.width - 320));
    y.set(event.clientY - caja.top - 262);
    if (!cerca) setCerca(true);
  };

  const area = activa === null ? null : areas[activa];

  return (
    <section
      id="especialidades"
      tabIndex={-1}
      aria-labelledby="especialidades-titulo"
      className="scroll-mt-20 bg-white py-24 outline-none md:py-36"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Indice numero="01" titulo="Especialidades" dato={`${areas.length} áreas`} />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <Titular
            id="especialidades-titulo"
            lineas={["Empezá por", "la especialidad."]}
            className="font-display text-[clamp(2.6rem,6.2vw,5.75rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-centro-ink"
          />
          <p className="max-w-[44ch] text-[17px] leading-relaxed text-[#46645b] lg:justify-self-end">
            De la consulta clínica a la odontopediatría. Tocá un área y te mostramos quién atiende, dónde y con qué
            coberturas.
          </p>
        </div>

        <ul
          onPointerMove={mover}
          onPointerLeave={() => {
            setCerca(false);
            setActiva(null);
          }}
          className="relative mt-14 border-t border-[#dfeae5] md:mt-20"
        >
          {areas.map((item, index) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-5% 0px" }}
              transition={{ duration: 0.8, ease: EASE, delay: (index % 4) * 0.05 }}
              className="border-b border-[#dfeae5]"
            >
              <button
                type="button"
                onClick={() => onElegir(item.id)}
                onPointerEnter={() => setActiva(index)}
                onFocus={() => setActiva(index)}
                onBlur={() => setActiva(null)}
                className="group relative grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-4 py-5 text-left outline-none md:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,20rem)_7.5rem_2.75rem] md:gap-6 md:py-6"
              >
                {/* Barrido del tinte de izquierda a derecha. */}
                <span
                  aria-hidden
                  className="absolute -inset-x-3 inset-y-0 origin-left scale-x-0 rounded-xl bg-centro-tint transition-transform duration-500 ease-snappy group-hover:scale-x-100 group-focus-visible:scale-x-100 md:-inset-x-5"
                />
                <span className="relative font-display text-[14px] font-bold tabular-nums text-centro">{dosDigitos(index + 1)}</span>
                <span className="relative min-w-0">
                  <span className="block font-display text-[clamp(1.3rem,2.6vw,2.3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-centro-ink transition-transform duration-500 ease-snappy group-hover:translate-x-3 group-focus-visible:translate-x-3">
                    {item.nombre}
                  </span>
                  <span className="mt-1 block text-[14px] text-[#46645b] md:hidden">
                    {item.cantidad} {item.cantidad === 1 ? "profesional" : "profesionales"}
                  </span>
                </span>
                <span className="relative hidden text-[15px] leading-snug text-[#55627a] md:block">{item.resumen}</span>
                <span className="relative hidden text-right text-[15px] tabular-nums text-[#2f4a43] md:block">
                  {item.cantidad} {item.cantidad === 1 ? "profesional" : "profesionales"}
                </span>
                <span className="relative grid size-10 place-items-center justify-self-end rounded-full border border-[#cfe0d9] text-centro transition-colors duration-300 group-hover:border-centro group-hover:bg-centro group-hover:text-white group-focus-visible:border-centro group-focus-visible:bg-centro group-focus-visible:text-white">
                  <ArrowRight aria-hidden className="size-4" />
                </span>
                <span className="sr-only">: ver quién atiende en la cartilla</span>
              </button>
            </motion.li>
          ))}

          {/* Vista previa: quién atiende, sigue al cursor (solo con mouse). */}
          <motion.div
            aria-hidden
            style={{ x: sx, y: sy }}
            animate={{ opacity: cerca && area ? 1 : 0, scale: cerca && area ? 1 : 0.92 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="pointer-events-none absolute left-0 top-0 z-20 hidden w-[300px] origin-top-left lg:block"
          >
            <div className="overflow-hidden rounded-[22px] bg-centro-ink p-5 text-white shadow-[0_40px_80px_-30px_rgb(4_24_19/0.7)]">
              <AnimatePresence mode="popLayout" initial={false}>
                {area && (
                  <motion.div
                    key={area.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-centro-accent">
                        <AreaIcon icono={area.icono} className="size-5" />
                      </span>
                      <span className="font-display text-[34px] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
                        {area.cantidad}
                      </span>
                    </div>
                    <p className="mt-4 font-display text-[18px] font-bold leading-snug tracking-[-0.015em]">{area.nombre}</p>
                    <ul className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-[14px] text-white/80">
                      {area.destacados.map((nombre) => (
                        <li key={nombre} className="truncate">
                          {nombre}
                        </li>
                      ))}
                      {area.cantidad > area.destacados.length && (
                        <li className="text-white/55">y {area.cantidad - area.destacados.length} más</li>
                      )}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 · Cartilla: índice por letra + ficha del profesional                     */
/* -------------------------------------------------------------------------- */

function Cartilla({
  areas,
  items,
  coberturas,
  datosDeDemo,
  totalProfesionales,
  area,
  setArea,
}: Omit<Props, "areas"> & { areas: OfertaArea[]; area: string | null; setArea: (id: string | null) => void }) {
  const [cobertura, setCobertura] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [completa, setCompleta] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const consulta = useDeferredValue(busqueda);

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

  // Agrupadas por la inicial del apellido.
  const grupos = useMemo(() => {
    const mapa = new Map<string, { item: OfertaItem; indice: number }[]>();
    visibles.forEach((item, indice) => {
      const letra = letraDe(item);
      mapa.set(letra, [...(mapa.get(letra) ?? []), { item, indice }]);
    });
    return [...mapa.entries()];
  }, [visibles]);

  const hayFiltros = Boolean(area || cobertura || busqueda);
  const recortada = !hayFiltros && !completa && visibles.length > ADELANTO;
  const elegido = visibles.find((item) => item.id === seleccion) ?? visibles[0];

  const limpiar = () => {
    setArea(null);
    setCobertura("");
    setBusqueda("");
  };

  // En celular, al abrir la cartilla completa el foco pasa a la primera fila nueva.
  const verTodos = () => {
    flushSync(() => setCompleta(true));
    lista.current?.querySelector<HTMLElement>(`[data-indice="${ADELANTO}"] button`)?.focus({ preventScroll: true });
  };

  return (
    <section
      id="profesionales"
      tabIndex={-1}
      aria-labelledby="profesionales-titulo"
      className="scroll-mt-20 bg-[#f4f9f7] py-24 outline-none md:py-36"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Indice numero="02" titulo="Cartilla" dato={`${totalProfesionales} profesionales`} />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <Titular
            id="profesionales-titulo"
            lineas={["Toda la cartilla,", "en una sola lista."]}
            className="font-display text-[clamp(2.6rem,6.2vw,5.75rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-centro-ink"
          />
          <div className="lg:justify-self-end">
            <p className="max-w-[44ch] text-[17px] leading-relaxed text-[#46645b]">
              Buscá por nombre o especialidad, o filtrá por tu cobertura. Cada ficha te dice dónde atiende, qué
              coberturas acepta y cuánto sale la consulta particular.
            </p>
            {datosDeDemo && (
              <p className="mt-4 flex items-center gap-2 text-[14px] text-[#6b5a2e]">
                <Info aria-hidden className="size-4 shrink-0" />
                Honorarios, consultorios y coberturas de ejemplo para la demo.
              </p>
            )}
          </div>
        </div>

        {/* Filtros: buscador y cobertura en línea, especialidades como pestañas de texto. */}
        <div className="mt-14 grid gap-6 md:grid-cols-[minmax(0,1fr)_300px] md:items-end">
          <label className="relative block">
            <span className="text-[14px] font-medium text-[#46645b]">Buscar</span>
            <Search aria-hidden className="pointer-events-none absolute bottom-4 left-0 size-5 text-centro" />
            <input
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Nombre o especialidad"
              className="mt-1 h-14 w-full border-0 border-b-2 border-[#c9dbd3] bg-transparent pl-8 pr-2 font-display text-[clamp(1.25rem,2vw,1.6rem)] font-semibold tracking-[-0.02em] text-centro-ink outline-none transition-colors placeholder:font-medium placeholder:text-[#8aa59b] focus:border-centro"
            />
          </label>
          <label className="block">
            <span className="text-[14px] font-medium text-[#46645b]">Tu cobertura</span>
            <select
              value={cobertura}
              onChange={(event) => setCobertura(event.target.value)}
              className="mt-1 h-14 w-full cursor-pointer border-0 border-b-2 border-[#c9dbd3] bg-transparent pr-2 font-display text-[18px] font-semibold text-centro-ink outline-none transition-colors focus:border-centro"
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

        <div
          role="group"
          aria-label="Filtrar por especialidad"
          className="-mx-5 mt-8 flex gap-6 overflow-x-auto border-b border-[#dfeae5] px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0"
        >
          <Pestana activa={!area} onClick={() => setArea(null)}>
            Todas
          </Pestana>
          {areas.map((item) => (
            <Pestana key={item.id} activa={area === item.id} onClick={() => setArea(area === item.id ? null : item.id)}>
              {item.nombre}
            </Pestana>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
          <p className="text-[15px] text-[#46645b]">
            {visibles.length === items.length ? `${items.length} en la cartilla` : `${visibles.length} de ${items.length} en la cartilla`}
            {nombreCobertura && ` · atienden ${nombreCobertura}`}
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

        {visibles.length === 0 ? (
          <div className="mt-8 border-y border-dashed border-[#bfd8ce] px-6 py-16 text-center">
            <p className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-bold tracking-[-0.03em] text-centro-ink">
              No encontramos a nadie con esos filtros.
            </p>
            <p className="mt-2 text-[15px] text-[#55627a]">Probá con otra especialidad o cobertura, o escribinos por WhatsApp.</p>
            <button
              type="button"
              onClick={limpiar}
              className="mt-6 inline-flex h-12 items-center rounded-xl bg-centro px-6 text-[15px] font-semibold text-white hover:bg-centro-deep"
            >
              Ver toda la cartilla
            </button>
          </div>
        ) : (
          <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12">
            {/* Índice. En escritorio scrollea dentro de su caja, al lado de la ficha. */}
            <div
              ref={lista}
              data-lenis-prevent
              className="relative lg:h-[min(760px,78vh)] lg:overflow-y-auto lg:overscroll-contain lg:pr-3 lg:[mask-image:linear-gradient(180deg,black_92%,transparent)]"
            >
              {grupos.map(([letra, filas]) => (
                <div
                  key={letra}
                  role="group"
                  aria-label={`Apellidos con ${letra}`}
                  className={cn("relative", recortada && filas[0].indice >= ADELANTO && "max-lg:hidden")}
                >
                  <p
                    aria-hidden
                    className="sticky top-[72px] z-10 -mx-1 bg-[#f4f9f7]/95 px-1 pb-1 pt-4 font-display text-[clamp(1.6rem,2.4vw,2.1rem)] font-extrabold leading-none tracking-[-0.04em] text-centro backdrop-blur lg:top-0"
                  >
                    {letra}
                  </p>
                  <ul>
                    {filas.map(({ item, indice }) => (
                      <Fila
                        key={item.id}
                        item={item}
                        indice={indice}
                        area={nombreArea.get(item.areaId) ?? ""}
                        oculta={recortada && indice >= ADELANTO}
                        activa={elegido?.id === item.id}
                        abierta={abierto === item.id}
                        nombreCobertura={nombreCobertura}
                        onVer={() => setSeleccion(item.id)}
                        onAlternar={() => setAbierto(abierto === item.id ? null : item.id)}
                      />
                    ))}
                  </ul>
                </div>
              ))}
              <div aria-hidden className="hidden h-24 lg:block" />
            </div>

            {/* Ficha del profesional (escritorio). */}
            <aside aria-label="Ficha del profesional" className="hidden lg:block">
              <div className="sticky top-24">
                <AnimatePresence mode="popLayout" initial={false}>
                  {elegido && (
                    <motion.div
                      key={elegido.id}
                      initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                      transition={{ duration: 0.4, ease: EASE }}
                    >
                      <FichaGrande item={elegido} area={nombreArea.get(elegido.areaId) ?? ""} nombreCobertura={nombreCobertura} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </aside>

            {recortada && (
              <div className="relative mt-2 lg:hidden">
                <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-linear-to-b from-transparent to-[#f4f9f7]" />
                <button
                  type="button"
                  onClick={verTodos}
                  className="group flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-centro-ink text-[16px] font-semibold text-white transition-transform duration-200 ease-snappy active:scale-[0.98]"
                >
                  Ver toda la cartilla ({visibles.length})
                  <ArrowRight aria-hidden className="size-4 rotate-90" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Pestana({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        "relative shrink-0 whitespace-nowrap pb-3 pt-1 text-[15px] font-medium transition-colors",
        activa ? "text-centro-ink" : "text-[#5d7a70] hover:text-centro-ink",
      )}
    >
      {children}
      {activa && (
        <motion.span
          layoutId="pestana-activa"
          transition={{ type: "spring", duration: 0.45, bounce: 0.15 }}
          className="absolute inset-x-0 -bottom-px h-[2.5px] rounded-full bg-centro"
        />
      )}
    </button>
  );
}

function Avatar({ item, className }: { item: OfertaItem; className?: string }) {
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full font-display font-bold", className)}>
      {item.tipo === "servicio" ? (
        item.id === "laboratorio" ? <FlaskConical className="size-[45%]" /> : <ScanFace className="size-[45%]" />
      ) : (
        iniciales(item)
      )}
    </span>
  );
}

function Fila({
  item,
  indice,
  area,
  oculta,
  activa,
  abierta,
  nombreCobertura,
  onVer,
  onAlternar,
}: {
  item: OfertaItem;
  indice: number;
  area: string;
  oculta: boolean;
  activa: boolean;
  abierta: boolean;
  nombreCobertura?: string;
  onVer: () => void;
  onAlternar: () => void;
}) {
  const porLlegada = item.modalidad === "orden-de-llegada";
  const detalleId = `detalle-${item.id}`;
  return (
    <li data-indice={indice} className={cn("border-b border-[#dfeae5]", oculta && "max-lg:hidden")}>
      <div className="group relative flex items-center gap-3">
        {/* Marca de la fila activa (la que muestra la ficha). */}
        <span
          aria-hidden
          className={cn(
            "absolute -left-3 inset-y-2 hidden w-[3px] origin-center rounded-full bg-centro transition-transform duration-300 ease-snappy lg:block",
            activa ? "scale-y-100" : "scale-y-0",
          )}
        />
        <button
          type="button"
          onPointerEnter={onVer}
          onFocus={onVer}
          // En escritorio la ficha de al lado ya muestra el detalle; el desplegable es para celular.
          onClick={() => (window.matchMedia("(min-width: 1024px)").matches ? onVer() : onAlternar())}
          aria-expanded={abierta}
          aria-controls={detalleId}
          className="flex min-w-0 flex-1 items-center gap-4 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-centro focus-visible:ring-offset-4 focus-visible:ring-offset-[#f4f9f7]"
        >
          <Avatar
            item={item}
            className={cn(
              "size-11 border text-[14px] transition-colors duration-300",
              activa ? "border-centro bg-centro text-white" : "border-[#cfe0d9] bg-white text-centro-ink group-hover:border-centro",
            )}
          />
          <span className="min-w-0">
            <span className="block truncate font-display text-[17.5px] font-bold tracking-[-0.015em] text-centro-ink sm:text-[19px]">
              {item.nombre}
            </span>
            <span className="block truncate text-[14px] text-[#55627a]">
              {item.especialidad === "Servicio" ? area : item.especialidad} · {item.consultorio}
            </span>
          </span>
        </button>
        <span className="hidden shrink-0 text-right text-[15px] font-semibold tabular-nums text-[#2f4a43] sm:block">
          {item.honorario ?? (porLlegada ? "Sin turno" : "")}
        </span>
        {!porLlegada && (
          <Link
            href={item.href}
            aria-label={`Sacar turno con ${item.nombre}`}
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full border transition-[background-color,border-color,color,transform] duration-300 ease-snappy active:scale-95",
              activa ? "border-centro bg-centro text-white" : "border-[#cfe0d9] text-centro hover:border-centro hover:bg-centro hover:text-white",
            )}
          >
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>

      {/* Detalle desplegable (celular). */}
      <AnimatePresence initial={false}>
        {abierta && (
          <motion.div
            id={detalleId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden lg:hidden"
          >
            <div className="pb-5 pl-[60px]">
              <Detalle item={item} nombreCobertura={nombreCobertura} compacta />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** Datos de la ficha: consultorio, modalidad, honorario, coberturas y avisos. */
function Detalle({ item, nombreCobertura, compacta = false }: { item: OfertaItem; nombreCobertura?: string; compacta?: boolean }) {
  const porLlegada = item.modalidad === "orden-de-llegada";
  const otras = item.coberturas.filter((nombre) => nombre !== "Particular");
  return (
    <div className={cn("text-[14.5px] text-[#2f4a43]", compacta ? "space-y-4" : "space-y-6")}>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <dt className="text-[13px] text-[#5d7a70]">Dónde</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-centro-ink">
            <MapPin aria-hidden className="size-3.5 text-centro" />
            {item.consultorio}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-[#5d7a70]">Cómo</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-centro-ink">
            <Clock aria-hidden className="size-3.5 text-centro" />
            {porLlegada ? "Por orden de llegada" : "Con turno online"}
          </dd>
        </div>
        {item.honorario && (
          <div className="col-span-2">
            <dt className="text-[13px] text-[#5d7a70]">Consulta particular</dt>
            <dd className="mt-0.5 font-display text-[clamp(1.6rem,2.4vw,2rem)] font-extrabold leading-none tracking-[-0.03em] text-centro-ink tabular-nums">
              {item.honorario}
            </dd>
          </div>
        )}
      </dl>

      {(item.detalle || item.integrantes.length > 0) && (
        <p className="leading-relaxed text-[#46645b]">
          {item.detalle}
          {item.integrantes.length > 0 && ` A cargo de ${item.integrantes.join(" y ")}.`}
        </p>
      )}

      <div>
        <p className="text-[13px] text-[#5d7a70]">Coberturas · particular y {otras.length} más</p>
        {nombreCobertura && (
          <p className="mt-1.5 flex items-center gap-1.5 font-semibold text-centro">
            <Check aria-hidden className="size-4" strokeWidth={2.6} />
            Atiende {nombreCobertura}
          </p>
        )}
        <p className="mt-1.5 leading-relaxed text-[#46645b]">{otras.join(" · ")}</p>
      </div>

      {item.avisos.length > 0 && (
        <ul className="space-y-1.5 border-l-2 border-centro-accent pl-3">
          {item.avisos.map((aviso) => (
            <li key={aviso} className="leading-snug">
              {aviso}
            </li>
          ))}
        </ul>
      )}

      {porLlegada ? (
        <p className="font-semibold text-centro-ink">Sin turno previo: acercate en el horario de atención.</p>
      ) : (
        <Link
          href={item.href}
          className="group flex h-13 w-full items-center justify-between rounded-2xl bg-centro px-5 py-3.5 font-display text-[16px] font-bold text-white transition-[background-color,transform] duration-200 ease-snappy hover:bg-centro-deep active:scale-[0.98]"
        >
          Sacar turno
          <ArrowRight aria-hidden className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

function FichaGrande({ item, area, nombreCobertura }: { item: OfertaItem; area: string; nombreCobertura?: string }) {
  return (
    <article className="overflow-hidden rounded-[28px] border border-[#dfeae5] bg-white shadow-[0_40px_80px_-50px_rgb(10_58_48/0.45)]">
      <header className="relative isolate overflow-hidden bg-centro-ink px-7 pb-7 pt-8 text-white">
        {/* Iniciales gigantes de fondo. */}
        <span
          aria-hidden
          className="absolute -bottom-[0.22em] -right-[0.04em] -z-10 font-display text-[150px] font-extrabold leading-none tracking-[-0.06em] text-white/[0.07]"
        >
          {item.tipo === "servicio" ? "" : iniciales(item)}
        </span>
        <p className="text-[13.5px] font-medium text-centro-accent">{area}</p>
        <h3 className="mt-2 font-display text-[28px] font-extrabold leading-[1.05] tracking-[-0.035em]">{item.nombre}</h3>
        <p className="mt-1.5 text-[15px] text-white/75">{item.especialidad === "Servicio" ? area : item.especialidad}</p>
      </header>
      <div className="px-7 py-7">
        <Detalle item={item} nombreCobertura={nombreCobertura} />
      </div>
    </article>
  );
}
