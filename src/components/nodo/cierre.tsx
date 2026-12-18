"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { Reveal, Titular, useMovimientoReducido } from "@/components/portal/motion";
import Magnet from "@/components/portal/react-bits/Magnet";
import { CONTACTO, DEMO_CENTRO, EXTERNO, emailHref, kickoffHref } from "./datos";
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
        className="pointer-events-none absolute -bottom-[4%] -right-[8%] -z-10 h-[44%] overflow-visible opacity-[0.16] sm:-bottom-[12%] sm:-right-[22%] sm:h-[100%] lg:-right-[10vw] lg:h-[112%]"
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
                {...EXTERNO}
                className="group inline-flex h-[60px] items-center gap-3 rounded-full bg-white pl-8 pr-7 text-[17px] font-semibold text-ns-ink shadow-[0_24px_48px_-22px_rgb(7_15_34/0.6)] transition-[background-color,transform] duration-200 hover:bg-ns-ice active:scale-[0.97]"
              >
                Coordinar un kickoff
                <span className="sr-only"> (por WhatsApp, se abre en otra pestaña)</span>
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
            <a href={emailHref} className="mt-1 block w-fit text-white underline decoration-white/40 underline-offset-4 hover:decoration-white sm:mt-0 sm:inline">
              {CONTACTO.email}
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
