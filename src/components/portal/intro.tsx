"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { EASE, EASE_CORTINA } from "./motion";

/** true cuando el loader terminó (o no hacía falta) y el hero puede entrar. */
const IntroContext = createContext(true);
export const useIntroLista = () => useContext(IntroContext);

const nada = () => () => {};
const prefiereReducir = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const TECLAS_DE_SCROLL = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

/**
 * Loader de entrada del portal: una línea que se dibuja mientras carga la
 * página y que, al llegar a 100, abre la pantalla en dos como una cortina.
 *
 * Sale en cada carga completa de la página (entrar, recargar). Al navegar
 * dentro del portal el layout no se vuelve a montar, así que no se repite.
 * Con "reducir movimiento" no aparece.
 */
export function PortalIntro({
  logo,
  nombre,
  direccion,
  children,
}: {
  logo: string;
  nombre: string;
  direccion: string;
  children: React.ReactNode;
}) {
  // false en el servidor y al hidratar (igual que el HTML); después, lo real.
  const omitir = useSyncExternalStore(nada, prefiereReducir, () => false);
  // true una vez que React tomó la página: desde ahí manda el loader y no el respaldo de CSS.
  const vivo = useSyncExternalStore(nada, () => true, () => false);
  const [fase, setFase] = useState<"cargando" | "abriendo" | "fin">("cargando");
  const progreso = useMotionValue(0);
  const contador = useTransform(progreso, (valor) => String(Math.round(valor)).padStart(2, "0"));
  const escala = useTransform(progreso, [0, 100], [0, 1]);

  useEffect(() => {
    if (omitir) return;
    let cancelado = false;

    // Mientras dura, la página no se mueve (Lenis incluido: frenamos los eventos antes que él).
    window.scrollTo(0, 0);
    const frenar = (event: Event) => {
      if (event instanceof KeyboardEvent && !TECLAS_DE_SCROLL.has(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const opciones = { capture: true, passive: false } as const;
    window.addEventListener("wheel", frenar, opciones);
    window.addEventListener("touchmove", frenar, opciones);
    window.addEventListener("keydown", frenar, opciones);
    const soltar = () => {
      window.removeEventListener("wheel", frenar, opciones);
      window.removeEventListener("touchmove", frenar, opciones);
      window.removeEventListener("keydown", frenar, opciones);
    };

    const cuenta = animate(progreso, 100, { duration: 1.7, ease: [0.65, 0, 0.35, 1] });
    const cargada = new Promise<void>((resolver) => {
      if (document.readyState === "complete") resolver();
      else window.addEventListener("load", () => resolver(), { once: true });
    });
    // Espera la cuenta, las fuentes y la foto del hero, con un tope por si la red está lenta.
    const tope = new Promise<void>((resolver) => window.setTimeout(resolver, 3400));
    Promise.race([Promise.all([cuenta.finished, document.fonts?.ready, cargada]), tope]).then(() => {
      if (cancelado) return;
      progreso.set(100);
      soltar();
      // Al recargar, el navegador puede haber restaurado el scroll mientras tanto: arranca arriba.
      window.scrollTo(0, 0);
      setFase("abriendo");
    });

    return () => {
      cancelado = true;
      cuenta.stop();
      soltar();
    };
  }, [omitir, progreso]);

  const lista = omitir || fase !== "cargando";
  const visible = !omitir && fase !== "fin";

  return (
    <IntroContext.Provider value={lista}>
      {children}
      {visible && (
        <div aria-hidden data-vivo={vivo ? "" : undefined} className="portal-intro fixed inset-0 z-70 overflow-hidden">
          {/* Las dos mitades de la cortina: se separan por la línea. */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-centro-ink"
            animate={{ y: fase === "abriendo" ? "-100%" : "0%" }}
            transition={{ duration: 1.1, ease: EASE_CORTINA, delay: 0.25 }}
            onAnimationComplete={() => fase === "abriendo" && setFase("fin")}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-centro-ink"
            animate={{ y: fase === "abriendo" ? "100%" : "0%" }}
            transition={{ duration: 1.1, ease: EASE_CORTINA, delay: 0.25 }}
          />

          <motion.div
            className="absolute inset-0 text-white"
            animate={{ opacity: fase === "abriendo" ? 0 : 1 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
              className="absolute left-6 top-6 sm:left-10 sm:top-9"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt="" width={258} height={64} className="h-14 w-auto" />
            </motion.div>

            <p className="absolute right-6 top-8 hidden text-[14px] text-white/60 sm:right-10 sm:top-11 sm:block">
              Turnos online
            </p>

            {/* La línea: se dibuja con la carga. */}
            <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-white/12 sm:inset-x-10">
              <motion.div style={{ scaleX: escala }} className="absolute inset-0 origin-left bg-centro-accent" />
            </div>

            <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6 sm:inset-x-10 sm:bottom-9">
              <p className="max-w-[22ch] text-[14px] leading-snug text-white/60">
                {nombre}
                <br />
                {direccion}
              </p>
              <motion.p className="font-display text-[clamp(4.5rem,13vw,11rem)] font-extrabold leading-[0.8] tracking-[-0.06em] tabular-nums">
                {contador}
              </motion.p>
            </div>
          </motion.div>
        </div>
      )}
    </IntroContext.Provider>
  );
}
