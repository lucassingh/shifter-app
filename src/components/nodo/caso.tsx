"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { EASE, Reveal, Titular, useMovimientoReducido } from "@/components/portal/motion";
import { cn } from "@/lib/utils";
import { CASO_CAMBIOS, CASO_CENTRO, CASO_RESULTADOS, DEMO_CENTRO, EXTERNO, RECTA } from "./datos";
import { MarcoNavegador } from "./marca";

/**
 * Esta sección es la única con la marca de La Recta: fondo blanco, sus verdes,
 * Fraunces suave en los títulos y Figtree en el resto. Las cifras van en Figtree.
 */
const FRAUNCES = "font-(family-name:--font-fraunces) font-semibold [font-variation-settings:'SOFT'_100] tracking-[-0.02em]";

const COLORES = {
  "--recta-verde": RECTA.verde,
  "--recta-menta": RECTA.menta,
  "--recta-tinta": RECTA.tinta,
  "--recta-gris": RECTA.gris,
  "--recta-tint": RECTA.tint,
} as React.CSSProperties;

/** Las líneas finas de la sección: el verde de la marca, muy suave. */
const LINEA = "border-(--recta-verde)/15";

/** El pulso del isotipo de La Recta (grilla de 64). */
const PULSO_A = "M4 48H9C14 48 15 30 22 30S30 48 33 48";
const PULSO_B = "M33 48C36 48 37 35 43 35S50 48 53 48H60";

const VISTA = { once: true, margin: "-12% 0px" } as const;

/** El isotipo gigante de fondo, muy claro: el pulso se dibuja a medida que entra la sección. */
function Pulso({ seccion }: { seccion: React.RefObject<HTMLElement | null> }) {
  const reduce = useMovimientoReducido();
  const { scrollYProgress } = useScroll({ target: seccion, offset: ["start 0.9", "start -0.1"] });
  const trazoA = useTransform(scrollYProgress, [0, 0.5], [0, 1]);
  const puntoA = useTransform(scrollYProgress, [0.42, 0.56], [0, 1]);
  const trazoB = useTransform(scrollYProgress, [0.45, 0.92], [0, 1]);
  const puntoB = useTransform(scrollYProgress, [0.86, 1], [0, 1]);

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className="pointer-events-none absolute -right-[24%] top-[1%] -z-10 w-[88vw] overflow-visible opacity-[0.09] sm:-right-[14%] sm:w-[64vw] lg:-right-[6%] lg:-top-[1%] lg:w-[min(46vw,720px)]"
    >
      <g fill="none" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <motion.path d={PULSO_A} stroke={RECTA.verde} style={reduce ? undefined : { pathLength: trazoA }} />
        <motion.path d={PULSO_B} stroke={RECTA.menta} style={reduce ? undefined : { pathLength: trazoB }} />
      </g>
      <motion.circle cx={22} cy={17.5} r={7} fill={RECTA.verde} style={reduce ? undefined : { scale: puntoA }} />
      <motion.circle cx={43} cy={24} r={6} fill={RECTA.menta} style={reduce ? undefined : { scale: puntoB }} />
    </svg>
  );
}

/** Una barra de la comparación de tiempos: anclada a la izquierda, con el extremo redondeado. */
function Barra({ etiqueta, valor, proporcion, destacada, delay }: { etiqueta: string; valor: string; proporcion: number; destacada?: boolean; delay: number }) {
  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[14px]">
        <span>{etiqueta}</span>
        <span className={cn("font-semibold", destacada && "text-(--recta-tinta)")}>{valor}</span>
      </p>
      <div className="mt-2 h-2.5">
        <motion.div
          className={cn("h-full origin-left rounded-r-[4px]", destacada ? "bg-(--recta-verde)" : "bg-(--recta-gris)/25")}
          style={{ width: `max(${proporcion * 100}%, 10px)` }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={VISTA}
          transition={{ duration: 1.1, ease: EASE, delay }}
        />
      </div>
    </div>
  );
}

