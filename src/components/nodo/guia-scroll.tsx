"use client";

import { type MotionValue, motion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/** El nodo que baja por una línea: el mismo aviso en el hero y en cada escena fija. */
function Nodo({ oscuro }: { oscuro: boolean }) {
  return (
    <span className="relative h-9 w-[7px] shrink-0">
      <span className={cn("absolute inset-y-0 left-1/2 w-px -translate-x-1/2", oscuro ? "bg-white/20" : "bg-ns-ink/15")} />
      <span className="absolute left-1/2 top-0 size-[7px] -translate-x-1/2 rounded-full bg-ns-cyan motion-safe:animate-[nodo-baja_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite]" />
    </span>
  );
}

/** La línea que se llena a medida que avanza la escena. */
function Avance({ progreso, fin, oscuro }: { progreso: MotionValue<number>; fin: number; oscuro: boolean }) {
  const relleno = useTransform(progreso, [0, fin], [0, 1]);
  return (
    <span className={cn("relative ml-1 h-px w-12 shrink-0 overflow-hidden", oscuro ? "bg-white/20" : "bg-ns-ink/15")}>
      <motion.span style={{ scaleX: relleno }} className="absolute inset-0 origin-left bg-ns-cyan" />
    </span>
  );
}

/**
 * Aviso de que hay que bajar. En una escena fija (la pantalla queda quieta y
 * lo que cambia es el contenido) muestra cuánto falta y se va al terminar.
 * Es decorativo: el contenido completo ya está para los lectores de pantalla.
 */
export function GuiaScroll({
  children,
  progreso,
  fin = 1,
  tono = "claro",
  className,
}: {
  children: React.ReactNode;
  /** El scroll de la escena, de 0 a 1. Sin él, el aviso queda fijo y sin línea de avance. */
  progreso?: MotionValue<number>;
  /** En qué punto del scroll la escena ya terminó. */
  fin?: number;
  tono?: "claro" | "oscuro";
  className?: string;
}) {
  const oscuro = tono === "oscuro";
  const clases = cn("pointer-events-none flex items-center gap-3 text-[13.5px]", oscuro ? "text-white/65" : "text-ns-ink/62", className);
  if (!progreso) {
    return (
      <div aria-hidden className={clases}>
        <Nodo oscuro={oscuro} />
        {children}
      </div>
    );
  }
  return (
    <Escena progreso={progreso} fin={fin} oscuro={oscuro} className={clases}>
      {children}
    </Escena>
  );
}

function Escena({
  progreso,
  fin,
  oscuro,
  className,
  children,
}: {
  progreso: MotionValue<number>;
  fin: number;
  oscuro: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const opacidad = useTransform(progreso, [fin - 0.05, fin], [1, 0]);
  const y = useTransform(progreso, [fin - 0.05, fin], [0, 10]);
  return (
    <motion.div aria-hidden style={{ opacity: opacidad, y }} className={className}>
      <Nodo oscuro={oscuro} />
      {children}
      <Avance progreso={progreso} fin={fin} oscuro={oscuro} />
    </motion.div>
  );
}
