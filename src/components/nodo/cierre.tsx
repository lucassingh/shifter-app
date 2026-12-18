"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { Reveal, Titular, useMovimientoReducido, useScrollToSection } from "@/components/portal/motion";
import Magnet from "@/components/portal/react-bits/Magnet";
import { CONTACTO, DEMO_CENTRO, SECCIONES, kickoffHref } from "./datos";
import { ARCO, NODO, TRAZO } from "./marca";

/** CTA final: el arco gigante de fondo se dibuja al llegar. */
export function NodoCierre() {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const trazo = useTransform(scrollYProgress, [0.1, 0.85], [0, 1]);
  const nodo = useTransform(scrollYProgress, [0.8, 0.95], [0, 1]);

  return (
    <section ref={ref} aria-labelledby="cierre-titulo" className="relative isolate overflow-hidden bg-ns-blue text-white">
      <svg
        viewBox="0 0 64 64"
        aria-hidden
        className="pointer-events-none absolute -bottom-[12%] -right-[38%] -z-10 h-[78%] overflow-visible opacity-[0.16] sm:-right-[22%] sm:h-[100%] lg:-right-[10vw] lg:h-[112%]"
      >
        <motion.path d={ARCO} fill="none" stroke="#ffffff" strokeWidth={TRAZO} strokeLinecap="round" style={reduce ? undefined : { pathLength: trazo }} />
        <motion.circle
          cx={NODO.cx}
          cy={NODO.cy}
          r={NODO.r}
          fill="#6FD0F5"
          style={reduce ? undefined : { scale: nodo }}
        />
      </svg>

      <div className="mx-auto max-w-[1360px] px-5 py-[clamp(7rem,14vw,12rem)] sm:px-8">
        <Titular
          id="cierre-titulo"
          lineas={["Sumá tu centro", "a Nodo Salud."]}
          className="font-display text-[clamp(3rem,9vw,8.75rem)] font-extrabold leading-[0.9] tracking-[-0.055em]"
        />
        <Reveal delay={0.15}>
          <p className="mt-8 max-w-[50ch] text-[clamp(1.05rem,1.35vw,1.25rem)] leading-relaxed text-white/85">
            Empezamos con un kickoff de una hora: conocemos el centro, te mostramos el sistema funcionando y armamos juntos la propuesta.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Magnet padding={70} magnetStrength={3} maxOffset={12} disabled={reduce}>
              <a
                href={kickoffHref}
                className="group inline-flex h-[60px] items-center gap-3 rounded-full bg-white pl-8 pr-7 text-[17px] font-semibold text-ns-ink shadow-[0_24px_48px_-22px_rgb(7_15_34/0.6)] transition-[background-color,transform] duration-200 hover:bg-ns-ice active:scale-[0.97]"
              >
                Coordinar un kickoff
                <ArrowUpRight aria-hidden className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnet>
            <Link href={DEMO_CENTRO} className="group inline-flex items-center gap-2 py-2 text-[16px] font-semibold text-white">
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:0%_1.5px] group-hover:bg-right-bottom">
                Ver un centro funcionando
              </span>
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>
          <p className="mt-12 font-mono text-[13px] text-white/80">
            O escribinos a{" "}
            <a href={`mailto:${CONTACTO.email}`} className="text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
              {CONTACTO.email}
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/** Footer de la landing, en carbón. */
export function NodoFooter() {
  const ir = useScrollToSection();
  return (
    <footer className="relative overflow-hidden bg-carbon text-carbon-text">
      <div className="mx-auto max-w-[1360px] px-5 pb-10 pt-20 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/nodo-salud-reverso.svg" alt="Nodo Salud" width={618} height={108} className="h-9 w-auto" />
            <p className="mt-6 max-w-[34ch] text-[15.5px] leading-relaxed text-carbon-muted">
              El sistema que ordena la agenda de todo el centro. Cada turno, en su lugar.
            </p>
          </div>
          <nav aria-label="Secciones de la página" className="lg:col-span-3">
            <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-carbon-muted">Producto</p>
            <ul className="mt-5 space-y-2.5 text-[15px]">
              {SECCIONES.map((seccion) => (
                <li key={seccion.id}>
                  <a href={`#${seccion.id}`} className="transition-colors hover:text-white">
                    {seccion.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-4">
            <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-carbon-muted">Contacto</p>
            <ul className="mt-5 space-y-2.5 text-[15px]">
              <li>
                <a href={`mailto:${CONTACTO.email}`} className="transition-colors hover:text-white">
                  {CONTACTO.email}
                </a>
              </li>
              <li>
                <Link href={DEMO_CENTRO} className="transition-colors hover:text-white">
                  Ver un centro funcionando
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Ingresar al panel
                </Link>
              </li>
              <li className="text-carbon-muted">Córdoba, Argentina</li>
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-carbon-line pt-6 text-[13.5px] text-carbon-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Nodo Salud. Datos de salud resguardados según la Ley 25.326.</p>
          <button
            type="button"
            onClick={() => ir("inicio")}
            className="inline-flex items-center gap-2 self-start rounded-full py-1 transition-colors hover:text-white sm:self-auto"
          >
            Volver arriba
            <ArrowUp aria-hidden className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