/** Tarjeta de un indicador: nombre, valor y qué significa. */
function Indicador({
  nombre,
  valor,
  icono,
  children,
  className,
  delay = 0,
  principal,
}: {
  nombre: string;
  valor: string;
  icono?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** La cifra protagonista de la sección: más grande que las demás. */
  principal?: boolean;
}) {
  return (
    <Reveal as="li" delay={delay} className={cn("flex flex-col rounded-[1.5rem] border bg-(--recta-tint)/40 p-6 sm:p-7", LINEA, className)}>
      <p className="text-[14.5px] leading-snug">{nombre}</p>
      <p
        className={cn(
          "mt-4 flex items-start gap-2 font-semibold leading-none tracking-[-0.04em] text-(--recta-tinta)",
          principal ? "text-[clamp(4.5rem,11vw,10rem)] tracking-[-0.055em]" : "text-[clamp(2.75rem,4.2vw,3.9rem)]",
        )}
      >
        {valor}
        {icono}
      </p>
      <div className="mt-auto pt-6 text-[14.5px] leading-relaxed">{children}</div>
    </Reveal>
  );
}

/**
 * 04 · Caso de éxito: Consultorios Médicos La Recta. El fondo del producto se
 * abre como una tarjeta blanca con los verdes de La Recta: otra marca, otro centro.
 */
