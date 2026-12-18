"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { EASE } from "@/components/portal/motion";
import { ARCO, NODO, TRAZO } from "./marca";

/** true cuando el loader abrió la puerta (o no hacía falta) y el hero puede entrar. */
const IntroContext = createContext(true);
export const useNodoLista = () => useContext(IntroContext);

const nada = () => () => {};
const prefiereReducir = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TECLAS_DE_SCROLL = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

type Fase = "cargando" | "abriendo" | "entrando" | "fin";

/**
 * Loader de la landing de Nodo Salud: el arco del isotipo se dibuja con la
 * carga, el nodo late y la puerta se abre. Detrás está el hero, y la cámara
 * entra por la puerta hasta que la pantalla queda del todo adentro.
 *
 * El fondo oscuro es la sombra de la puerta (un box-shadow enorme), así el
 * hueco tiene la forma exacta del arco y todo se mueve con un solo transform.
 * Sale en cada carga de la página; con "reducir movimiento" no aparece.
 */
export function NodoIntro({ children }: { children: React.ReactNode }) {
  const omitir = useSyncExternalStore(nada, prefiereReducir, () => false);
  const vivo = useSyncExternalStore(nada, () => true, () => false);
  const [fase, setFase] = useState<Fase>("cargando");
  const progreso = useMotionValue(0);
  const contador = useTransform(progreso, (valor) => String(Math.round(valor)).padStart(3, "0"));
  const trazo = useTransform(progreso, [0, 100], [0, 1]);
  // Con largo cero, la punta redondeada igual pinta un punto: el trazo aparece recién cuando arranca.
  const asoma = useTransform(progreso, [0, 1.5], [0, 1]);

  useEffect(() => {
    if (omitir) return;
    let cancelado = false;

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

    const cuenta = animate(progreso, 100, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
    const cargada = new Promise<void>((resolver) => {
      if (document.readyState === "complete") resolver();
      else window.addEventListener("load", () => resolver(), { once: true });
    });
    const tope = new Promise<void>((resolver) => window.setTimeout(resolver, 3400));
    Promise.race([Promise.all([cuenta.finished, document.fonts?.ready, cargada]), tope]).then(() => {
      if (cancelado) return;
      progreso.set(100);
      soltar();
      window.scrollTo(0, 0);
      setFase("abriendo");
    });

    return () => {
      cancelado = true;
      cuenta.stop();
      soltar();
    };
  }, [omitir, progreso]);

  // El nodo late y enseguida la cámara arranca. La puerta se abre ya en movimiento: nunca queda un hueco claro quieto.
  useEffect(() => {
    if (fase !== "abriendo") return;
    const entrar = window.setTimeout(() => setFase("entrando"), 560);
    return () => window.clearTimeout(entrar);
  }, [fase]);

  const abierta = fase !== "cargando";
  const entrando = fase === "entrando" || fase === "fin";
  const lista = omitir || entrando;
  const visible = !omitir && fase !== "fin";

  return (
    <IntroContext.Provider value={lista}>
      {children}
      {visible && (
        <div aria-hidden data-vivo={vivo ? "" : undefined} className="portal-intro pointer-events-none fixed inset-0 z-70 overflow-hidden">
          {/* La puerta: el hueco con la forma del arco y el isotipo encima. Crece hasta tapar la pantalla. */}
          <motion.div
            className="absolute left-1/2 top-1/2 size-[clamp(104px,11vw,150px)] -translate-x-1/2 -translate-y-1/2"
            style={{ transformOrigin: "50% 53.7%" }}
            initial={false}
            animate={{ scale: entrando ? 70 : 1 }}
            transition={{ duration: 1.05, ease: [0.7, 0, 0.84, 0] }}
            onAnimationComplete={() => entrando && setFase("fin")}
          >
            <div
              className="absolute overflow-hidden rounded-t-full"
              style={{ left: "29.3%", top: "24.6%", width: "41.4%", height: "58.2%", boxShadow: "0 0 0 130vmax var(--color-ns-night)" }}
            >
              {/* La hoja de la puerta: se levanta y deja ver el hero. */}
              <motion.div
                className="absolute inset-0 origin-top bg-ns-night"
                initial={false}
                animate={{ scaleY: entrando ? 0 : 1 }}
                transition={{ duration: 0.42, ease: [0.55, 0, 0.45, 1], delay: 0.3 }}
              />
            </div>
            <motion.svg
              viewBox="0 0 64 64"
              className="absolute inset-0 size-full overflow-visible"
              initial={false}
              animate={{ opacity: entrando ? 0 : 1 }}
              transition={{ duration: 0.3, ease: "easeOut", delay: entrando ? 0.42 : 0 }}
            >
              <path d={ARCO} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth={TRAZO} strokeLinecap="round" />
              <motion.path d={ARCO} fill="none" stroke="#7FA6FF" strokeWidth={TRAZO} strokeLinecap="round" style={{ pathLength: trazo, opacity: asoma }} />
              {/* El nodo: entra con un rebote y late una vez. */}
              <motion.circle
                cx={NODO.cx}
                cy={NODO.cy}
                r={NODO.r}
                fill="#22B3E6"
                initial={{ scale: 0 }}
                animate={{ scale: abierta ? 1 : 0 }}
                transition={{ type: "spring", duration: 0.5, bounce: 0.45 }}
              />
              <motion.circle
                cx={NODO.cx}
                cy={NODO.cy}
                r={NODO.r}
                fill="none"
                stroke="#6FD0F5"
                strokeWidth={1.4}
                initial={{ scale: 1, opacity: 0 }}
                animate={abierta ? { scale: 2.6, opacity: [0, 0.9, 0] } : { scale: 1, opacity: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.12 }}
              />
            </motion.svg>
          </motion.div>

          <motion.div
            className="absolute inset-0 text-white"
            initial={false}
            animate={{ opacity: abierta ? 0 : 1 }}
            transition={{ duration: 0.4, ease: EASE, delay: abierta ? 0.2 : 0 }}
          >
            <motion.p className="absolute left-1/2 top-[calc(50%+clamp(78px,8.4vw,112px))] -translate-x-1/2 font-mono text-[13px] tracking-[0.3em] text-white/60 tabular-nums">
              {contador}
            </motion.p>
            <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6 text-[13.5px] text-white/60 sm:inset-x-10 sm:bottom-9">
              <p>Nodo Salud</p>
              <p className="text-right">Cada turno, en su lugar.</p>
            </div>
          </motion.div>
        </div>
      )}
    </IntroContext.Provider>
  );
}
