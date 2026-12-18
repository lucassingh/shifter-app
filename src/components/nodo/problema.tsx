"use client";

import { AnimatePresence, animate, motion, useInView, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE, Reveal, Titular, useMovimientoReducido } from "@/components/portal/motion";
import { cn } from "@/lib/utils";
import { CHAT, DOLORES } from "./datos";
import { GuiaScroll } from "./guia-scroll";
import { Rotulo } from "./marca";

const aMinutos = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};
const aHora = (minutos: number) => {
  const total = Math.round(minutos);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

/** En qué punto del scroll aparece cada mensaje, y al final, el resumen. */
const MARCAS = CHAT.map((_, index) => 0.06 + index * 0.13);
const FINAL = 0.86;
/** El reloj se queda en la hora de cada mensaje y corre recién antes del siguiente. */
const TRAMOS = MARCAS.flatMap((marca, index) => (index === 0 ? [marca] : [marca - 0.045, marca]));
const HORAS = CHAT.flatMap((mensaje, index) =>
  index === 0 ? [aMinutos(mensaje.hora)] : [aMinutos(CHAT[index - 1].hora), aMinutos(mensaje.hora)],
);

/**
 * La consulta real, repetida al ritmo del scroll: el reloj avanza y los
 * mensajes llegan a la hora en que llegaron. Todos los mensajes están en el
 * árbol desde el principio, así un lector de pantalla los lee completos.
 */
function Consulta() {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const minutos = useTransform(scrollYProgress, TRAMOS, HORAS);
  const reloj = useTransform(minutos, aHora);
  const [vistos, setVistos] = useState(0);
  const [final, setFinal] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (valor) => {
    setVistos(MARCAS.filter((marca) => valor >= marca).length);
    setFinal(valor >= FINAL);
  });

  const cantidad = reduce ? CHAT.length : vistos;
  const terminado = reduce || final;
  const actual = CHAT[Math.max(0, cantidad - 1)];

  return (
    <div ref={ref} className={cn("relative", reduce ? "" : "h-[340vh]")}>
      <div className={cn("relative flex flex-col", reduce ? "py-16" : "sticky top-0 h-[100svh] py-[max(5.5rem,10vh)]")}>
        <div className="mx-auto grid h-full w-full max-w-[1360px] grid-rows-[auto_1fr] gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:grid-rows-1 lg:gap-10">
          {/* El reloj y lo que pasa en cada momento. */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            <div aria-hidden>
              <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-white/55">Jueves 23 de octubre · WhatsApp del centro</p>
              <motion.p className="mt-3 font-mono text-[clamp(4.2rem,13.5vw,12.5rem)] font-medium leading-[0.9] tracking-[-0.06em] text-white tabular-nums">
                {reduce ? "14:29" : reloj}
              </motion.p>
            </div>
            <div className="hidden min-h-[5.5rem] lg:block" aria-hidden>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={actual.hora + cantidad}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="max-w-[26ch] font-display text-[clamp(1.4rem,2.2vw,2rem)] font-bold leading-[1.15] tracking-[-0.03em] text-white"
                >
                  {cantidad === 0 ? "Un paciente quiere un turno." : actual.nota}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* La conversación. */}
          <div className="relative flex min-h-0 flex-col lg:col-span-6 lg:col-start-7">
            <ol
              aria-label="Conversación por WhatsApp entre un paciente y el centro, el 23 de octubre"
              className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden [mask-image:linear-gradient(180deg,transparent,black_22%)]"
            >
              {CHAT.map((mensaje, index) => {
                const visible = index < cantidad;
                const paciente = mensaje.de === "paciente";
                return (
                  <motion.li
                    key={mensaje.hora}
                    initial={false}
                    animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 24, scale: visible ? 1 : 0.97 }}
                    transition={{ type: "spring", duration: 0.6, bounce: 0.18 }}
                    className={cn(
                      "max-w-[min(30rem,88%)] rounded-[1.15rem] px-4 py-3 text-[15px] leading-snug sm:text-[15.5px]",
                      paciente ? "self-end rounded-br-md bg-ns-blue text-white" : "self-start rounded-bl-md bg-white text-ns-ink",
                      !visible && "max-lg:sr-only",
                    )}
                  >
                    <span className="sr-only">{paciente ? "Paciente" : "Centro"}, a las {mensaje.hora}: </span>
                    {mensaje.texto}
                    <span aria-hidden className={cn("mt-1 block text-right font-mono text-[11px]", paciente ? "text-white/70" : "text-ns-ink/50")}>
                      {mensaje.hora}
                    </span>
                  </motion.li>
                );
              })}
            </ol>

            <motion.div
              initial={false}
              animate={{ opacity: terminado ? 1 : 0, y: terminado ? 0 : 20 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="mt-5 border-t border-white/15 pt-5"
            >
              <p className="font-display text-[clamp(1.8rem,3.4vw,3rem)] font-extrabold leading-none tracking-[-0.04em] text-white">Sin turno.</p>
              <p className="mt-2 text-[15.5px] text-white/70">1 h 18 min, 3 canales y 2 números de WhatsApp.</p>
            </motion.div>
          </div>
        </div>
        {!reduce && (
          <GuiaScroll progreso={scrollYProgress} fin={FINAL} tono="oscuro" className="absolute inset-x-0 bottom-[max(1rem,2.5vh)] mx-auto max-w-[1360px] px-5 sm:px-8">
            Bajá para seguir la conversación
          </GuiaScroll>
        )}
      </div>
    </div>
  );
}

