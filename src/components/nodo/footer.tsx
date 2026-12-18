"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useMovimientoReducido, useScrollToSection } from "@/components/portal/motion";
import { EXTERNO, SECCIONES, TERMINOS, emailHref, kickoffHref } from "./datos";
import { ARCO, NODO, TRAZO } from "./marca";

/** Subrayado que se desliza de izquierda a derecha al pasar el mouse. */
const SUBRAYADO =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size,color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[length:100%_1px] hover:text-white";

function Columna({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-carbon-muted">{titulo}</p>
      <ul className="mt-5 space-y-3 text-[15px] text-carbon-text">{children}</ul>
    </div>
  );
}

/**
 * La marca a todo el ancho, apoyada sobre la línea del pie: sube a medida que
 * se llega al final y una luz azul sigue al puntero sobre las letras.
 */
function MarcaGigante() {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLDivElement>(null);
  const letras = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["62%", "0%"]);

  const mover = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse" || !letras.current) return;
    const caja = letras.current.getBoundingClientRect();
    letras.current.style.setProperty("--gx", `${event.clientX - caja.left}px`);
    letras.current.style.setProperty("--gy", `${event.clientY - caja.top}px`);
  };
  const soltar = () => {
    letras.current?.style.removeProperty("--gx");
    letras.current?.style.removeProperty("--gy");
  };

  return (
    <div ref={ref} onPointerMove={mover} onPointerLeave={soltar} aria-hidden className="group/marca relative mt-20 overflow-hidden lg:mt-24">
      <motion.div
        style={reduce ? undefined : { y }}
        className="mx-auto flex max-w-[1360px] select-none items-end gap-[0.07em] px-5 pt-[0.08em] font-display text-[16.4vw] font-extrabold leading-[0.78] tracking-[-0.055em] sm:px-8 min-[1440px]:text-[14.6rem]"
      >
        <svg viewBox="0 0 64 64" className="mb-[0.015em] h-[0.84em] w-auto shrink-0 overflow-visible">
          <path
            d={ARCO}
            fill="none"
            strokeWidth={TRAZO}
            strokeLinecap="round"
            className="stroke-carbon-line transition-[stroke] duration-700 group-hover/marca:stroke-ns-blue"
          />
          <circle cx={NODO.cx} cy={NODO.cy} r={NODO.r} fill="#22B3E6" />
        </svg>
        <span ref={letras} className="nodo-marca-luz pb-[0.02em]">
          nodo<span className="font-medium">salud</span>
        </span>
      </motion.div>
    </div>
  );
}

/** Footer de la landing, en carbón: el kickoff, el mapa del sitio, la marca y el pie legal. */
export function NodoFooter() {
  const ir = useScrollToSection();

  return (
    <footer className="relative isolate overflow-hidden bg-carbon text-carbon-text">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-[20%] -top-[30%] -z-10 size-[70vw] rounded-full bg-[radial-gradient(closest-side,rgb(31_79_214/0.16),transparent)]"
      />

      <div className="mx-auto max-w-[1360px] px-5 pt-20 sm:px-8 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Card de vidrio: el panel en modo noche y el kickoff. */}
          <div className="lg:col-span-5">
            <div className="group relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-sm sm:p-6">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10">
                <Image
                  src="/producto/panel-agenda-noche.webp"
                  alt="La agenda del panel en modo noche"
                  fill
                  sizes="(min-width: 1024px) 520px, 100vw"
                  className="object-cover object-left-top transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]"
                />
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(20_22_25/0.75))]" />
              </div>
              <p className="mt-6 font-display text-[1.65rem] font-extrabold leading-tight tracking-[-0.035em] text-white">¿Lo vemos con tu centro?</p>
              <p className="mt-2 max-w-[40ch] text-[15px] leading-relaxed text-carbon-muted">
                En un kickoff de una hora te mostramos el sistema funcionando y armamos juntos la propuesta.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href={kickoffHref}
                  {...EXTERNO}
                  className="group/boton inline-flex h-12 items-center gap-2.5 rounded-full bg-white pl-6 pr-5 text-[15px] font-semibold text-carbon transition-[background-color,transform] duration-200 hover:bg-ns-ice active:scale-[0.97]"
                >
                  Coordinar un kickoff
                  <span className="sr-only"> (por WhatsApp, se abre en otra pestaña)</span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 transition-transform duration-300 group-hover/boton:-translate-y-0.5 group-hover/boton:translate-x-0.5"
                  />
                </a>
                <a href={emailHref} className={`text-[14.5px] text-carbon-text ${SUBRAYADO}`}>
                  O escribinos un mail
                </a>
              </div>
            </div>
          </div>

          {/* El mapa del sitio. */}
          <div className="grid gap-x-10 gap-y-12 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:col-span-7 lg:pl-10">
            <nav aria-label="Secciones de la página">
              <Columna titulo="Producto">
                {SECCIONES.map((seccion) => (
                  <li key={seccion.id}>
                    <a href={`#${seccion.id}`} className={SUBRAYADO}>
                      {seccion.label}
                    </a>
                  </li>
                ))}
              </Columna>
            </nav>
            <Columna titulo="Contacto">
              <li>
                <a href={kickoffHref} {...EXTERNO} className={SUBRAYADO}>
                  WhatsApp
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </li>
              <li>
                <a href={emailHref} className={SUBRAYADO}>
                  Email
                </a>
              </li>
            </Columna>
          </div>
        </div>
      </div>

      <MarcaGigante />

      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        {/* El pie: la ley, los términos y volver arriba. La marca queda apoyada a unos 15 px de la línea. */}
        <div className="mt-2.5 flex flex-col gap-4 border-t border-carbon-line py-7 text-[13px] text-carbon-muted md:flex-row md:items-center md:justify-between">
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© 2026 Nodo Salud · Datos de salud resguardados según la Ley 25.326</span>
            <Link href={TERMINOS} className={SUBRAYADO}>
              Términos y condiciones
            </Link>
          </p>
          <button
            type="button"
            onClick={() => ir("inicio")}
            className="group/arriba inline-flex w-fit items-center gap-2 rounded-full py-1 transition-colors hover:text-white"
          >
            Volver arriba
            <ArrowUp aria-hidden className="size-4 transition-transform duration-300 group-hover/arriba:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
