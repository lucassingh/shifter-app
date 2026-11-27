"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, useEffect, useState } from "react";
import { BrandMark } from "@/components/brand/brand-mark";

/**
 * Loader de entrada: contador de 1 a 100 y una cortina que sube. Cuando
 * empieza a subir, avisa que la intro terminó para que el hero haga su
 * entrada. Se muestra una vez por carga de página (no al volver con el
 * navegador del sitio) y nunca con "reducir movimiento".
 */

const IntroContext = createContext(true);

/** true cuando el loader ya se fue (o no hizo falta). */
export function useIntroDone() {
  return useContext(IntroContext);
}

export function IntroProvider({ done, children }: { done: boolean; children: React.ReactNode }) {
  return <IntroContext.Provider value={done}>{children}</IntroContext.Provider>;
}

const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;
const DURATION_MS = 2100;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Preloader({ onLeave }: { onLeave: () => void }) {
  const [count, setCount] = useState(1);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    const start = performance.now();
    const fontsReady = document.fonts?.ready ?? Promise.resolve();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      setCount(Math.max(1, Math.round(easeInOut(progress) * 100)));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        void fontsReady.then(() => {
          if (cancelled) return;
          setTimeout(() => {
            if (cancelled) return;
            setVisible(false);
            onLeave();
          }, 280);
        });
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [onLeave]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          role="status"
          aria-live="polite"
          aria-label={`Cargando ${count} %`}
          className="fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden bg-[var(--l-bone)] px-5 py-6 text-[var(--l-ink)] sm:px-8"
          exit={{ y: "-100%" }}
          transition={{ duration: 1.05, ease: EASE_CURTAIN }}
        >
          <div className="flex items-center justify-between text-[0.7rem] uppercase tracking-[0.3em] text-[var(--l-ink-2)]">
            <span className="flex items-center gap-3">
              <BrandMark className="h-6 w-5 text-[var(--l-sand)]" strokeWidth={2.6} />
              Bilbao + Bourdichon
            </span>
            <span className="hidden sm:inline">Dermatología y estética</span>
          </div>

          <div className="relative grid place-items-center">
            <BrandMark
              className="absolute size-[min(70vw,30rem)] text-[var(--l-sand)] opacity-25 [mask-image:radial-gradient(closest-side,black_30%,transparent)]"
              strokeWidth={0.8}
            />
            <motion.p
              className="font-display relative text-[clamp(6rem,22vw,17rem)] leading-none tabular-nums"
              exit={{ y: -80, opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE_CURTAIN }}
            >
              {count}
            </motion.p>
          </div>

          <div className="space-y-3">
            <div className="h-px w-full overflow-hidden bg-[var(--l-line)]">
              <div className="h-full bg-[var(--l-ink)] transition-[width] duration-100 ease-linear" style={{ width: `${count}%` }} />
            </div>
            <div className="flex justify-between text-[0.7rem] uppercase tracking-[0.3em] text-[var(--l-ink-2)]">
              <span>Cuidamos la salud de tu piel</span>
              <span className="tabular-nums">Córdoba</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
