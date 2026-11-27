"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import ScrollVelocity from "./react-bits/ScrollVelocity";

const SERVICES_A = ["Dermatología clínica", "Mapeo de lunares", "Diagnóstico VISIA", "Toxina botulínica", "Ácido hialurónico"];
const SERVICES_B = ["Skinvive", "Láser Vectus", "Revlite", "YouLaser MT", "Viora", "Hidratación facial"];

/** Marquesina de servicios que acelera con el scroll. */
export function ServicesMarquee() {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <p className="font-display mx-auto max-w-[90rem] px-5 py-10 text-3xl text-[var(--l-taupe)] sm:px-8">
        {[...SERVICES_A, ...SERVICES_B].join(" · ")}
      </p>
    );
  }
  return (
    <div aria-label="Servicios" className="border-y border-[var(--l-line)] py-6">
      <ScrollVelocity
        texts={[SERVICES_A.join("  ✦  ") + "  ✦  ", SERVICES_B.join("  ✦  ") + "  ✦  "]}
        velocity={40}
        className="font-display px-4 text-[clamp(2.4rem,6vw,5.5rem)] leading-[1.05] text-[var(--l-ink)]"
        numCopies={4}
      />
    </div>
  );
}

const MANIFESTO =
  "Cada piel tiene su historia. La escuchamos con tiempo, la analizamos con tecnología de precisión y la acompañamos con medicina estética responsable, segura y personalizada.";

/** Párrafo que se revela palabra por palabra al scrollear. */
export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = MANIFESTO.split(" ");

  return (
    // En mobile el párrafo ocupa poco alto: sin min-h-svh queda compacto y el
    // efecto igual se completa con el scroll normal hacia la sección siguiente.
    // Abajo va sin padding y con -mb-5 para que el aire hasta "Lo que hacemos"
    // (que trae su propio py-24) se vea igual al de arriba, medido línea de base
    // contra altura de mayúsculas.
    <section
      aria-labelledby="manifiesto"
      className="mx-auto -mb-5 flex max-w-[90rem] flex-col justify-center px-5 pb-0 pt-20 sm:px-8 md:mb-0 md:min-h-svh md:py-28"
    >
      <h2 id="manifiesto" className="eyebrow mb-6 md:mb-10">Nuestra forma de trabajar</h2>
      <p ref={ref} className="font-display max-w-6xl text-[clamp(2.2rem,5.4vw,5rem)] leading-[1.05]">
        {words.map((word, index) =>
          reduce ? (
            <span key={index}>{word} </span>
          ) : (
            <Word key={index} progress={scrollYProgress} range={[index / words.length, (index + 1) / words.length]}>
              {word}
            </Word>
          ),
        )}
      </p>
    </section>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {children}{" "}
    </motion.span>
  );
}
