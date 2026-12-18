"use client";

import {
  ArrowRight,
  CalendarClock,
  Check,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { cn, normalizeText } from "@/lib/utils";
import { Reveal, useMovimientoReducido } from "./motion";
import Magnet from "./react-bits/Magnet";

const ease = [0.23, 1, 0.32, 1] as const;

/* -------------------------------------------------------------------------- */
/* Coberturas                                                                 */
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

/** Fila infinita de nombres. Se detiene con "reducir movimiento". */
function Marquee({ items, reverse = false, duration = 60 }: { items: string[]; reverse?: boolean; duration?: number }) {
  const reduce = useMovimientoReducido();
  const fila = [...items, ...items];
  return (
    <div className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <motion.ul
        aria-hidden
        className="flex shrink-0 gap-3 pr-3"
        animate={reduce ? undefined : { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration, ease: "linear", repeat: Infinity }}
      >
        {fila.map((nombre, index) => (
          <li
            key={`${nombre}-${index}`}
            className="whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 font-display text-[17px] font-semibold tracking-[-0.01em] text-white/90"
          >
            {nombre}
          </li>
        ))}
      </motion.ul>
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
      className="relative isolate scroll-mt-16 overflow-hidden bg-centro-deep py-24 text-white outline-none md:py-32"
    >
      <div aria-hidden className="absolute -left-[10%] -top-[40%] -z-10 aspect-square w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgb(44_196_160/0.22),transparent)]" />
      <div aria-hidden className="absolute -bottom-[50%] right-[-10%] -z-10 aspect-square w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgb(14_122_99/0.55),transparent)]" />

      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="flex items-center gap-2 text-[14px] font-semibold text-[#5ddbb9]">
              <span aria-hidden className="h-px w-8 bg-centro-accent" />
              Coberturas
            </p>
            <h2 id="coberturas-titulo" className="mt-4 font-display text-[clamp(2.3rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">
              {coberturas.length} coberturas.
              <br />
              <span className="text-[#5ddbb9]">¿Está la tuya?</span>
            </h2>
          </div>
          <dl className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
            {(Object.keys(conteo) as CoberturaDetalle["tipo"][]).map((tipo) => (
              <div key={tipo}>
                <dt className="text-[14px] text-white/70">{TIPO_LABEL[tipo]}s</dt>
                <dd className="mt-1 font-display text-[clamp(1.8rem,3vw,2.4rem)] font-extrabold tabular-nums tracking-[-0.03em]">{conteo[tipo]}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* Buscador: responde al instante si el centro atiende con esa cobertura. */}
        <Reveal delay={0.1} className="relative mt-12 max-w-[760px]">
          <label htmlFor={`${listId}-input`} className="text-[15px] font-medium text-white/85">
            Escribí tu prepaga u obra social
          </label>
          <div className="relative mt-3">
            <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-white/60" />
            <input
              id={`${listId}-input`}
              type="search"
              autoComplete="off"
              value={consulta}
              onChange={(event) => {
                setConsulta(event.target.value);
                setElegida(null);
              }}
              placeholder="Por ejemplo: OSDE, Apross, Swiss Medical"
              aria-controls={`${listId}-lista`}
              className="h-16 w-full rounded-2xl border border-white/20 bg-white/[0.08] pl-14 pr-14 font-display text-[19px] font-semibold text-white outline-none backdrop-blur transition-[border-color,background-color,box-shadow] placeholder:font-sans placeholder:text-[17px] placeholder:font-normal placeholder:text-white/55 focus:border-[#5ddbb9] focus:bg-white/[0.12] focus:ring-4 focus:ring-[rgb(93_219_185/0.25)]"
            />
            {consulta && (
              <button
                type="button"
                onClick={limpiar}
                className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X aria-hidden className="size-4" />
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
                transition={{ duration: 0.2, ease }}
                className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl border border-[#cdeadd] bg-white p-1.5 text-centro-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]"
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
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
                  className="mt-5 flex items-start gap-4 rounded-2xl bg-white p-5 text-centro-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-centro text-white">
                    <Check aria-hidden className="size-5" strokeWidth={2.6} />
                  </span>
                  <div>
                    <p className="font-display text-[19px] font-bold tracking-[-0.015em]">
                      Sí, atienden con {elegida.nombre}.
                    </p>
                    <p className="mt-1 text-[15px] text-[#46645b]">
                      {elegida.profesionales} de {totalProfesionales} profesionales la aceptan
                      {elegida.areas.length > 0 && <> · {elegida.areas.slice(0, 4).join(", ")}{elegida.areas.length > 4 ? " y más" : ""}</>}.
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
                  className="mt-5 rounded-2xl border border-white/15 bg-white/[0.06] p-5 text-[15.5px] text-white/85"
                >
                  No figura en la lista. Igual podés atenderte como particular, o escribinos por WhatsApp y te
                  confirmamos.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>

      <div className="mt-20 space-y-3">
        <Marquee items={coberturas.slice(0, mitad).map((item) => item.nombre)} duration={70} />
        <Marquee items={coberturas.slice(mitad).map((item) => item.nombre)} reverse duration={80} />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Cómo sacar turno: los 5 pasos sobre la Recta                               */
/* -------------------------------------------------------------------------- */

const PASOS = [
  { icono: LayoutGrid, titulo: "Elegís la especialidad", texto: "Las 16 áreas del centro, de la clínica médica a la odontopediatría." },
  { icono: UserRound, titulo: "Elegís al profesional", texto: "Ves dónde atiende, qué coberturas acepta y su honorario particular." },
  { icono: ShieldCheck, titulo: "Indicás tu cobertura", texto: "Te mostramos solo lo que corresponde a tu prepaga, obra social o particular." },
  { icono: CalendarClock, titulo: "Elegís día y horario", texto: "Los horarios libres de verdad, sin llamar ni esperar respuesta." },
  { icono: MessageCircle, titulo: "Confirmás por WhatsApp", texto: "Entrás con tu DNI y un código. Te llega la confirmación y el recordatorio." },
];

export function ComoFunciona({ sacarTurno }: { sacarTurno: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useMovimientoReducido();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progreso = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const linea = useTransform(progreso, [0.05, 0.92], [0, 1]);
  const [activo, setActivo] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (valor) => {
    const indice = Math.min(PASOS.length - 1, Math.max(0, Math.floor(((valor - 0.05) / 0.87) * PASOS.length)));
    setActivo(indice);
  });

  const Paso = PASOS[activo];

  return (
    <section id="como-funciona" tabIndex={-1} aria-labelledby="como-titulo" className="scroll-mt-16 bg-white outline-none">
      {/* Escritorio: la sección queda fija y la Recta se dibuja con el scroll. */}
      <div ref={ref} className={cn("relative", reduce ? "" : "lg:h-[320vh]")}>
        <div className={cn("mx-auto max-w-[1240px] px-5 py-24 sm:px-8 md:py-32", reduce ? "" : "lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0")}>
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="flex items-center gap-2 text-[14px] font-semibold text-centro">
                <span aria-hidden className="h-px w-8 bg-centro-accent" />
                Cómo sacar turno
              </p>
              <h2 id="como-titulo" className="mt-4 font-display text-[clamp(2.3rem,5vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-centro-ink">
                Cinco pasos,
                <br />
                en línea recta.
              </h2>
            </div>
            <Link
              href={sacarTurno}
              className="group inline-flex h-12 items-center gap-2 self-start rounded-2xl border border-[#bfe5d7] px-5 text-[15px] font-semibold text-centro-ink transition-colors hover:border-centro hover:bg-centro-tint md:self-end"
            >
              Empezar ahora
              <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {/* La Recta con sus cinco paradas (escritorio). */}
          <div className="relative mt-20 hidden lg:block">
            <div aria-hidden className="absolute left-0 right-0 top-[27px] h-[3px] rounded-full bg-[#e2ece8]" />
            <motion.div
              aria-hidden
              style={{ scaleX: reduce ? 1 : linea }}
              className="absolute left-0 right-0 top-[27px] h-[3px] origin-left rounded-full bg-[linear-gradient(90deg,var(--centro),var(--centro-accent))]"
            />
            <ol className="relative grid grid-cols-5 gap-6">
              {PASOS.map((paso, index) => {
                const hecho = reduce || index <= activo;
                const Icono = paso.icono;
                return (
                  <li key={paso.titulo} className="relative">
                    <motion.span
                      animate={{
                        backgroundColor: hecho ? "var(--centro)" : "#ffffff",
                        color: hecho ? "#ffffff" : "var(--centro)",
                        scale: index === activo && !reduce ? 1.12 : 1,
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 24 }}
                      className="relative z-10 grid size-14 place-items-center rounded-2xl border-2 border-centro shadow-[0_0_0_8px_white]"
                    >
                      <Icono aria-hidden className="size-6" />
                    </motion.span>
                    <p className="mt-6 font-display text-[13px] font-bold tabular-nums text-centro">Paso {index + 1}</p>
                    <h3 className={cn("mt-1 font-display text-[19px] font-bold leading-snug tracking-[-0.015em] transition-colors duration-500", hecho ? "text-centro-ink" : "text-[#8aa39b]")}>
                      {paso.titulo}
                    </h3>
                    <p className={cn("mt-2 text-[15px] leading-relaxed transition-colors duration-500", hecho ? "text-[#46645b]" : "text-[#9fb3ad]")}>{paso.texto}</p>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Paso activo en grande (escritorio). */}
          <div className="mt-14 hidden h-[88px] overflow-hidden lg:block" aria-hidden>
            <AnimatePresence mode="wait">
              <motion.p
                key={activo}
                initial={reduce ? false : { y: 40, opacity: 0, filter: "blur(8px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -40, opacity: 0, filter: "blur(8px)" }}
                transition={{ duration: 0.5, ease }}
                className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-extrabold leading-none tracking-[-0.045em] text-centro-tint [-webkit-text-stroke:1.5px_var(--centro)]"
              >
                {String(activo + 1).padStart(2, "0")} · {Paso.titulo}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Celular: lista vertical con la línea a la izquierda. */}
          <ol className="relative mt-14 space-y-8 border-l-[3px] border-[#e2ece8] pl-8 lg:hidden">
            {PASOS.map((paso, index) => {
              const Icono = paso.icono;
              return (
                <Reveal as="li" key={paso.titulo} delay={index * 0.04} className="relative">
                  <span className="absolute -left-[54px] top-0 grid size-11 place-items-center rounded-xl bg-centro text-white shadow-[0_0_0_6px_white]">
                    <Icono aria-hidden className="size-5" />
                  </span>
                  <p className="font-display text-[13px] font-bold text-centro">Paso {index + 1}</p>
                  <h3 className="mt-1 font-display text-[19px] font-bold tracking-[-0.015em] text-centro-ink">{paso.titulo}</h3>
                  <p className="mt-1.5 text-[15.5px] leading-relaxed text-[#46645b]">{paso.texto}</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* WhatsApp: la confirmación llega sola                                       */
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
    <section aria-labelledby="whatsapp-titulo" className="relative isolate overflow-hidden bg-[#f6faf8] py-24 md:py-32">
      <div className="mx-auto grid max-w-[1240px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
        <Reveal>
          <p className="flex items-center gap-2 text-[14px] font-semibold text-centro">
            <span aria-hidden className="h-px w-8 bg-centro-accent" />
            Confirmación y recordatorio
          </p>
          <h2 id="whatsapp-titulo" className="mt-4 font-display text-[clamp(2.3rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-centro-ink">
            Todo llega
            <br />
            por WhatsApp.
          </h2>
          <p className="mt-6 max-w-[48ch] text-[17.5px] leading-relaxed text-[#2f5a4f]">
            Sin llamar ni esperar a que te contesten. El mensaje sale de {nombreCentro}, con el profesional, el día, la hora
            y el consultorio. Y el día antes, el recordatorio.
          </p>
          <ul className="mt-8 space-y-3 text-[16px] text-centro-ink">
            {["Confirmás o cancelás con un número", "Si cancelás, el horario se libera para otro paciente", "El día del turno te anunciás en recepción, como siempre"].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-centro-tint text-centro">
                  <Check aria-hidden className="size-3.5" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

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
                    "min-w-[88px] max-w-[85%] rounded-xl px-3 pb-5 pt-2 text-[14.5px] leading-[1.45] text-[#111b21] shadow-[0_1px_0_rgb(0_0_0/0.08)] relative",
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
        <Reveal>
          <h2 id="cta-titulo" className="max-w-[16ch] font-display text-[clamp(2.8rem,7vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
            Tu próximo turno, a dos minutos.
          </h2>
        </Reveal>
        <motion.div
          aria-hidden
          style={{ scaleX: reduce ? 1 : linea }}
          className="mt-10 h-[3px] max-w-[720px] origin-left rounded-full bg-[linear-gradient(90deg,var(--centro-accent),transparent)]"
        />
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Magnet padding={80} magnetStrength={3} maxOffset={14}>
            <Link
              href={sacarTurno}
              className="group inline-flex h-16 items-center gap-3 rounded-2xl bg-white px-8 font-display text-[18px] font-bold text-centro-ink shadow-[0_30px_60px_-25px_rgb(44_196_160/0.7)] transition-colors hover:bg-centro-tint active:scale-[0.97]"
            >
              Sacar turno
              <ArrowRight aria-hidden className="size-5 transition-transform duration-300 ease-snappy group-hover:translate-x-1" />
            </Link>
          </Magnet>
          <a
            href={mapa}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-16 items-center gap-2 rounded-2xl border border-white/25 px-6 text-[16px] font-semibold text-white transition-colors hover:bg-white/10"
          >
            <MapPin aria-hidden className="size-5" />
            Cómo llegar
            <span className="sr-only">(se abre en Google Maps)</span>
          </a>
        </div>
        <dl className="mt-16 grid gap-6 border-t border-white/15 pt-8 text-[15px] sm:grid-cols-3">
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
