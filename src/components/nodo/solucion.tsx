"use client";

import { Check, MessageCircle } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { EASE, Reveal, Titular, useMovimientoReducido } from "@/components/portal/motion";
import { cn } from "@/lib/utils";
import { PASOS } from "./datos";
import { GuiaScroll } from "./guia-scroll";
import { ARCO, NODO, RECORRIDO, Rotulo, TRAZO } from "./marca";

/** Lo que el paciente ve en cada paso, dentro de la puerta del arco. */
function Pantalla({ paso }: { paso: number }) {
  if (paso === 0)
    return (
      <div className="space-y-[0.6em] leading-snug">
        <p className="ml-auto w-fit max-w-[90%] rounded-[1.1em] rounded-br-[0.35em] bg-ns-blue px-[0.85em] py-[0.55em] text-white">Hola, ¿tienen turno con dermatología?</p>
        <div className="w-fit max-w-[94%] rounded-[1.1em] rounded-bl-[0.35em] bg-white px-[0.85em] py-[0.55em] text-ns-ink shadow-sm">
          <p>Sí. Sacalo acá, sin esperar:</p>
          <p className="mt-[0.3em] font-mono text-[0.88em] text-ns-blue">tucentro.com.ar/turnos</p>
        </div>
        <p className="flex items-center gap-[0.4em] pt-[0.2em] font-mono text-[0.84em] text-ns-ink/55">
          <MessageCircle aria-hidden className="size-[1em]" /> 23:47 · respuesta automática
        </p>
      </div>
    );
  if (paso === 1)
    return (
      <div>
        <p className="font-mono text-[0.84em] uppercase tracking-[0.14em] text-ns-ink/55">Dermatología</p>
        <p className="mt-[0.25em] font-semibold text-ns-ink">Dra. Herrera</p>
        <p className="mt-[0.1em] text-ns-ink/60">Lunes 21 de diciembre</p>
        <div className="mt-[0.8em] grid grid-cols-3 gap-[0.4em] font-mono text-[0.88em]">
          {["09:30", "10:00", "10:30", "11:00", "11:30", "12:00"].map((hora) => (
            <span
              key={hora}
              className={cn(
                "rounded-[0.45em] border py-[0.3em] text-center",
                hora === "10:30" ? "border-ns-blue bg-ns-blue text-white" : "border-ns-ink/12 bg-white text-ns-ink/70",
              )}
            >
              {hora}
            </span>
          ))}
        </div>
        <p className="mt-[0.8em] flex items-center gap-[0.4em] text-[0.92em] text-ns-ink/70">
          <Check aria-hidden className="size-[1.15em] text-ns-blue" strokeWidth={2.6} /> Swiss Medical, cubierta
        </p>
      </div>
    );
  return (
    <div>
      <span className="grid size-[2.8em] place-items-center rounded-full bg-ns-cyan text-white">
        <Check aria-hidden className="size-[1.6em]" strokeWidth={2.8} />
      </span>
      <p className="mt-[0.8em] font-display text-[1.36em] font-extrabold leading-tight tracking-[-0.03em] text-ns-ink">Turno confirmado</p>
      <p className="mt-[0.25em] text-ns-ink/65">Lunes 21 · 10:30 · Consultorio 4</p>
      <div className="mt-[0.8em] border-t border-ns-ink/10 pt-[0.8em] text-[0.92em] leading-snug text-ns-ink/60">Te recordamos el turno un día antes, por WhatsApp.</div>
    </div>
  );
}

/** La puerta abierta (el hueco del arco), para las ondas del fondo. */
const PUERTA = "M18.75 57V29a13.25 13.25 0 0 1 26.5 0V57";

/**
 * Fondo vivo de la escena: la forma de la puerta se repite hacia afuera como
 * ondas, sobre un brillo que se mueve despacio. Es CSS puro; con "reducir
 * movimiento" las animaciones terminan al instante y el fondo queda quieto.
 */
