"use client";

import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef } from "react";
import { BrandMark } from "@/components/brand/brand-mark";
import { WHATSAPP_URL } from "./constants";
import { useIntroDone } from "./intro";
import BlurText from "./react-bits/BlurText";

/** WebGL solo en el cliente: no bloquea el contenido ni el primer render. */
const Threads = dynamic(() => import("./react-bits/Threads"), { ssr: false });

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const ready = useIntroDone();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "16%"]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-24%"]);

  /** Aparece después del loader, con un retardo propio. */
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 28 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    transition: { duration: 1, ease: EASE, delay: ready ? delay : 0 },
  });

  return (
    <section id="inicio" tabIndex={-1} ref={ref} className="relative isolate flex min-h-svh items-center overflow-hidden pb-14 pt-24">
      <div aria-hidden className="absolute inset-0 -z-10">
        {reduce ? (
          <BrandMark className="absolute -right-32 top-10 size-[44rem] text-[var(--l-sand)] opacity-15 [mask-image:radial-gradient(closest-side,black_35%,transparent)]" strokeWidth={0.8} />
        ) : (
          <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 2, delay: 0.3 }}>
            <Threads color="#b6a893" amplitude={1.2} distance={0.2} lineCount={26} enableMouseInteraction opacity={0.38} />
          </motion.div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--l-bone)]" />
      </div>

      <div className="mx-auto grid w-full max-w-[90rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
        <motion.div style={{ y: titleY }} className="lg:col-span-7">
          <motion.p className="eyebrow mb-6" {...enter(0.1)}>
            Dermatología y estética · Córdoba
          </motion.p>
          <h1 className="font-display text-[clamp(3.2rem,8vw,8.2rem)] leading-[0.9]">
            {ready ? (
              <>
                <BlurText text="Cuidamos la salud" animateBy="words" delay={110} className="block" trigger="load" />
                <span className="block">
                  <BlurText text="de tu" animateBy="words" delay={110} className="inline" trigger="load" />{" "}
                  <motion.em
                    className="inline-block italic text-[var(--l-taupe)]"
                    initial={reduce ? false : { opacity: 0, y: 30, filter: "blur(10px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
                  >
                    piel.
                  </motion.em>
                </span>
              </>
            ) : (
              <span className="block opacity-0">
                Cuidamos la salud <span className="block">de tu piel.</span>
              </span>
            )}
          </h1>
          <div className="mt-10 flex max-w-xl flex-col gap-8">
            <motion.p className="text-lg leading-relaxed text-[var(--l-ink-2)] sm:text-xl" {...enter(0.7)}>
              Dermatología clínica, estética facial y tecnología láser, con el criterio médico de un equipo que se toma el tiempo de escucharte.
            </motion.p>
            <motion.div className="flex flex-wrap items-center gap-3" {...enter(0.85)}>
              <Link
                href="/reservar"
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-[var(--l-ink)] pl-7 pr-2 text-base font-medium text-white transition-transform active:scale-[0.97]"
              >
                Reservar turno online
                <span className="grid size-10 place-items-center rounded-full bg-white/10 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight aria-hidden className="size-5" />
                </span>
              </Link>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-14 items-center gap-2 rounded-full border border-[var(--l-line)] bg-white/50 px-6 text-base backdrop-blur transition-colors hover:bg-white"
              >
                <MessageCircle aria-hidden className="size-5" />
                Escribinos por WhatsApp
              </a>
            </motion.div>
          </div>
        </motion.div>

        <motion.div style={{ y: mediaY }} className="relative mx-auto w-full max-w-md lg:col-span-4 lg:col-start-9 lg:max-w-none">
          <motion.div
            className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[var(--l-pearl)] shadow-[0_40px_80px_-40px_rgb(28_29_31/0.45)]"
            initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 2rem)" }}
            animate={ready ? { clipPath: "inset(0% 0% 0% 0% round 2rem)" } : { clipPath: "inset(100% 0% 0% 0% round 2rem)" }}
            transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1], delay: ready ? 0.2 : 0 }}
          >
            <motion.video
              className="absolute inset-0 size-full object-cover object-[62%_55%]"
              src="/landing/hero-laser.mp4"
              poster="/landing/hero-laser-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              aria-hidden
              initial={reduce ? false : { scale: 1.25 }}
              animate={{ scale: ready ? 1 : 1.25 }}
              transition={{ duration: 1.8, ease: EASE, delay: ready ? 0.2 : 0 }}
            />
            {/* Respaldo con reducir movimiento: la foto del póster. */}
            <div className="absolute inset-0 -z-10 bg-[url('/landing/hero-laser-poster.jpg')] bg-cover bg-[30%_55%]" aria-hidden />
          </motion.div>

          {/* En mobile la foto ocupa todo el ancho y el parallax la baja: el sello va
              dentro del marco para no quedar cortado por los bordes de la sección. */}
          <motion.div
            className="absolute bottom-4 left-4 sm:-bottom-10 sm:-left-14"
            initial={reduce ? false : { opacity: 0, scale: 0.6, rotate: -40 }}
            animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.6, rotate: -40 }}
            transition={{ type: "spring", duration: 1.2, bounce: 0.3, delay: ready ? 1 : 0 }}
          >
            <CircularBadge />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

const BADGE_TEXT = "Turnos online · Las 24 horas · Reservá en segundos · ";

/** Sello circular con texto que gira; lleva a la reserva. */
function CircularBadge() {
  const reduce = useReducedMotion();
  return (
    <Link
      href="/reservar"
      aria-label="Reservar turno online, las 24 horas"
      className="group relative grid size-32 place-items-center rounded-full bg-[var(--l-bone)] shadow-[0_20px_50px_-20px_rgb(28_29_31/0.4)] sm:size-40"
    >
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 size-full p-2 text-[var(--l-ink)]"
        aria-hidden
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 22, ease: "linear", repeat: Infinity }}
      >
        <defs>
          <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="fill-current text-[15.5px] uppercase tracking-[0.32em]">
          <textPath href="#badge-circle">{BADGE_TEXT}</textPath>
        </text>
      </motion.svg>
      <span className="grid size-12 place-items-center rounded-full bg-[var(--l-ink)] text-white transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110 sm:size-14">
        <ArrowUpRight aria-hidden className="size-6" />
      </span>
    </Link>
  );
}
