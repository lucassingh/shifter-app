"use client";

import Lenis from "lenis";
import { MotionConfig, motion } from "motion/react";
import { createContext, useContext, useEffect, useRef, useSyncExternalStore } from "react";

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

const LenisContext = createContext<React.RefObject<Lenis | null> | null>(null);

/**
 * Raíz del portal: scroll suave con Lenis (también en los links #seccion) y
 * Motion respetando "reducir movimiento" del sistema.
 */
export function PortalMotion({ children }: { children: React.ReactNode }) {
  const reduce = useMovimientoReducido();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      anchors: { offset: -72 },
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduce]);

  return (
    <LenisContext.Provider value={lenisRef}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LenisContext.Provider>
  );
}

/** Lleva la vista a una sección (con Lenis si está activo) y le pasa el foco. */
export function useScrollToSection() {
  const lenisRef = useContext(LenisContext);
  return (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef?.current) lenisRef.current.scrollTo(target, { offset: -72, duration: 1.1 });
    else target.scrollIntoView({ behavior: "smooth", block: "start" });
    target.focus({ preventScroll: true });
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

/** Card con microinteracción: se eleva apenas al pasar el mouse. */
export function HoverLift({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 340, damping: 26 }}
    >
      {children}
    </motion.div>
  );
}
