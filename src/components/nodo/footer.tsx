"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import {
  useMovimientoReducido,
  useScrollToSection,
} from "@/components/portal/motion";
import { siteConfig } from "@/config/site";
import {
  CONTACTO,
  DEMO_CENTRO,
  EXTERNO,
  SECCIONES,
  emailHref,
  kickoffHref,
} from "./datos";
import { ARCO, NODO, TRAZO } from "./marca";

/** Subrayado que se desliza de izquierda a derecha al pasar el mouse. */
const SUBRAYADO =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size,color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[length:100%_1px] hover:text-white";

const formatoHora = new Intl.DateTimeFormat(siteConfig.locale, {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: siteConfig.timeZone,
});
const cadaMinuto = (avisar: () => void) => {
  const intervalo = window.setInterval(avisar, 15_000);
  return () => window.clearInterval(intervalo);
};

/** La hora en Córdoba, en vivo. En el servidor no hay hora: se completa al hidratar. */
function HoraCordoba() {
  const hora = useSyncExternalStore(
    cadaMinuto,
    () => formatoHora.format(new Date()),
    () => "",
  );
  return <span className="tabular-nums">{hora}</span>;
}

function Columna({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-carbon-muted">
        {titulo}
      </p>
      <ul className="mt-5 space-y-3 text-[15px] text-carbon-text">
        {children}
      </ul>
    </div>
  );
}

/**
 * La marca a todo el ancho, al pie de la página: sube a medida que se llega
 * al final y una luz azul sigue al puntero sobre las letras.
 */
function MarcaGigante() {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLDivElement>(null);
  const letras = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["38%", "10%"]);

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
    <div
      ref={ref}
      onPointerMove={mover}
      onPointerLeave={soltar}
      aria-hidden
      className="group/marca relative mt-10 overflow-hidden sm:mt-12"
    >
      <motion.div
        style={reduce ? undefined : { y }}
        className="mx-auto flex max-w-[1360px] select-none items-end gap-[0.07em] px-5 font-display text-[16.4vw] font-extrabold leading-[0.78] tracking-[-0.055em] sm:px-8 min-[1440px]:text-[14.6rem]"
      >
        <svg
          viewBox="0 0 64 64"
          className="mb-[0.015em] h-[0.84em] w-auto shrink-0 overflow-visible"
        >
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

/** Footer de la landing, en carbón. */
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
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(20_22_25/0.75))]"
                />
              </div>
              <p className="mt-6 font-display text-[1.65rem] font-extrabold leading-tight tracking-[-0.035em] text-white">
                ¿Lo vemos con tu centro?
              </p>
              <p className="mt-2 max-w-[40ch] text-[15px] leading-relaxed text-carbon-muted">
                En un kickoff de una hora te mostramos el sistema funcionando y
                armamos juntos la propuesta.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href={kickoffHref}
                  {...EXTERNO}
                  className="group/boton inline-flex h-12 items-center gap-2.5 rounded-full bg-white pl-6 pr-5 text-[15px] font-semibold text-carbon transition-[background-color,transform] duration-200 hover:bg-ns-ice active:scale-[0.97]"
                >
                  Coordinar un kickoff
                  <span className="sr-only">
                    {" "}
                    (por WhatsApp, se abre en otra pestaña)
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 transition-transform duration-300 group-hover/boton:-translate-y-0.5 group-hover/boton:translate-x-0.5"
                  />
                </a>
                <a
                  href={emailHref}
                  className={`text-[14.5px] text-carbon-text ${SUBRAYADO}`}
                >
                  O escribinos un mail
                </a>
              </div>
            </div>
          </div>

          {/* El mapa del sitio. */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-[0.85fr_1fr_1.35fr] lg:col-span-7 lg:pl-10">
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
            <Columna titulo="Centros">
              <li>
                <Link href={DEMO_CENTRO} className={SUBRAYADO}>
                  Ver un centro funcionando
                </Link>
              </li>
              <li>
                <Link href="/login" className={SUBRAYADO}>
                  Ingresar al panel
                </Link>
              </li>
            </Columna>
            <div className="col-span-2 sm:col-span-1">
              <Columna titulo="Contacto">
                <li>
                  <a href={kickoffHref} {...EXTERNO} className={SUBRAYADO}>
                    WhatsApp {CONTACTO.whatsappVisible}
                    <span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                </li>
                <li className="break-all sm:break-normal">
                  <a href={emailHref} className={SUBRAYADO}>
                    {CONTACTO.email}
                  </a>
                </li>
                <li className="text-carbon-muted">Córdoba, Argentina</li>
              </Columna>
            </div>
          </div>
        </div>

        {/* Estado: la hora de Córdoba, la ley y volver arriba. */}
        <div className="mt-20 flex flex-col gap-4 border-t border-carbon-line pt-6 text-[13px] text-carbon-muted md:flex-row md:items-center md:justify-between">
          <p>
            © 2026 Nodo Salud · Datos de salud resguardados según la Ley 25.326
          </p>
          <div className="flex items-center gap-6">
            <p className="flex items-center gap-2.5 font-mono text-[12px] uppercase tracking-[0.16em]">
              <span aria-hidden className="relative flex size-2">
                <span className="absolute inset-0 rounded-full bg-ns-cyan motion-safe:animate-[nodo-late_2.6s_cubic-bezier(0.23,1,0.32,1)_infinite]" />
                <span className="relative size-2 rounded-full bg-ns-cyan" />
              </span>
              Córdoba <HoraCordoba />
            </p>
            <button
              type="button"
              onClick={() => ir("inicio")}
              className="group/arriba inline-flex items-center gap-2 rounded-full py-1 transition-colors hover:text-white"
            >
              Volver arriba
              <ArrowUp
                aria-hidden
                className="size-4 transition-transform duration-300 group-hover/arriba:-translate-y-0.5"
              />
            </button>
          </div>
        </div>
      </div>

      <MarcaGigante />
    </footer>
  );
}
