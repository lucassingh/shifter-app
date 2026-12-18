"use client";

import { type MotionValue, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { Reveal, Titular, useMovimientoReducido } from "@/components/portal/motion";
import { cn } from "@/lib/utils";
import { ETAPAS } from "./datos";
import { Rotulo } from "./marca";

const CASCADA = [
  { quien: "Nodo Salud", texto: "Da de alta el centro con su dominio y su WhatsApp, y crea la cuenta del administrador." },
  { quien: "La administración del centro", texto: "Carga las especialidades, las coberturas y los profesionales." },
  { quien: "Cada profesional", texto: "Define sus días, sus horarios y sus reglas, y administra su agenda." },
  { quien: "El paciente", texto: "Saca su turno solo, desde el portal del centro." },
];

/** Las tres etapas sobre una línea que se dibuja al bajar; cada nodo se enciende cuando la línea llega. */
function Etapas() {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const linea = scrollYProgress;

  return (
    <ol ref={ref} className="relative mt-16 grid gap-12 lg:mt-24 lg:grid-cols-3 lg:gap-10">
      {/* La línea: horizontal en escritorio. */}
      <div aria-hidden className="absolute inset-x-0 top-[7px] hidden h-px bg-white/12 lg:block">
        <motion.div style={reduce ? undefined : { scaleX: linea }} className="absolute inset-0 origin-left bg-ns-cyan-light" />
      </div>
      {ETAPAS.map((etapa, index) => (
        <Etapa key={etapa.nombre} etapa={etapa} index={index} umbral={index / 3 + 0.02} avance={linea} reduce={reduce} />
      ))}
    </ol>
  );
}

function Etapa({
  etapa,
  index,
  umbral,
  avance,
  reduce,
}: {
  etapa: (typeof ETAPAS)[number];
  index: number;
  umbral: number;
  avance: MotionValue<number>;
  reduce: boolean;
}) {
  const [llego, setLlego] = useState(false);
  useMotionValueEvent(avance, "change", (valor) => setLlego(valor >= umbral));
  const encendido = reduce || llego;
  return (
    <li className="relative">
      <span aria-hidden className="relative block size-[15px] rounded-full border border-white/30 bg-ns-ink">
        <motion.span
          initial={false}
          animate={{ opacity: encendido ? 1 : 0, scale: encendido ? 1 : 0.3 }}
          transition={{ type: "spring", duration: 0.55, bounce: 0.45 }}
          className="absolute -inset-px rounded-full bg-ns-cyan shadow-[0_0_0_6px_rgb(34_179_230/0.18)]"
        />
      </span>
      <Reveal delay={index * 0.08}>
        <p className="mt-7 font-mono text-[12px] uppercase tracking-[0.18em] text-ns-cyan-light">
          0{index + 1} · {etapa.nombre}
        </p>
        <h3 className="mt-3 font-display text-[clamp(1.7rem,2.4vw,2.2rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-white">{etapa.titulo}</h3>
        <p className="mt-4 max-w-[40ch] text-[16px] leading-relaxed text-white/70">{etapa.texto}</p>
        <ul className="mt-6 border-t border-white/12">
          {etapa.entregas.map((entrega) => (
            <li key={entrega} className="border-b border-white/12 py-2.5 text-[14.5px] text-white/85">
              {entrega}
            </li>
          ))}
        </ul>
      </Reveal>
    </li>
  );
}

/** 04 · Cómo trabajamos: no es una suscripción, es una implementación. */
export function NodoImplementacion() {
  return (
    <section id="como-trabajamos" aria-labelledby="como-titulo" tabIndex={-1} className="relative overflow-hidden bg-ns-ink text-white outline-none">
      <div className="mx-auto max-w-[1360px] px-5 py-[clamp(6rem,12vw,10rem)] sm:px-8">
        <Rotulo numero="04" tono="oscuro">
          Cómo trabajamos
        </Rotulo>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <Titular
            id="como-titulo"
            lineas={["No es una suscripción.", <span key="2" className="text-ns-cyan-light">Es una implementación.</span>]}
            className="font-display text-[clamp(2.5rem,6vw,5.9rem)] font-extrabold leading-[0.96] tracking-[-0.05em] lg:col-span-9"
          />
          <Reveal className="lg:col-span-3" delay={0.15}>
            <p className="text-[16.5px] leading-relaxed text-white/72">
              No vendemos un acceso para que el centro se arregle solo. Nos sentamos con el equipo, dejamos el sistema andando y nos
              quedamos para mantenerlo.
            </p>
          </Reveal>
        </div>

        <Etapas />

        <div className="mt-24 grid gap-12 border-t border-white/12 pt-14 lg:mt-32 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <p className="font-display text-[clamp(4.5rem,9vw,8.5rem)] font-extrabold leading-[0.85] tracking-[-0.06em] text-white tabular-nums">
              8–12
            </p>
            <p className="mt-4 max-w-[28ch] text-[17px] leading-snug text-white/75">semanas, del kickoff al centro funcionando con sus pacientes.</p>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.3rem)] font-bold leading-[1.1] tracking-[-0.035em]">Cada uno carga lo suyo.</h3>
              <p className="mt-3 max-w-[48ch] text-[16px] leading-relaxed text-white/70">
                Después del alta, el centro es autónomo: no depende de nosotros para sumar un profesional o cambiar un horario.
              </p>
            </Reveal>
            <ol className="relative mt-10">
              <span aria-hidden className="absolute bottom-6 left-[5px] top-6 w-px bg-white/15" />
              {CASCADA.map((paso, index) => (
                <Reveal as="li" key={paso.quien} delay={index * 0.1} className="relative grid gap-1 py-5 pl-10 sm:grid-cols-[14rem_1fr] sm:gap-8">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute left-0 top-[1.62rem] size-[11px] rounded-full",
                      index === CASCADA.length - 1 ? "bg-ns-cyan" : "border border-white/40 bg-ns-ink",
                    )}
                  />
                  <p className="text-[16px] font-semibold text-white">{paso.quien}</p>
                  <p className="text-[15.5px] leading-relaxed text-white/70">{paso.texto}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