/** Cifra que cuenta desde cero cuando entra en pantalla. */
function Cifra({ valor, cuenta, sufijo = "" }: { valor: string; cuenta?: number; sufijo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const enVista = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useMovimientoReducido();
  const [texto, setTexto] = useState(cuenta === undefined ? valor : `0${sufijo}`);

  useEffect(() => {
    if (cuenta === undefined || !enVista || reduce) return;
    const control = animate(0, cuenta, {
      duration: 1.2,
      ease: EASE,
      onUpdate: (actual) => setTexto(`${Math.round(actual)}${sufijo}`),
    });
    return () => control.stop();
  }, [cuenta, enVista, reduce, sufijo, valor]);

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden>{reduce ? valor : texto}</span>
      <span className="sr-only">{valor}</span>
    </span>
  );
}

/** 01 · El problema: la consulta real y lo que vimos en el relevamiento. */
export function NodoProblema() {
  return (
    <section id="problema" aria-labelledby="problema-titulo" tabIndex={-1} className="relative bg-ns-night text-white outline-none">
      <div className="mx-auto max-w-[1360px] px-5 pt-[clamp(6rem,12vw,10rem)] sm:px-8">
        <Rotulo numero="01" tono="oscuro">
          El problema
        </Rotulo>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <Titular
            id="problema-titulo"
            lineas={["El turno se pierde", "en el camino."]}
            className="font-display text-[clamp(2.8rem,7.4vw,7.25rem)] font-extrabold leading-[0.92] tracking-[-0.05em] lg:col-span-8"
          />
          <Reveal className="lg:col-span-4" delay={0.15}>
            <p className="max-w-[40ch] text-[16.5px] leading-relaxed text-white/72">
              Así es hoy pedir un turno en un centro con 43 profesionales. Es una consulta real, sin nombres ni números de
              teléfono.
            </p>
          </Reveal>
        </div>
      </div>

      <Consulta />

      <div className="mx-auto max-w-[1360px] px-5 pb-[clamp(6rem,12vw,10rem)] sm:px-8">
        <Reveal>
          <p className="max-w-[34ch] font-display text-[clamp(1.6rem,2.8vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.035em]">
            Nadie hizo nada mal. El sistema no da para más.
          </p>
        </Reveal>
        <ul className="mt-14 grid gap-px overflow-hidden border-y border-white/12 bg-white/12 sm:grid-cols-2 lg:grid-cols-3">
          {DOLORES.map((dolor, index) => (
            <li key={dolor.titulo} className="bg-ns-night">
              <Reveal delay={(index % 3) * 0.08} className="h-full px-1 py-9 sm:p-9">
                <p className="font-display text-[clamp(2.6rem,4.6vw,4rem)] font-extrabold leading-none tracking-[-0.05em] text-ns-cyan-light">
                  <Cifra valor={dolor.cifra} cuenta={dolor.cuenta} sufijo={dolor.sufijo} />
                </p>
                <h3 className="mt-5 text-[17px] font-semibold leading-snug text-white">{dolor.titulo}</h3>
                <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-white/65">{dolor.texto}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