function Ondas() {
  return (
    <div aria-hidden className="pointer-events-none absolute -inset-[45%] -z-10">
      <div className="absolute inset-[22%] rounded-full bg-[radial-gradient(closest-side,rgb(127_166_255/0.28),rgb(111_208_245/0.12)_55%,transparent)] blur-2xl motion-safe:animate-[nodo-deriva_14s_ease-in-out_infinite_alternate]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgb(11_26_58/0.13)_1px,transparent_1.2px)] bg-[length:22px_22px] [mask-image:radial-gradient(closest-side,black_30%,transparent)]" />
      <svg viewBox="-32 -32 128 128" className="absolute inset-0 size-full overflow-visible">
        {[0, 1, 2, 3].map((index) => (
          <path
            key={index}
            d={PUERTA}
            fill="none"
            stroke="#1F4FD6"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className="opacity-0 motion-safe:animate-[nodo-onda_8s_cubic-bezier(0.23,1,0.32,1)_infinite]"
            style={{ transformBox: "view-box", transformOrigin: "32px 43px", animationDelay: `${index * 2}s` }}
          />
        ))}
      </svg>
    </div>
  );
}

/** Puntos del recorrido donde cae cada paso (en el largo del trazo, de 0 a 1). */
const PARADAS = [0.17, 0.55];
/** Largo del arco visible y del recorrido completo, en unidades de la grilla de 64. */
const LARGO_ARCO = 24 + Math.PI * 18 + 3;
const LARGO_TOTAL = LARGO_ARCO + 15.5;

/**
 * El arco del isotipo a escala de pantalla. Al bajar se dibuja y el nodo lo
 * recorre: abajo a la izquierda el paciente escribe, arriba reserva, y al
 * caer en su lugar el turno queda confirmado. Dentro de la puerta se ve lo
 * que el paciente tiene en pantalla en cada paso.
 */
