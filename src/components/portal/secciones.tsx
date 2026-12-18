"use client";

import { ArrowRight, Check, MapPin, Search, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { AreaIcono } from "@/mocks/data/centros";
import { cn, normalizeText } from "@/lib/utils";
import { AreaIcon } from "./area-icon";
import { EASE, Indice, Reveal, Titular, useMovimientoReducido } from "./motion";
import Magnet from "./react-bits/Magnet";

const ESCRITORIO = "(min-width: 1024px)";
function suscribirEscritorio(avisar: () => void) {
  const consulta = window.matchMedia(ESCRITORIO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}
function useEscritorio() {
  return useSyncExternalStore(suscribirEscritorio, () => window.matchMedia(ESCRITORIO).matches, () => false);
}

/* -------------------------------------------------------------------------- */
/* 03 · Coberturas                                                            */
/* -------------------------------------------------------------------------- */

export type CoberturaDetalle = {
  id: string;
  nombre: string;
  tipo: "prepaga" | "obra-social" | "mutual";
  profesionales: number;
  areas: string[];
};

const TIPO_LABEL: Record<CoberturaDetalle["tipo"], string> = {
  prepaga: "Prepaga",
  "obra-social": "Obra social",
  mutual: "Mutual",
};

/** Fila infinita de nombres en tipografía gigante. Quieta con "reducir movimiento". */
function Cinta({ items, reverse = false, duration = 90 }: { items: string[]; reverse?: boolean; duration?: number }) {
  const reduce = useMovimientoReducido();
  const fila = [...items, ...items];
  return (
    <div aria-hidden className="flex overflow-hidden">
      <motion.p
        className="flex shrink-0 items-center whitespace-nowrap font-display text-[clamp(2.6rem,6.5vw,6rem)] font-extrabold leading-[1.15] tracking-[-0.045em] text-white/[0.13]"
        animate={reduce ? undefined : { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration, ease: "linear", repeat: Infinity }}
      >
        {fila.map((nombre, index) => (
          <span key={`${nombre}-${index}`} className="flex items-center">
            {nombre}
            <span className="mx-[0.45em] inline-block size-[0.16em] rounded-full bg-centro-accent/60" />
          </span>
        ))}
      </motion.p>
    </div>
  );
}

export function Coberturas({ coberturas, totalProfesionales }: { coberturas: CoberturaDetalle[]; totalProfesionales: number }) {
  const [consulta, setConsulta] = useState("");
  const [elegida, setElegida] = useState<CoberturaDetalle | null>(null);
  const listId = useId();

  const conteo = useMemo(
    () => ({
      prepaga: coberturas.filter((item) => item.tipo === "prepaga").length,
      "obra-social": coberturas.filter((item) => item.tipo === "obra-social").length,
      mutual: coberturas.filter((item) => item.tipo === "mutual").length,
    }),
    [coberturas],
  );

  const sugerencias = useMemo(() => {
    const texto = normalizeText(consulta.trim());
    if (!texto || elegida) return [];
    return coberturas.filter((item) => normalizeText(item.nombre).includes(texto)).slice(0, 6);
  }, [consulta, coberturas, elegida]);

  const sinResultados = consulta.trim().length > 1 && !elegida && sugerencias.length === 0;
  const mitad = Math.ceil(coberturas.length / 2);

  const elegir = (item: CoberturaDetalle) => {
    setElegida(item);
    setConsulta(item.nombre);
  };
  const limpiar = () => {
    setElegida(null);
    setConsulta("");
  };

  return (
    <section
      id="coberturas"
      tabIndex={-1}
      aria-labelledby="coberturas-titulo"
      className="relative isolate scroll-mt-16 overflow-hidden bg-centro-deep py-24 text-white outline-none md:py-36"
    >
      <div aria-hidden className="absolute -left-[10%] -top-[40%] -z-10 aspect-square w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgb(44_196_160/0.2),transparent)]" />
      <div aria-hidden className="absolute -bottom-[50%] right-[-10%] -z-10 aspect-square w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgb(14_122_99/0.55),transparent)]" />

      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Indice numero="03" titulo="Coberturas" dato={`${coberturas.length} en total`} tono="oscuro" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <Titular
            id="coberturas-titulo"
            lineas={[`${coberturas.length} coberturas.`, <span key="2" className="text-[#5ddbb9]">¿Está la tuya?</span>]}
            className="font-display text-[clamp(2.6rem,6.2vw,5.75rem)] font-extrabold leading-[0.95] tracking-[-0.05em]"
          />
          <dl className="grid grid-cols-3 gap-4">
            {(Object.keys(conteo) as CoberturaDetalle["tipo"][]).map((tipo) => (
              <div key={tipo} className="flex flex-col-reverse">
                <dt className="mt-1 text-[14px] text-white/70">{TIPO_LABEL[tipo]}s</dt>
                <dd className="font-display text-[clamp(2rem,3.4vw,2.8rem)] font-extrabold leading-none tabular-nums tracking-[-0.04em]">
                  {conteo[tipo]}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Buscador: responde al instante si el centro atiende con esa cobertura. */}
        <Reveal delay={0.1} className="relative mt-14 max-w-[820px]">
          <label htmlFor={`${listId}-input`} className="text-[15px] font-medium text-white/85">
            Escribí tu prepaga u obra social
          </label>
          <div className="relative mt-3">
            <Search aria-hidden className="pointer-events-none absolute left-0 top-1/2 size-6 -translate-y-1/2 text-[#5ddbb9]" />
            <input
              id={`${listId}-input`}
              type="search"
              autoComplete="off"
              value={consulta}
              onChange={(event) => {
                setConsulta(event.target.value);
                setElegida(null);
              }}
              placeholder="OSDE, Apross, Swiss Medical…"
              aria-controls={`${listId}-lista`}
              className="h-20 w-full border-0 border-b-2 border-white/25 bg-transparent pl-11 pr-14 font-display text-[clamp(1.5rem,3vw,2.3rem)] font-bold tracking-[-0.03em] text-white outline-none transition-colors placeholder:font-semibold placeholder:text-white/35 focus:border-[#5ddbb9]"
            />
            {consulta && (
              <button
                type="button"
                onClick={limpiar}
                className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X aria-hidden className="size-5" />
                <span className="sr-only">Borrar</span>
              </button>
            )}
          </div>

          <AnimatePresence>
            {sugerencias.length > 0 && (
              <motion.ul
                id={`${listId}-lista`}
                aria-label="Coberturas que coinciden"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl bg-white p-1.5 text-centro-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]"
              >
                {sugerencias.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => elegir(item)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-[16px] font-medium transition-colors hover:bg-centro-tint focus-visible:bg-centro-tint"
                    >
                      {item.nombre}
                      <span className="text-[13px] font-normal text-[#46645b]">{TIPO_LABEL[item.tipo]}</span>
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          <div aria-live="polite" className="min-h-[1px]">
            <AnimatePresence mode="wait">
              {elegida && (
                <motion.div
                  key={elegida.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="mt-6 flex items-start gap-4"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#5ddbb9] text-centro-ink">
                    <Check aria-hidden className="size-6" strokeWidth={2.6} />
                  </span>
                  <div>
                    <p className="font-display text-[clamp(1.3rem,2.2vw,1.7rem)] font-bold tracking-[-0.02em]">
                      Sí, atienden con {elegida.nombre}.
                    </p>
                    <p className="mt-1 text-[15.5px] text-white/75">
                      {elegida.profesionales} de {totalProfesionales} profesionales la aceptan
                      {elegida.areas.length > 0 && (
                        <>
                          {" "}· {elegida.areas.slice(0, 4).join(", ")}
                          {elegida.areas.length > 4 ? " y más" : ""}
                        </>
                      )}
                      .
                    </p>
                  </div>
                </motion.div>
              )}
              {sinResultados && (
                <motion.p
                  key="sin"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 max-w-[56ch] text-[16px] text-white/85"
                >
                  No figura en la lista. Igual podés atenderte como particular, o escribinos por WhatsApp y te
                  confirmamos.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>

      <div className="mt-24 space-y-1">
        <Cinta items={coberturas.slice(0, mitad).map((item) => item.nombre)} duration={110} />
        <Cinta items={coberturas.slice(mitad).map((item) => item.nombre)} reverse duration={120} />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 · Cómo sacar turno: cinco paneles que avanzan en horizontal             */
/* -------------------------------------------------------------------------- */

export type PasosDatos = {
  areas: { id: string; nombre: string; icono: AreaIcono }[];
  profesionales: { nombre: string; detalle: string; iniciales: string }[];
  cobertura: { nombre: string; profesionales: number };
  turno: { profesional: string; especialidad: string; consultorio: string };
  nombreCentro: string;
  isotipo: string;
};

const PASOS = [
  { titulo: "Elegís la especialidad", texto: "Las 16 áreas del centro, de la clínica médica a la odontopediatría." },
  { titulo: "Elegís al profesional", texto: "Ves dónde atiende, qué coberturas acepta y su honorario particular." },
  { titulo: "Indicás tu cobertura", texto: "Te mostramos solo lo que corresponde a tu prepaga, obra social o particular." },
  { titulo: "Elegís día y horario", texto: "Los horarios libres de verdad, sin llamar ni esperar respuesta." },
  { titulo: "Confirmás por WhatsApp", texto: "Entrás con tu DNI y un código. Te llega la confirmación y el recordatorio." },
];

export function ComoFunciona({ sacarTurno, datos }: { sacarTurno: string; datos: PasosDatos }) {
  const reduce = useMovimientoReducido();
  const escritorio = useEscritorio();
  const fijar = !reduce;
  const horizontal = fijar && escritorio;

  const pista = useRef<HTMLDivElement>(null);
  const carril = useRef<HTMLOListElement>(null);
  const [distancia, setDistancia] = useState(0);
  const recorrido = useMotionValue(0);

  // Cuánto tiene que correrse el carril: su ancho menos la pantalla.
  useEffect(() => {
    const elemento = carril.current;
    if (!elemento || !horizontal) return;
    const medir = () => {
      const valor = Math.max(0, elemento.scrollWidth - window.innerWidth);
      recorrido.set(valor);
      setDistancia(valor);
    };
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    window.addEventListener("resize", medir);
    return () => {
      observador.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [horizontal, recorrido]);

  const { scrollYProgress } = useScroll({ target: pista, offset: ["start start", "end end"] });
  const suave = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });
  // Un respiro al entrar y al salir: el carril se mueve entre el 6 % y el 94 % del recorrido.
  const avance = useTransform(suave, [0.06, 0.94], [0, 1]);
  const x = useTransform([avance, recorrido], ([valor, total]: number[]) => -valor * total);
  const [activo, setActivo] = useState(0);
  useMotionValueEvent(avance, "change", (valor) => {
    setActivo(Math.min(PASOS.length - 1, Math.max(0, Math.round(valor * (PASOS.length - 1)))));
  });

  const minis = [
    <MiniAreas key="1" areas={datos.areas} />,
    <MiniProfesional key="2" profesionales={datos.profesionales} />,
    <MiniCobertura key="3" cobertura={datos.cobertura} />,
    <MiniHorario key="4" />,
    <MiniWhatsApp key="5" turno={datos.turno} nombreCentro={datos.nombreCentro} isotipo={datos.isotipo} />,
  ];

  return (
    <section id="como-funciona" tabIndex={-1} aria-labelledby="como-titulo" className="scroll-mt-16 bg-white outline-none">
      <div
        ref={pista}
        className={cn("relative", fijar && "lg:h-[420vh]")}
        style={horizontal && distancia > 0 ? { height: `calc(100vh + ${distancia}px)` } : undefined}
      >
        <div className={cn(fijar && "lg:sticky lg:top-0 lg:flex lg:h-dvh lg:min-h-[680px] lg:flex-col lg:overflow-hidden")}>
          <div className="mx-auto w-full max-w-[1240px] px-5 pt-24 sm:px-8 md:pt-32 lg:pt-[calc(72px+5vh)]">
            <Indice numero="04" titulo="Cómo sacar turno" dato="5 pasos" />
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <Titular
                id="como-titulo"
                lineas={["Cinco pasos,", "en línea recta."]}
                className="font-display text-[clamp(2.4rem,min(5.6vw,9vh),5.25rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-centro-ink"
              />
              <Link
                href={sacarTurno}
                className="group inline-flex items-center gap-2 py-2 font-display text-[17px] font-bold text-centro-ink"
              >
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_2px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-snappy group-hover:bg-[length:0%_2px] group-hover:bg-right-bottom">
                  Empezar ahora
                </span>
                <ArrowRight aria-hidden className="size-5 text-centro transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Escritorio: el carril de paneles se corre con el scroll. */}
          {fijar && (
            <div className="relative mt-[4vh] hidden min-h-0 flex-1 lg:block">
              <motion.ol
                ref={carril}
                style={{ x }}
                className="flex h-full gap-6 pb-[4vh] pl-[max(2rem,calc((100vw-1176px)/2))] pr-[8vw]"
              >
                {PASOS.map((paso, index) => (
                  <li
                    key={paso.titulo}
                    className="grid h-full max-h-[540px] w-[min(78vw,940px)] shrink-0 grid-cols-[0.95fr_1.05fr] overflow-hidden rounded-[32px] border border-[#dfeae5] bg-[#f4f9f7]"
                  >
                    <div className="flex flex-col p-10">
                      <span
                        aria-hidden
                        className={cn(
                          "font-display text-[clamp(5rem,9vw,8.5rem)] font-extrabold leading-[0.78] tracking-[-0.06em] tabular-nums transition-colors duration-500",
                          index <= activo ? "text-centro" : "text-[#cfe0d9]",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-auto font-display text-[clamp(1.7rem,2.6vw,2.5rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-centro-ink">
                        <span className="sr-only">Paso {index + 1}: </span>
                        {paso.titulo}
                      </h3>
                      <p className="mt-3 max-w-[34ch] text-[16.5px] leading-relaxed text-[#46645b]">{paso.texto}</p>
                    </div>
                    <div className="relative grid place-items-center overflow-hidden bg-[radial-gradient(90%_80%_at_70%_30%,var(--centro-tint),#f4f9f7_70%)] p-8">
                      {minis[index]}
                    </div>
                  </li>
                ))}
              </motion.ol>
            </div>
          )}

          {/* La recta de progreso, con sus cinco paradas. */}
          {fijar && (
            <div aria-hidden className="mx-auto hidden w-full max-w-[1240px] px-8 pb-[5vh] lg:block">
              <div className="relative h-px bg-[#dfeae5]">
                <motion.div style={{ scaleX: avance }} className="absolute inset-0 origin-left bg-centro" />
                <div className="absolute inset-x-0 -top-[5px] flex justify-between">
                  {PASOS.map((paso, index) => (
                    <span
                      key={paso.titulo}
                      className={cn(
                        "size-[11px] rounded-full border-2 transition-colors duration-300",
                        index <= activo ? "border-centro bg-centro" : "border-[#cfe0d9] bg-white",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Celular (y "reducir movimiento"): los paneles uno abajo del otro. */}
          <ol className={cn("mx-auto mt-12 max-w-[1240px] space-y-5 px-5 pb-24 sm:px-8", fijar && "lg:hidden")}>
            {PASOS.map((paso, index) => (
              <Reveal as="li" key={paso.titulo} className="overflow-hidden rounded-[28px] border border-[#dfeae5] bg-[#f4f9f7]">
                <div className="p-6 sm:p-8">
                  <span aria-hidden className="font-display text-[4rem] font-extrabold leading-[0.8] tracking-[-0.06em] text-centro">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 font-display text-[1.6rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-centro-ink">
                    <span className="sr-only">Paso {index + 1}: </span>
                    {paso.titulo}
                  </h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-[#46645b]">{paso.texto}</p>
                </div>
                <div className="grid place-items-center bg-[radial-gradient(90%_80%_at_70%_30%,var(--centro-tint),#f4f9f7_70%)] px-5 py-8">
                  {minis[index]}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* Mini pantallas del flujo: ilustran cada paso con datos reales del centro. */

function MiniMarco({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-hidden className={cn("w-full max-w-[380px] rounded-[22px] bg-white p-4 shadow-[0_30px_60px_-34px_rgb(10_58_48/0.55)]", className)}>
      {children}
    </div>
  );
}

function MiniAreas({ areas }: { areas: PasosDatos["areas"] }) {
  return (
    <MiniMarco>
      <p className="px-1 text-[13px] font-semibold text-[#46645b]">¿Qué especialidad?</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {areas.map((area, index) => (
          <li
            key={area.id}
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13px] font-semibold leading-tight",
              index === 0 ? "border-centro bg-centro text-white" : "border-[#e2ece8] text-centro-ink",
            )}
          >
            <AreaIcon icono={area.icono} className="size-4 shrink-0" />
            <span className="line-clamp-2">{area.nombre}</span>
          </li>
        ))}
      </ul>
    </MiniMarco>
  );
}

function MiniProfesional({ profesionales }: { profesionales: PasosDatos["profesionales"] }) {
  return (
    <MiniMarco>
      <p className="px-1 text-[13px] font-semibold text-[#46645b]">Clínica médica · {profesionales.length} profesionales</p>
      <ul className="mt-3 space-y-2">
        {profesionales.map((persona, index) => (
          <li
            key={persona.nombre}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3 py-2.5",
              index === 1 ? "border-centro bg-centro-tint" : "border-[#e2ece8]",
            )}
          >
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-full font-display text-[12px] font-bold", index === 1 ? "bg-centro text-white" : "bg-[#eef5f2] text-centro-ink")}>
              {persona.iniciales}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[14px] font-bold text-centro-ink">{persona.nombre}</span>
              <span className="block truncate text-[12px] text-[#55627a]">{persona.detalle}</span>
            </span>
            {index === 1 && <Check className="size-4 shrink-0 text-centro" strokeWidth={3} />}
          </li>
        ))}
      </ul>
    </MiniMarco>
  );
}

function MiniCobertura({ cobertura }: { cobertura: PasosDatos["cobertura"] }) {
  return (
    <MiniMarco>
      <p className="px-1 text-[13px] font-semibold text-[#46645b]">Tu cobertura</p>
      <div className="mt-3 flex h-11 items-center gap-2 rounded-xl border-2 border-centro px-3 font-display text-[15px] font-bold text-centro-ink">
        <Search className="size-4 text-centro" />
        {cobertura.nombre.slice(0, 3)}
        <span className="-ml-1.5 h-5 w-[2px] animate-pulse bg-centro" />
      </div>
      <ul className="mt-2 space-y-1 text-[13.5px]">
        <li className="rounded-lg bg-centro-tint px-3 py-2 font-semibold text-centro-ink">{cobertura.nombre}</li>
        <li className="px-3 py-1.5 text-[#55627a]">Particular</li>
      </ul>
      <p className="mt-3 flex items-center gap-2 rounded-xl bg-centro-ink px-3 py-2.5 text-[13px] font-semibold text-white">
        <Check className="size-4 text-centro-accent" strokeWidth={3} />
        Atiende con {cobertura.nombre} · {cobertura.profesionales} prof.
      </p>
    </MiniMarco>
  );
}

function MiniHorario() {
  const dias = [
    { dia: "Lun", numero: 21 },
    { dia: "Mar", numero: 22 },
    { dia: "Mié", numero: 23 },
    { dia: "Jue", numero: 24 },
    { dia: "Vie", numero: 25 },
  ];
  const horas = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
  return (
    <MiniMarco>
      <p className="px-1 text-[13px] font-semibold text-[#46645b]">Diciembre</p>
      <ul className="mt-3 grid grid-cols-5 gap-1.5 text-center">
        {dias.map((item) => (
          <li
            key={item.numero}
            className={cn(
              "rounded-xl border py-2",
              item.numero === 22 ? "border-centro bg-centro text-white" : "border-[#e2ece8] text-centro-ink",
            )}
          >
            <span className="block text-[11px] opacity-80">{item.dia}</span>
            <span className="block font-display text-[16px] font-bold tabular-nums">{item.numero}</span>
          </li>
        ))}
      </ul>
      <ul className="mt-3 grid grid-cols-3 gap-1.5 text-center font-display text-[13.5px] font-bold tabular-nums">
        {horas.map((hora) => (
          <li
            key={hora}
            className={cn(
              "rounded-lg border py-2",
              hora === "10:30"
                ? "border-centro bg-centro-tint text-centro-ink ring-2 ring-centro"
                : hora === "10:00" || hora === "11:30"
                  ? "border-transparent bg-[#f2f5f4] text-[#9fb3ad] line-through"
                  : "border-[#e2ece8] text-centro-ink",
            )}
          >
            {hora}
          </li>
        ))}
      </ul>
    </MiniMarco>
  );
}

function MiniWhatsApp({ turno, nombreCentro, isotipo }: { turno: PasosDatos["turno"]; nombreCentro: string; isotipo: string }) {
  return (
    <MiniMarco className="overflow-hidden p-0">
      <div className="flex items-center gap-2.5 bg-[#075e54] px-4 py-3 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={isotipo} alt="" width={28} height={28} className="size-7 rounded-full bg-white" />
        <span className="truncate text-[13.5px] font-semibold">{nombreCentro}</span>
      </div>
      <div className="space-y-2 bg-[#efeae2] p-3 text-[13px] leading-snug text-[#111b21]">
        <p className="max-w-[88%] rounded-lg rounded-tl-sm bg-white px-3 py-2">
          Tu turno con {turno.profesional} es el martes 22/12 a las 10:30, {turno.consultorio}. Respondé 1 para confirmar.
        </p>
        <p className="ml-auto w-fit rounded-lg rounded-tr-sm bg-[#d9fdd3] px-3 py-2">1</p>
        <p className="max-w-[88%] rounded-lg rounded-tl-sm bg-white px-3 py-2">Listo, quedó confirmado. ✓</p>
      </div>
    </MiniMarco>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 · WhatsApp: la confirmación llega sola                                  */
/* -------------------------------------------------------------------------- */

type Mensaje = { de: "centro" | "paciente"; texto: string; hora: string };

export function WhatsAppConfirmacion({
  nombreCentro,
  isotipo,
  ejemplo,
}: {
  nombreCentro: string;
  isotipo: string;
  ejemplo: { profesional: string; especialidad: string; consultorio: string };
}) {
  const reduce = useMovimientoReducido();
  const mensajes: Mensaje[] = [
    {
      de: "centro",
      texto: `Hola Marta. Tu turno con ${ejemplo.profesional} (${ejemplo.especialidad}) es el martes 22/12 a las 10:30, ${ejemplo.consultorio}. Respondé 1 para confirmar o 2 para cancelar.`,
      hora: "09:12",
    },
    { de: "paciente", texto: "1", hora: "09:14" },
    { de: "centro", texto: "Listo, quedó confirmado. El lunes te mandamos un recordatorio. Si no podés venir, avisanos por acá y liberamos el horario.", hora: "09:14" },
    { de: "centro", texto: "Recordatorio: mañana a las 10:30 tenés turno. Al llegar, anunciate en recepción.", hora: "Lun 18:00" },
  ];

  return (
    <section aria-labelledby="whatsapp-titulo" className="relative isolate overflow-hidden bg-[#f4f9f7] py-24 md:py-36">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Indice numero="05" titulo="Confirmación y recordatorio" dato="Por WhatsApp" />
        <div className="mt-10 grid items-center gap-14 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
          <div>
            <Titular
              id="whatsapp-titulo"
              lineas={["Todo llega", "por WhatsApp."]}
              className="font-display text-[clamp(2.6rem,6.2vw,5.75rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-centro-ink"
            />
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-[48ch] text-[17.5px] leading-relaxed text-[#2f5a4f]">
                Sin llamar ni esperar a que te contesten. El mensaje sale de {nombreCentro}, con el profesional, el día, la
                hora y el consultorio. Y el día antes, el recordatorio.
              </p>
              <ul className="mt-8 divide-y divide-[#dfeae5] border-y border-[#dfeae5] text-[16px] text-centro-ink">
                {["Confirmás o cancelás con un número", "Si cancelás, el horario se libera para otro paciente", "El día del turno te anunciás en recepción, como siempre"].map((item, index) => (
                  <li key={item} className="flex items-baseline gap-4 py-3.5">
                    <span className="font-display text-[13px] font-bold tabular-nums text-centro">{String(index + 1).padStart(2, "0")}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Teléfono: los mensajes entran de a uno cuando la sección aparece. */}
          <div className="relative mx-auto w-full max-w-[380px]">
            <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(44_196_160/0.25),transparent)]" />
            <motion.div
              initial={reduce ? false : { y: 40, opacity: 0, rotate: -2 }}
              whileInView={{ y: 0, opacity: 1, rotate: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ type: "spring", duration: 1, bounce: 0.15 }}
              className="overflow-hidden rounded-[40px] border-[10px] border-[#0f1f1a] bg-[#efeae2] shadow-[0_50px_100px_-40px_rgb(10_58_48/0.6)]"
            >
              <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={isotipo} alt="" width={36} height={36} className="size-9 rounded-full bg-white" />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold">{nombreCentro}</p>
                  <p className="text-[12px] text-white/75">Cuenta de empresa</p>
                </div>
              </div>
              <ol aria-label="Ejemplo de conversación" className="flex min-h-[440px] flex-col gap-2.5 px-3 py-4">
                {mensajes.map((mensaje, index) => (
                  <motion.li
                    key={index}
                    initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", duration: 0.5, bounce: 0.2, delay: 0.5 + index * 0.75 }}
                    className={cn(
                      "relative min-w-[88px] max-w-[85%] rounded-xl px-3 pb-5 pt-2 text-[14.5px] leading-[1.45] text-[#111b21] shadow-[0_1px_0_rgb(0_0_0/0.08)]",
                      mensaje.de === "centro" ? "self-start rounded-tl-sm bg-white" : "self-end rounded-tr-sm bg-[#d9fdd3]",
                    )}
                  >
                    <span className="sr-only">{mensaje.de === "centro" ? nombreCentro : "Paciente"}: </span>
                    {mensaje.texto}
                    <span className="absolute bottom-1 right-2 text-[11px] text-[#667781]">{mensaje.hora}</span>
                  </motion.li>
                ))}
              </ol>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Cierre                                                                     */
/* -------------------------------------------------------------------------- */

export function CtaFinal({
  nombre,
  direccion,
  whatsapp,
  sacarTurno,
}: {
  nombre: string;
  direccion: string;
  whatsapp: string;
  sacarTurno: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useMovimientoReducido();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);
  const linea = useTransform(scrollYProgress, [0.2, 0.9], [0, 1]);
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${nombre}, ${direccion}`)}`;

  return (
    <section ref={ref} aria-labelledby="cta-titulo" className="relative isolate overflow-hidden bg-centro-ink py-28 text-white md:py-40">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_80%_0%,rgb(44_196_160/0.28),transparent),radial-gradient(60%_50%_at_0%_100%,rgb(14_122_99/0.6),transparent)]" />
      {/* Texto gigante de fondo que se desliza con el scroll. */}
      <motion.p
        aria-hidden
        style={{ x: reduce ? 0 : x }}
        className="pointer-events-none absolute -bottom-[0.18em] left-0 -z-10 whitespace-nowrap font-display text-[clamp(7rem,20vw,18rem)] font-extrabold leading-none tracking-[-0.06em] text-white/[0.05]"
      >
        de la Recta · de la Recta ·
      </motion.p>

      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Titular
          id="cta-titulo"
          lineas={["Tu próximo turno,", "a dos minutos."]}
          className="font-display text-[clamp(2.8rem,7.4vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.055em]"
        />
        <motion.div
          aria-hidden
          style={{ scaleX: reduce ? 1 : linea }}
          className="mt-12 h-[3px] max-w-[760px] origin-left rounded-full bg-[linear-gradient(90deg,var(--centro-accent),transparent)]"
        />
        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-5">
          <Magnet padding={80} magnetStrength={3} maxOffset={14}>
            <Link
              href={sacarTurno}
              className="group inline-flex h-16 items-center gap-3 rounded-2xl bg-white px-8 font-display text-[18px] font-bold text-centro-ink shadow-[0_30px_60px_-25px_rgb(44_196_160/0.7)] transition-colors hover:bg-centro-tint active:scale-[0.97]"
            >
              Sacar turno
              <ArrowRight aria-hidden className="size-5 transition-transform duration-300 ease-snappy group-hover:translate-x-1" />
            </Link>
          </Magnet>
          <a href={mapa} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 py-2 text-[16px] font-semibold text-white">
            <MapPin aria-hidden className="size-5 text-centro-accent" />
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-snappy group-hover:bg-[length:0%_1.5px] group-hover:bg-right-bottom">
              Cómo llegar
            </span>
            <span className="sr-only">(se abre en Google Maps)</span>
          </a>
        </div>
        <dl className="mt-20 grid gap-6 border-t border-white/15 pt-8 text-[15px] sm:grid-cols-3">
          <div>
            <dt className="text-white/60">Dirección</dt>
            <dd className="mt-1 font-medium">{direccion}</dd>
          </div>
          <div>
            <dt className="text-white/60">WhatsApp</dt>
            <dd className="mt-1 font-medium tabular-nums">{whatsapp}</dd>
          </div>
          <div>
            <dt className="text-white/60">Turnos online</dt>
            <dd className="mt-1 font-medium">Todos los días, a cualquier hora</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