export function NodoCaso() {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.12"] });
  const lado = useTransform(scrollYProgress, [0, 1], [3.5, 0]);
  const radio = useTransform(scrollYProgress, [0, 1], [56, 0]);
  const recorte = useMotionTemplate`inset(0% ${lado}% 0% ${lado}% round ${radio}px ${radio}px 0px 0px)`;
  const { tiempo, concretados, efectividad, ausentismo } = CASO_RESULTADOS;

  return (
    <section
      ref={ref}
      id="caso"
      aria-labelledby="caso-titulo"
      tabIndex={-1}
      style={COLORES}
      className="relative bg-[linear-gradient(180deg,#f5f8fc_50%,var(--color-ns-ink)_50%)] outline-none"
    >
      <motion.div
        style={reduce ? undefined : { clipPath: recorte }}
        className="relative isolate overflow-hidden rounded-b-[clamp(1.75rem,4vw,3.5rem)] bg-white font-(family-name:--font-figtree) text-(--recta-gris)"
      >
        <div aria-hidden className="pointer-events-none absolute -right-[30%] -top-[20%] -z-10 size-[90vw] rounded-full bg-[radial-gradient(closest-side,rgb(44_196_160/0.13),transparent)] lg:size-[64vw]" />
        <Pulso seccion={ref} />

        <div className="mx-auto max-w-[1360px] px-5 pb-[clamp(6rem,11vw,9rem)] pt-[clamp(6rem,12vw,10rem)] sm:px-8">
          {/* Quién es: el centro, con su marca. */}
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
            <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em]">
              <span className="text-(--recta-verde)">04</span>
              <span aria-hidden className="h-px w-8 bg-(--recta-verde)/30" />
              Caso de éxito
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/centros/recta/logo.svg" alt="Consultorios Médicos La Recta" width={731} height={190} className="h-10 w-auto sm:h-12" />
          </div>

          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end">
            <Titular
              id="caso-titulo"
              lineas={[
                "De nueve WhatsApp",
                <span key="2" className="text-(--recta-verde)">
                  a una sola agenda.
                </span>,
              ]}
              holgura={0.2}
              className={cn(FRAUNCES, "text-[clamp(2.2rem,6.2vw,5.9rem)] leading-[1] text-(--recta-tinta) lg:col-span-8")}
            />
            <Reveal className="lg:col-span-4" delay={0.15}>
              <p className="max-w-[40ch] text-[16.5px] leading-relaxed">
                Consultorios Médicos La Recta es un centro multiespecialidad. Cada profesional daba turnos a su manera; hoy los 43 trabajan sobre la
                misma agenda, con la marca del centro.
              </p>
            </Reveal>
          </div>

          {/* El centro, en números del relevamiento. */}
          <dl className={cn("mt-14 grid grid-cols-2 border-y lg:mt-20 lg:grid-cols-4", LINEA)}>
            {CASO_CENTRO.map((dato, index) => (
              <Reveal
                key={dato.texto}
                delay={index * 0.07}
                className={cn(
                  "flex flex-col-reverse justify-end gap-3 py-8 lg:px-8 lg:py-10",
                  LINEA,
                  index % 2 === 0 ? "border-r pr-5" : "pl-5",
                  index < 2 && "max-lg:border-b",
                  "lg:border-r lg:pl-8 lg:first:pl-0 lg:last:border-r-0",
                )}
              >
                <dt className="text-[15px]">{dato.texto}</dt>
                <dd className="text-[clamp(3rem,6vw,5.5rem)] font-semibold leading-none tracking-[-0.045em] text-(--recta-tinta)">{dato.cifra}</dd>
              </Reveal>
            ))}
          </dl>

          {/* Su portal, y lo que cambió. */}
          <div className="mt-20 grid gap-14 lg:mt-28 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-6">
              <figure>
                <MarcoNavegador url="demo.nodosalud.com.ar/nodo-recta" className="border-(--recta-verde)/15 shadow-[0_50px_100px_-45px_rgb(10_58_48/0.4),0_14px_30px_-20px_rgb(10_58_48/0.2)]">
                  <div className="relative aspect-[16/10] bg-white">
                    <Image
                      src="/producto/portal-recta.webp"
                      alt="Portal de turnos de Consultorios Médicos La Recta, con su logo, sus colores y su tipografía"
                      fill
                      sizes="(min-width: 1024px) 640px, 100vw"
                      className="object-cover object-top"
                    />
                  </div>
                </MarcoNavegador>
                <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <span className="text-[14.5px]">Su portal de turnos, con la marca del centro.</span>
                  <a href={DEMO_CENTRO} {...EXTERNO} className="group inline-flex items-center gap-2 py-1 text-[15.5px] font-semibold text-(--recta-tinta)">
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:0%_1.5px] group-hover:bg-right-bottom">
                      Visitar el portal
                    </span>
                    <span className="sr-only"> de La Recta (se abre en otra pestaña)</span>
                    <ArrowUpRight aria-hidden className="size-4 text-(--recta-verde) transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </figcaption>
              </figure>
            </Reveal>

            <div className="lg:col-span-6 lg:pl-8">
              <Reveal>
                <h3 className={cn(FRAUNCES, "text-[clamp(1.75rem,2.6vw,2.4rem)] leading-[1.1] text-(--recta-tinta)")}>Lo que cambió en el centro.</h3>
              </Reveal>
              <div
                aria-hidden
                className={cn(
                  "mt-8 grid grid-cols-2 gap-x-6 border-b pb-3 text-[12px] font-medium uppercase tracking-[0.14em] sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.15fr)]",
                  LINEA,
                )}
              >
                <span className="hidden sm:block" />
                <span>Antes</span>
                <span className="text-(--recta-verde)">Con Nodo Salud</span>
              </div>
              <ul>
                {CASO_CAMBIOS.map((cambio, index) => (
                  <li
                    key={cambio.que}
                    className={cn(
                      "grid grid-cols-2 gap-x-6 gap-y-1.5 border-b py-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.15fr)] sm:items-baseline sm:py-[1.15rem]",
                      LINEA,
                    )}
                  >
                    <p className="col-span-2 text-[14px] sm:col-span-1 sm:text-[14.5px]">{cambio.que}</p>
                    <p className="text-[15.5px]">
                      <span className="sr-only">Antes: </span>
                      {/* La raya se dibuja sobre cada renglón, aunque el texto corte en dos. */}
                      <motion.span
                        className="bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat [background-position:0_58%] [box-decoration-break:clone]"
                        initial={{ backgroundSize: "0% 1px" }}
                        whileInView={{ backgroundSize: "100% 1px" }}
                        viewport={VISTA}
                        transition={{ duration: 0.7, ease: EASE, delay: 0.2 + index * 0.07 }}
                      >
                        {cambio.antes}
                      </motion.span>
                    </p>
                    <motion.p
                      className="text-[15.5px] font-semibold text-(--recta-tinta)"
                      initial={reduce ? false : { opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={VISTA}
                      transition={{ duration: 0.6, ease: EASE, delay: 0.45 + index * 0.07 }}
                    >
                      <span className="sr-only">Con Nodo Salud: </span>
                      {cambio.despues}
                    </motion.p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Los indicadores. */}
          <div className="mt-24 lg:mt-36">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <Titular
                as="h3"
                lineas={[
                  "Los primeros",
                  <span key="2" className="text-(--recta-verde)">
                    90 días.
                  </span>,
                ]}
                className={cn(FRAUNCES, "text-[clamp(2.4rem,5.2vw,5rem)] leading-[1] text-(--recta-tinta) lg:col-span-7")}
              />
              <Reveal className="lg:col-span-5" delay={0.15}>
                <p className="max-w-[42ch] text-[16.5px] leading-relaxed">
                  Menos espera para el paciente, más turnos que se concretan y menos ausentes. La dirección lo sigue todos los días desde el inicio
                  del panel.
                </p>
              </Reveal>
            </div>

            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
              <Indicador principal nombre="Tiempo para conseguir un turno" valor={tiempo.despuesTexto} className="sm:col-span-2 lg:col-span-6 lg:row-span-2 lg:p-9">
                <p>Desde el celular y a cualquier hora, sin esperar a que abra la secretaría.</p>
                <div className="mt-8 space-y-5">
                  <Barra etiqueta="Antes, la consulta del 23 de octubre" valor={`${tiempo.antesTexto}, y sin turno`} proporcion={1} delay={0.2} />
                  <Barra etiqueta="Con Nodo Salud" valor={tiempo.despuesTexto} proporcion={tiempo.despues / tiempo.antes} destacada delay={0.45} />
                </div>
              </Indicador>

              <Indicador
                nombre="Turnos concretados por mes"
                valor={concretados}
                icono={<ArrowUpRight aria-hidden className="mt-1 size-7 shrink-0 text-(--recta-verde)" strokeWidth={2.4} />}
                className="lg:col-span-3"
                delay={0.08}
              >
                Contra los tres meses anteriores al cambio.
              </Indicador>

              <Indicador nombre="Consultas que terminan en turno" valor={`${efectividad} %`} className="lg:col-span-3" delay={0.16}>
                <div className="h-2 overflow-hidden rounded-full bg-(--recta-verde)/12">
                  <motion.div
                    className="h-full origin-left rounded-full bg-(--recta-verde)"
                    style={{ width: `${efectividad}%` }}
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={VISTA}
                    transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
                  />
                </div>
                <p className="mt-4">La tasa de efectividad del WhatsApp del centro.</p>
              </Indicador>

              <Indicador
                nombre="Ausentismo"
                valor={ausentismo.variacion}
                icono={<ArrowDownRight aria-hidden className="mt-1 size-7 shrink-0 text-(--recta-verde)" strokeWidth={2.4} />}
                className="lg:col-span-3"
                delay={0.08}
              >
                De {ausentismo.antes} a {ausentismo.despues} de los turnos, con recordatorio y confirmación por WhatsApp.
              </Indicador>

              <Indicador nombre="Reservas fuera del horario de secretaría" valor="1 de 3" className="lg:col-span-3" delay={0.16}>
                <div aria-hidden className="flex gap-2">
                  {[0, 1, 2].map((punto) => (
                    <motion.span
                      key={punto}
                      className={cn("size-3 rounded-full", punto === 0 ? "bg-(--recta-verde)" : "border border-(--recta-gris)/45")}
                      initial={reduce ? false : { scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={VISTA}
                      transition={{ type: "spring", duration: 0.5, bounce: 0.4, delay: 0.3 + punto * 0.1 }}
                    />
                  ))}
                </div>
                <p className="mt-4">Llegan de noche o el fin de semana, y quedan confirmadas igual.</p>
              </Indicador>
            </ul>

            <p className="mt-6 text-[13px]">Valores proyectados para los primeros 90 días de uso, a partir del relevamiento del centro.</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