function Escena({ avance, paso }: { avance: number; paso: number }) {
  // El trazo invisible del recorrido, para ubicar el nodo sobre él.
  const [camino, setCamino] = useState<SVGPathElement | null>(null);
  const distancia = avance * LARGO_TOTAL;
  const punto = camino?.getPointAtLength(distancia) ?? { x: 14, y: 53 };
  const dibujado = Math.min(1, distancia / LARGO_ARCO);
  const enSuLugar = avance >= 0.995;

  return (
    <div className="@container relative isolate mx-auto aspect-square w-[min(100cqw,100cqh,800px)]">
      <Ondas />
      <svg viewBox="0 0 64 64" aria-hidden className="absolute inset-0 size-full overflow-visible">
        <path ref={setCamino} d={RECORRIDO} fill="none" stroke="none" />
        <path d={ARCO} fill="none" stroke="rgb(11 26 58 / 0.07)" strokeWidth={TRAZO} strokeLinecap="round" />
        <path d={ARCO} fill="none" stroke="#1F4FD6" strokeWidth={TRAZO} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - dibujado} />
        {PARADAS.map((parada, index) => {
          const p = camino?.getPointAtLength(parada * LARGO_TOTAL);
          if (!p) return null;
          return <circle key={index} cx={p.x} cy={p.y} r={1.35} fill={avance >= parada ? "#ffffff" : "rgb(11 26 58 / 0.22)"} />;
        })}
        {enSuLugar && (
          <motion.circle
            cx={NODO.cx}
            cy={NODO.cy}
            r={NODO.r}
            fill="none"
            stroke="#22B3E6"
            strokeWidth={0.8}
            initial={{ scale: 1, opacity: 0.9 }}
            animate={{ scale: 2.4, opacity: 0 }}
            transition={{ duration: 1.4, ease: EASE, repeat: Infinity, repeatDelay: 0.6 }}
          />
        )}
        <circle cx={punto.x} cy={punto.y} r={NODO.r} fill="#22B3E6" />
      </svg>

      {/* Dentro de la puerta: lo que ve el paciente. */}
      <div className="absolute flex items-end" style={{ left: "31.5%", top: "33%", width: "37%", height: "47%" }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={paso}
            initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
            transition={{ duration: 0.5, ease: EASE }}
            style={{ fontSize: "clamp(8.5px, 2.4cqw, 16px)" }}
            className="w-full rounded-[1.2em] border border-ns-ink/8 bg-[#f5f8fc] p-[1.1em] shadow-[0_24px_50px_-30px_rgb(11_26_58/0.5)]"
          >
            <Pantalla paso={paso} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function PasoTexto({ paso, className }: { paso: number; className?: string }) {
  const dato = PASOS[paso];
  return (
    <div className={className}>
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-ns-blue">{dato.estado}</p>
      <h3 className="mt-3 font-display text-[clamp(2rem,3.7vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-ns-ink">{dato.titulo}</h3>
      <p className="mt-4 max-w-[40ch] text-[16.5px] leading-relaxed text-ns-ink/70">{dato.texto}</p>
    </div>
  );
}

/** 02 · La solución: el recorrido de un turno, del WhatsApp a la consulta. */
export function NodoSolucion() {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const suave = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.35 });
  const tramo = useTransform(suave, [0.03, 0.78], [0, 1], { clamp: true });
  const [avance, setAvance] = useState(0);
  useMotionValueEvent(tramo, "change", setAvance);

  const avanceReal = reduce ? 1 : avance;
  const paso = avanceReal >= 0.9 ? 2 : avanceReal >= 0.36 ? 1 : 0;

  return (
    <section id="solucion" aria-labelledby="solucion-titulo" tabIndex={-1} className="relative bg-white outline-none">
      <div className="mx-auto max-w-[1360px] px-5 pt-[clamp(6rem,12vw,10rem)] sm:px-8">
        <Rotulo numero="02">La solución</Rotulo>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <Titular
            id="solucion-titulo"
            lineas={["Del WhatsApp a la consulta,", "en un solo recorrido."]}
            className="font-display text-[clamp(2.6rem,6.4vw,6.25rem)] font-extrabold leading-[0.94] tracking-[-0.05em] text-ns-ink lg:col-span-9"
          />
          <Reveal className="lg:col-span-3" delay={0.15}>
            <p className="text-[16.5px] leading-relaxed text-ns-ink/70">
              El paciente sigue escribiendo al mismo número. Lo que cambia es todo lo que pasa después.
            </p>
          </Reveal>
        </div>
      </div>

      {reduce ? (
        <div className="mx-auto grid max-w-[1360px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
          <div className="grid h-[420px] place-items-center [container-type:size]">
            <Escena avance={1} paso={2} />
          </div>
          <ol className="space-y-12">
            {PASOS.map((_, index) => (
              <li key={index}>
                <PasoTexto paso={index} />
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div ref={ref} className="relative h-[300vh]">
          <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
            <div className="mx-auto grid h-full w-full max-w-[1360px] grid-cols-[minmax(0,1fr)] grid-rows-[1fr_auto] items-center gap-6 px-5 py-[max(4.5rem,7vh)] sm:px-8 lg:grid-cols-12 lg:grid-rows-1 lg:gap-10">
              <div className="order-2 lg:order-1 lg:col-span-5">
                <div className="mb-8 flex items-center gap-3" aria-hidden>
                  {PASOS.map((_, index) => (
                    <span key={index} className="relative h-[3px] w-14 overflow-hidden rounded-full bg-ns-ink/10">
                      <motion.span
                        className="absolute inset-0 origin-left rounded-full bg-ns-blue"
                        initial={false}
                        animate={{ scaleX: paso >= index ? 1 : 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                      />
                    </span>
                  ))}
                  <span className="ml-1 font-mono text-[12px] text-ns-ink/55 tabular-nums">0{paso + 1} / 03</span>
                </div>
                <div className="grid" aria-hidden>
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={paso}
                      className="[grid-area:1/1]"
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -18 }}
                      transition={{ duration: 0.55, ease: EASE }}
                    >
                      <PasoTexto paso={paso} />
                    </motion.div>
                  </AnimatePresence>
                </div>
                {/* Para lectores de pantalla, los tres pasos completos. */}
                <ol className="sr-only">
                  {PASOS.map((dato) => (
                    <li key={dato.titulo}>
                      {dato.titulo}. {dato.texto}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="order-1 grid h-full min-h-0 place-items-center [container-type:size] lg:order-2 lg:col-span-7">
                <Escena avance={avanceReal} paso={paso} />
              </div>
            </div>
            <GuiaScroll progreso={scrollYProgress} fin={0.8} className="absolute inset-x-0 bottom-[max(1rem,2.5vh)] mx-auto max-w-[1360px] px-5 sm:px-8">
              Bajá para seguir el turno
            </GuiaScroll>
          </div>
        </div>
      )}
    </section>
  );
}
