"use client";

import { ArrowUpRight, Lock } from "lucide-react";
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { EASE, Titular, useMovimientoReducido } from "@/components/portal/motion";
import Magnet from "@/components/portal/react-bits/Magnet";
import { DEMO_CENTRO, kickoffHref } from "./datos";
import { useNodoLista } from "./intro";

/** El punto final del titular es el nodo de la marca, que late. */
function PuntoNodo() {
  return (
    <>
      <span aria-hidden className="relative ml-[0.05em] inline-block size-[0.15em] rounded-full bg-ns-cyan">
        <span className="absolute inset-0 rounded-full bg-ns-cyan motion-safe:animate-[nodo-late_2.6s_cubic-bezier(0.23,1,0.32,1)_infinite]" />
      </span>
      <span className="sr-only">.</span>
    </>
  );
}

/**
 * Hero de la landing: el titular de la marca a pantalla completa y, debajo, la
 * ventana del panel. La ventana arranca con la forma del arco del isotipo y
 * se abre a medida que se baja, hasta quedar derecha y a todo el ancho.
 */
export function NodoHero() {
  const lista = useNodoLista();
  const reduce = useMovimientoReducido();
  const ventana = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ventana, offset: ["start end", "start 0.14"] });
  const curva = useTransform(scrollYProgress, [0, 1], [50, 1.3]);
  const alto = useTransform(scrollYProgress, [0, 1], [76, 2]);
  const radio = useMotionTemplate`${curva}% ${curva}% 14px 14px / ${alto}% ${alto}% 14px 14px`;
  const giro = useTransform(scrollYProgress, [0, 1], [26, 0]);
  const escala = useTransform(scrollYProgress, [0, 1], [0.74, 1]);
  const foto = useTransform(scrollYProgress, [0, 1], [1.16, 1]);
  const barra = useTransform(scrollYProgress, [0.55, 0.95], [0, 1]);

  return (
    <section id="inicio" aria-labelledby="inicio-titulo" tabIndex={-1} className="relative isolate outline-none overflow-clip bg-[linear-gradient(180deg,#ffffff_0%,#f5f8fc_42%,#e8effe_100%)]">
      {/* La grilla fina del panel, de fondo. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_26_58/0.055)_1px,transparent_1px)] bg-[length:calc(100%/6)_100%] [mask-image:linear-gradient(180deg,transparent,black_18%,black_70%,transparent)] lg:bg-[length:calc(100%/12)_100%]"
      />
      <div aria-hidden className="pointer-events-none absolute -right-[18vw] -top-[22vw] -z-10 size-[62vw] rounded-full bg-[radial-gradient(closest-side,rgb(34_179_230/0.16),transparent)]" />

      <motion.div
        initial={false}
        animate={{ scale: lista ? 1 : 1.1 }}
        transition={{ duration: 1.6, ease: EASE }}
        style={{ transformOrigin: "50% 42%" }}
        className="mx-auto flex min-h-[100svh] max-w-[1360px] flex-col px-5 pb-8 pt-28 sm:px-8 sm:pb-10 sm:pt-32"
      >
        <motion.div
          initial={false}
          animate={{ opacity: lista ? 1 : 0, y: lista ? 0 : 12 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
          className="flex items-center justify-between gap-6 font-mono text-[11.5px] uppercase tracking-[0.2em] text-ns-ink/60 sm:text-[12px]"
        >
          <p>Turnos y gestión para centros de salud</p>
          <p className="hidden sm:block">Córdoba, Argentina</p>
        </motion.div>

        <div className="mt-auto pt-16">
          <Titular
            as="h1"
            id="inicio-titulo"
            activo={lista}
            delay={0.05}
            lineas={[
              "Cada turno,",
              <span key="2" className="block sm:pl-[0.9em] lg:pl-[1.6em]">
                en su lugar
                <PuntoNodo />
              </span>,
            ]}
            className="font-display text-[clamp(3.3rem,11.4vw,11.75rem)] font-extrabold leading-[0.86] tracking-[-0.058em] text-ns-ink"
          />

          <motion.div
            initial={false}
            animate={{ opacity: lista ? 1 : 0, y: lista ? 0 : 18 }}
            transition={{ duration: 1, ease: EASE, delay: 0.45 }}
            className="mt-10 grid gap-8 sm:mt-12 lg:grid-cols-12 lg:items-end"
          >
            <p className="max-w-[46ch] text-[clamp(1.05rem,1.3vw,1.22rem)] leading-[1.6] text-ns-ink/72 lg:col-span-5">
              El sistema que ordena la agenda de todo el centro: el paciente saca su turno solo, desde el celular, y la secretaría deja de
              responder WhatsApp de a uno.
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4 lg:col-span-7 lg:justify-self-end">
              <Magnet padding={70} magnetStrength={3} maxOffset={12} disabled={reduce}>
                <a
                  href={kickoffHref}
                  className="group inline-flex h-[58px] items-center gap-3 rounded-full bg-ns-blue pl-7 pr-6 text-[16.5px] font-semibold text-white shadow-[0_22px_44px_-20px_rgb(31_79_214/0.75)] transition-[background-color,transform] duration-200 hover:bg-ns-blue-deep active:scale-[0.97]"
                >
                  Coordinar un kickoff
                  <ArrowUpRight aria-hidden className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </Magnet>
              <Link href={DEMO_CENTRO} className="group inline-flex items-center gap-2 py-2 text-[16px] font-semibold text-ns-ink">
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:0%_1.5px] group-hover:bg-right-bottom">
                  Ver un centro funcionando
                </span>
                <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={false}
            animate={{ opacity: lista ? 1 : 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.7 }}
            className="mt-12 flex items-center justify-between gap-6 border-t border-ns-ink/10 pt-5 text-[13.5px] text-ns-ink/62 sm:mt-16"
          >
            <div aria-hidden className="flex items-center gap-3">
              <span className="relative h-9 w-[7px]">
                <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ns-ink/15" />
                <span className="absolute left-1/2 top-0 size-[7px] -translate-x-1/2 rounded-full bg-ns-cyan motion-safe:animate-[nodo-baja_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite]" />
              </span>
              Bajá para ver el panel
            </div>
            <p className="text-right">
              Ya funciona en{" "}
              <Link href={DEMO_CENTRO} className="font-medium text-ns-ink underline decoration-ns-ink/25 underline-offset-4 transition-colors hover:decoration-ns-blue">
                Consultorios Médicos La Recta
              </Link>
              <span className="hidden sm:inline">, Córdoba</span>
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* La ventana del panel: sale del arco y se abre al bajar. */}
      <div ref={ventana} className="relative mx-auto max-w-[1360px] px-3 pb-[clamp(5rem,10vw,9rem)] sm:px-8 [perspective:1800px]">
        <motion.div
          style={reduce ? undefined : { borderRadius: radio, rotateX: giro, scale: escala, transformOrigin: "50% 0%" }}
          className="overflow-hidden rounded-[14px] border border-ns-ink/10 bg-white shadow-[0_60px_120px_-50px_rgb(11_26_58/0.5),0_18px_40px_-24px_rgb(11_26_58/0.3)] will-change-transform"
        >
          <motion.div
            style={reduce ? undefined : { opacity: barra }}
            className="flex h-9 items-center justify-center border-b border-ns-ink/8 bg-[#f8fafd] sm:h-10"
          >
            <p className="flex items-center gap-1.5 rounded-md bg-ns-ink/[0.045] px-3 py-1 font-mono text-[11px] text-ns-ink/65 sm:text-[12px]">
              <Lock aria-hidden className="size-3" strokeWidth={2.2} />
              demo.nodosalud.com.ar/dashboard
            </p>
          </motion.div>
          <div className="relative aspect-[16/10] overflow-hidden">
            <motion.div style={reduce ? undefined : { scale: foto }} className="absolute inset-0 origin-top">
              <Image
                src="/producto/panel-inicio.webp"
                alt="Inicio del panel de un centro: turnos de hoy, ocupación de la semana, ausentismo y reservas por canal"
                fill
                priority
                sizes="(min-width: 1400px) 1320px, 100vw"
                className="object-cover object-top"
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
