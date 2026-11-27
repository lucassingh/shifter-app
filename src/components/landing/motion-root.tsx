"use client";

import Lenis from "lenis";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { IntroProvider, Preloader } from "./intro";

/** El loader se muestra una vez por carga completa de la página. */
let introPlayed = false;

/**
 * Raíz de la landing: loader de entrada, scroll suave con Lenis (también para
 * los links del menú) y respeto por "reducir movimiento".
 */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [introDone, setIntroDone] = useState(introPlayed);
  const lenisRef = useRef<Lenis | null>(null);
  const showIntro = !introDone && !reduce;

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduce]);

  const leave = useCallback(() => {
    introPlayed = true;
    setIntroDone(true);
  }, []);

  // Links internos (#servicios, #equipo…): scroll suave sin dejar el "#" en la URL.
  useEffect(() => {
    const scrollToSection = (id: string, immediate = false) => {
      const target = document.getElementById(id);
      if (!target) return false;
      if (lenisRef.current) {
        // Link directo: Lenis todavía no midió el alto real de la página (el loader
        // la bloqueaba) y recortaría el destino a 0. Se mide antes de saltar.
        if (immediate) lenisRef.current.resize();
        lenisRef.current.scrollTo(target, { offset: 0, duration: 1.4, immediate, force: immediate });      } else {
        target.scrollIntoView({ behavior: reduce || immediate ? "auto" : "smooth" });
      }
      // Lleva el foco a la sección para quien navega con teclado o lector de pantalla.
      // Las secciones traen tabIndex={-1} desde el HTML: tocar el DOM acá rompería la
      // hidratación si la página todavía no terminó de hidratarse (entrada con /#equipo).
      if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
      return true;
    };
    const cleanUrl = () => history.replaceState(history.state, "", window.location.pathname + window.location.search);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href^='#']");
      const id = link?.getAttribute("href")?.slice(1);
      if (!id) return;
      if (scrollToSection(id)) {
        event.preventDefault();
        cleanUrl();
      }
    };

    // Si alguien entra con un link directo (/#equipo): sin loader, salta a la
    // sección y limpia la URL.
    // La URL se limpia recién dentro del timer: en desarrollo StrictMode monta el
    // efecto dos veces y, si se limpiara antes, el segundo montaje no vería el hash.
    let deepLinkTimer: number | undefined;
    if (window.location.hash) {
      const id = decodeURIComponent(window.location.hash.slice(1));
      deepLinkTimer = window.setTimeout(() => {
        cleanUrl();
        leave();
        // Espera a que se libere el scroll que bloquea el loader.
        deepLinkTimer = window.setTimeout(() => scrollToSection(id, true), 120);
      }, 0);
    }

    document.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(deepLinkTimer);
      document.removeEventListener("click", onClick);
    };
  }, [reduce, leave]);

  // Mientras está el loader, la página no scrollea.
  useEffect(() => {
    if (!showIntro) {
      lenisRef.current?.start();
      return;
    }
    window.scrollTo(0, 0);
    lenisRef.current?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [showIntro]);

  return (
    <MotionConfig reducedMotion="user">
      <IntroProvider done={introDone || Boolean(reduce)}>
        {showIntro && <Preloader onLeave={leave} />}
        {children}
      </IntroProvider>
    </MotionConfig>
  );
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
  as?: "div" | "li" | "section";
}) {
  const reduce = useReducedMotion();
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={reduce ? false : { opacity: 0, y: 36, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ type: "spring", duration: 1, bounce: 0, delay }}
    >
      {children}
    </Component>
  );
}

/** Tarjeta con microinteracción: se eleva apenas al pasar el mouse. */
export function HoverLift({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
    >
      {children}
    </motion.div>
  );
}
