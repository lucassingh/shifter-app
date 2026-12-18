"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useRef } from "react";
import { Reveal, Titular } from "@/components/portal/motion";
import { cn } from "@/lib/utils";
import { EXTERNO, KICKOFF_INCLUYE, MANTENIMIENTO_INCLUYE, MODULOS, kickoffHref, mantenimientoHref } from "./datos";
import { Rotulo } from "./marca";


/** Card con una luz que sigue al puntero (solo con mouse; con teclado o táctil queda quieta). */
function Card({ oscura, className, children }: { oscura?: boolean; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const mover = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !ref.current) return;
    const caja = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${event.clientX - caja.left}px`);
    ref.current.style.setProperty("--y", `${event.clientY - caja.top}px`);
  };
  return (
    <div
      ref={ref}
      onPointerMove={mover}
      className={cn(
        "group/card relative isolate flex flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-10",
        oscura ? "bg-ns-ink text-white" : "border border-ns-ink/12 bg-white text-ns-ink",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100",
          oscura
            ? "bg-[radial-gradient(520px_circle_at_var(--x,50%)_var(--y,0%),rgb(34_179_230/0.16),transparent_65%)]"
            : "bg-[radial-gradient(520px_circle_at_var(--x,50%)_var(--y,0%),rgb(31_79_214/0.07),transparent_65%)]",
        )}
      />
      {children}
    </div>
  );
}

function Precio({ oscura, periodo, nombre, detalle }: { oscura?: boolean; periodo: string; nombre: string; detalle: string }) {
  return (
    <div>
      <p className={cn("font-mono text-[12px] uppercase tracking-[0.18em]", oscura ? "text-ns-cyan-light" : "text-ns-blue")}>{periodo}</p>
      <h3 className="mt-4 font-display text-[clamp(1.6rem,2.4vw,2.1rem)] font-extrabold leading-[1.05] tracking-[-0.04em]">{nombre}</h3>
      <p className="mt-8 font-display text-[clamp(2.8rem,5vw,4.4rem)] font-extrabold leading-none tracking-[-0.055em]">A convenir</p>
      <p className={cn("mt-3 max-w-[38ch] text-[15.5px] leading-relaxed", oscura ? "text-white/70" : "text-ns-ink/65")}>{detalle}</p>
    </div>
  );
}

function Lista({ items, oscura, columnas }: { items: string[]; oscura?: boolean; columnas?: boolean }) {
  return (
    <ul className={cn("mt-9 grid gap-x-8 border-t", oscura ? "border-white/12" : "border-ns-ink/10", columnas && "sm:grid-cols-2")}>
      {items.map((item) => (
        <li key={item} className={cn("flex gap-3 border-b py-3.5 text-[15px] leading-snug", oscura ? "border-white/12 text-white/88" : "border-ns-ink/10 text-ns-ink/80")}>
          <Check aria-hidden className={cn("mt-0.5 size-4 shrink-0", oscura ? "text-ns-cyan-light" : "text-ns-blue")} strokeWidth={2.6} />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** 06 · Precios: dos partes, las dos a convenir. */
export function NodoPrecios() {
  return (
    <section id="precios" aria-labelledby="precios-titulo" tabIndex={-1} className="relative bg-white outline-none">
      <div className="mx-auto max-w-[1360px] px-5 py-[clamp(6rem,12vw,10rem)] sm:px-8">
        <Rotulo numero="06">Precios</Rotulo>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <Titular
            id="precios-titulo"
            lineas={["Un precio a la medida", "de cada centro."]}
            className="font-display text-[clamp(2.6rem,6.4vw,6.25rem)] font-extrabold leading-[0.94] tracking-[-0.05em] text-ns-ink lg:col-span-9"
          />
          <Reveal className="lg:col-span-3" delay={0.15}>
            <p className="text-[16.5px] leading-relaxed text-ns-ink/70">
              Lo definimos después del kickoff, con el relevamiento en la mano. Son dos partes: una sola vez para dejarlo andando y un
              mantenimiento todos los meses.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 lg:mt-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Card oscura className="h-full">
              <Precio
                oscura
                periodo="Una sola vez"
                nombre="Kickoff e implementación"
                detalle="Todo lo necesario para que el centro quede funcionando, con su marca, su dominio y su WhatsApp."
              />
              <Lista items={KICKOFF_INCLUYE} oscura columnas />
              <div className="mt-auto pt-10">
                <a
                  href={kickoffHref}
                  {...EXTERNO}
                  className="group inline-flex h-[54px] items-center gap-3 rounded-full bg-white pl-7 pr-6 text-[16px] font-semibold text-ns-ink transition-[background-color,transform] duration-200 hover:bg-ns-ice active:scale-[0.97]"
                >
                  Coordinar un kickoff
                  <span className="sr-only"> (por WhatsApp, se abre en otra pestaña)</span>
                  <ArrowUpRight aria-hidden className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </Card>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <Card className="h-full">
              <Precio
                periodo="Todos los meses"
                nombre="Mantenimiento mensual"
                detalle="Depende de la cantidad de profesionales y especialidades del centro."
              />
              <Lista items={MANTENIMIENTO_INCLUYE} />
              <div className="mt-auto pt-10">
                <a
                  href={mantenimientoHref}
                  {...EXTERNO}
                  className="group inline-flex h-[54px] items-center gap-3 rounded-full border border-ns-ink/15 pl-7 pr-6 text-[16px] font-semibold text-ns-ink transition-[border-color,background-color,transform] duration-200 hover:border-ns-ink/30 hover:bg-ns-ink/[0.03] active:scale-[0.97]"
                >
                  Consultar
                  <span className="sr-only"> el mantenimiento (por WhatsApp, se abre en otra pestaña)</span>
                  <ArrowUpRight aria-hidden className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </Card>
          </Reveal>
        </div>

        <Reveal className="mt-10 flex flex-col gap-4 border-t border-ns-ink/10 pt-8 sm:flex-row sm:items-baseline sm:gap-10">
          <p className="shrink-0 font-mono text-[12px] uppercase tracking-[0.18em] text-ns-ink/55">Módulos opcionales</p>
          <p className="text-[15.5px] leading-relaxed text-ns-ink/75">
            {MODULOS.join(" · ")}. Se suman cuando el centro los necesita.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
