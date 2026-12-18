"use client";

import Lenis from "lenis";
import { MotionConfig, motion } from "motion/react";
import { createContext, useContext, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const REDUCIR = "(prefers-reduced-motion: reduce)";

function suscribirReducir(avisar: () => void) {
  const consulta = window.matchMedia(REDUCIR);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

/**
 * "Reducir movimiento" del sistema, sin romper la hidratación: en el servidor
 * y al hidratar vale false (igual que el HTML), y recién después toma la
 * preferencia real. Con MotionConfig reducedMotion="user", lo que llegue a
 * animarse queda en fundidos de opacidad, sin desplazamientos.
 */
export function useMovimientoReducido() {
  return useSyncExternalStore(suscribirReducir, () => window.matchMedia(REDUCIR).matches, () => false);
}

type Desplazamiento = { lenis: React.RefObject<Lenis | null>; desfase: number };
const LenisContext = createContext<Desplazamiento | null>(null);

/**
 * Lleva la vista a una sección (con Lenis si está activo) y le pasa el foco.
 * El desfase deja lugar a una navbar fija (negativo: la sección queda más abajo).
 */
function irA(destino: HTMLElement, lenis: Lenis | null, desfase: number) {
  if (lenis) lenis.scrollTo(destino, { offset: desfase, duration: 1.1 });
  else {
    const top = destino.getBoundingClientRect().top + window.scrollY + desfase;
    window.scrollTo({ top, behavior: window.matchMedia(REDUCIR).matches ? "auto" : "smooth" });
  }
  destino.focus({ preventScroll: true });
}

/**
 * Raíz del portal: scroll suave con Lenis y Motion respetando "reducir
 * movimiento" del sistema. Los links #seccion de la misma página bajan con el
 * mismo scroll suave y no suman el #seccion a la URL: es una sola página.
 */
export function PortalMotion({
  children,
  desfase = -72,
}: {
  children: React.ReactNode;
  /** Cuánto lugar dejar arriba de la sección al llegar. La landing de Nodo Salud usa 0: su navbar se esconde al bajar. */
  desfase?: number;
}) {
  const reduce = useMovimientoReducido();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduce]);

  useEffect(() => {
    // En captura, antes que el Link de Next, que si no navega al #seccion y lo deja en la URL.
    const alClic = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const id = decodeURIComponent(link.hash.slice(1));
      const destino = id ? document.getElementById(id) : null;
      if (!destino) return;
      event.preventDefault();
      irA(destino, lenisRef.current, desfase);
    };
    document.addEventListener("click", alClic, true);
    return () => document.removeEventListener("click", alClic, true);
  }, [desfase]);

  const desplazamiento = useMemo(() => ({ lenis: lenisRef, desfase }), [desfase]);

  return (
    <LenisContext.Provider value={desplazamiento}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LenisContext.Provider>
  );
}

/** Lleva la vista a una sección (con Lenis si está activo) y le pasa el foco. */
export function useScrollToSection() {
  const desplazamiento = useContext(LenisContext);
  return (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    irA(target, desplazamiento?.lenis.current ?? null, desplazamiento?.desfase ?? -72);
  };
}

/** Entrada suave al aparecer en pantalla (una sola vez). */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const reduce = useMovimientoReducido();
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ type: "spring", duration: 0.9, bounce: 0, delay }}
    >
      {children}
    </Component>
  );
}

/** Curva de la marca para entradas: arranca rápido y frena suave. */
export const EASE = [0.23, 1, 0.32, 1] as const;
/** Curva para cortinas y máscaras: simétrica, con peso. */
export const EASE_CORTINA = [0.76, 0, 0.24, 1] as const;

/**
 * Cabecera editorial de cada sección: número, nombre y un dato, sobre una
 * línea que se dibuja de izquierda a derecha (la recta, motivo de la marca).
 */
export function Indice({
  numero,
  titulo,
  dato,
  tono = "claro",
  className,
}: {
  numero: string;
  titulo: string;
  dato?: string;
  tono?: "claro" | "oscuro";
  className?: string;
}) {
  const oscuro = tono === "oscuro";
  return (
    <div className={cn("relative flex items-baseline gap-5 pt-4 text-[14.5px]", className)}>
      <motion.span
        aria-hidden
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-6% 0px" }}
        transition={{ duration: 1.3, ease: EASE }}
        className={cn("absolute inset-x-0 top-0 h-px origin-left", oscuro ? "bg-white/25" : "bg-[#cfe0d9]")}
      />
      <span className={cn("font-display font-bold tabular-nums", oscuro ? "text-centro-accent" : "text-centro")}>{numero}</span>
      <span className={cn("font-medium", oscuro ? "text-white/85" : "text-ns-ink/75")}>{titulo}</span>
      {dato && <span className={cn("ml-auto tabular-nums", oscuro ? "text-white/60" : "text-ns-ink/55")}>{dato}</span>}
    </div>
  );
}

/**
 * Titular que entra línea por línea detrás de una máscara. Cada elemento de
 * `lineas` es una línea; el texto completo queda en el árbol para lectores.
 *
 * Lo que se observa para saber si está en pantalla es el titular entero, no
 * cada línea: una línea corrida hacia abajo queda tapada por su máscara (más
 * aún si se parte en dos renglones) y nunca llegaría a "verse".
 */
export function Titular({
  lineas,
  id,
  as: Tag = "h2",
  className,
  delay = 0,
  activo,
  holgura = 0.12,
}: {
  lineas: React.ReactNode[];
  id?: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
  /** Si se pasa, la entrada espera a que sea true (por ejemplo, al terminar el loader). */
  activo?: boolean;
  /**
   * Espacio, en em, que la máscara de cada línea deja debajo del renglón.
   * Con interlineado muy apretado, las letras que bajan (g, p, q) necesitan más.
   */
  holgura?: number;
}) {
  const controlado = activo !== undefined;
  const Component = motion[Tag];
  // Cuanto más alta la máscara, más abajo tiene que arrancar la línea para quedar oculta.
  const desde = `${Math.round(108 + (holgura - 0.12) * 200)}%`;
  return (
    <Component
      id={id}
      className={className}
      initial="oculto"
      {...(controlado
        ? { animate: activo ? "visible" : "oculto" }
        : { whileInView: "visible", viewport: { once: true, margin: "-8% 0px" } })}
    >
      {lineas.map((linea, index) => (
        <span key={index} className="block overflow-hidden" style={{ paddingBottom: `${holgura}em`, marginBottom: `-${holgura}em` }}>
          <motion.span
            className="block will-change-transform"
            variants={{
              oculto: { y: desde },
              visible: { y: "0%", transition: { duration: 1.05, ease: EASE, delay: delay + index * 0.09 } },
            }}
          >
            {linea}
          </motion.span>
        </span>
      ))}
    </Component>
  );
}
