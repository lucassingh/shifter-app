"use client";

import { ArrowRight, CalendarCheck2, ShieldCheck } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useMovimientoReducido } from "./motion";
import BlurText from "./react-bits/BlurText";
import Magnet from "./react-bits/Magnet";

type Props = {
  nombre: string;
  ciudad: string;
  titulo: string;
  bajada: string;
  sacarTurno: string;
  portada: { src: string; alt: string };
  totales: { profesionales: number; especialidades: number; coberturas: number };
};

/** Portada del centro: titular, acciones y la "recta" que cruza la escena. */
export function PortalHero({ nombre, ciudad, titulo, bajada, sacarTurno, portada, totales }: Props) {
  const reduce = useMovimientoReducido();
  const ref = useRef<HTMLElement>(null);
  // Parallax: la foto baja más lento que el texto y el texto se desvanece al salir.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fotoY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  const fotoScale = useTransform(scrollYProgress, [0, 1], [1.12, 1.2]);
  const textoY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textoOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const datos = [
    { valor: totales.profesionales, label: "profesionales" },
    { valor: totales.especialidades, label: "especialidades" },
    { valor: `${Math.floor(totales.coberturas / 10) * 10}+`, label: "coberturas" },
  ];

  return (
    <section
      ref={ref}
      id="inicio"
      tabIndex={-1}
      aria-labelledby="hero-titulo"
      className="relative isolate -mt-[72px] overflow-hidden pt-[72px] outline-none"
    >
      {/* Fondo: tinte del centro con dos luces y una grilla muy tenue. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--centro-tint)_0%,#f7fcfa_62%,#ffffff_100%)]" />
      <div aria-hidden className="absolute -right-[18%] -top-[30%] -z-10 aspect-square w-[70vw] max-w-[980px] rounded-full bg-[radial-gradient(closest-side,rgb(44_196_160/0.28),transparent)]" />
      <div aria-hidden className="absolute -left-[20%] top-[40%] -z-10 aspect-square w-[50vw] max-w-[700px] rounded-full bg-[radial-gradient(closest-side,rgb(14_122_99/0.10),transparent)]" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.5] [background-image:linear-gradient(rgb(14_122_99/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(14_122_99/0.06)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
      />

      <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-20 pt-12 sm:px-8 md:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:pb-28">
        <motion.div style={reduce ? undefined : { y: textoY, opacity: textoOpacity }}>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", duration: 0.7, bounce: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#bfe5d7] bg-white/70 px-3.5 py-1.5 text-[13.5px] font-medium text-centro-ink backdrop-blur"
          >
            <span className="size-1.5 rounded-full bg-centro-accent" aria-hidden />
            {nombre} · {ciudad}
          </motion.p>

          <h1 id="hero-titulo" className="mt-6 font-display text-[clamp(2.6rem,5.2vw,4.3rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-centro-ink">
            <BlurText as="span" text={titulo} delay={70} animateBy="words" direction="bottom" trigger="load" />
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", duration: 0.9, bounce: 0, delay: 0.45 }}
            className="mt-6 max-w-[54ch] text-[17.5px] leading-relaxed text-[#2f5a4f]"
          >
            {bajada}
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", duration: 0.9, bounce: 0, delay: 0.6 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Magnet padding={60} magnetStrength={4} maxOffset={10}>
              <Link
                href={sacarTurno}
                className="group inline-flex h-[52px] items-center gap-2 rounded-2xl bg-centro px-6 text-[16px] font-semibold text-white shadow-[0_18px_40px_-18px_var(--centro)] transition-colors duration-200 hover:bg-centro-deep active:scale-[0.97]"
              >
                Sacar turno
                <ArrowRight aria-hidden className="size-4 transition-transform duration-300 ease-snappy group-hover:translate-x-1" />
              </Link>
            </Magnet>
            <a
              href="#profesionales"
              className="inline-flex h-[52px] items-center rounded-2xl border border-[#bfe5d7] bg-white px-6 text-[16px] font-semibold text-centro-ink transition-colors hover:border-centro hover:bg-centro-tint"
            >
              Ver profesionales
            </a>
          </motion.div>

          <motion.dl
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-[#cdeadd] pt-6"
          >
            {datos.map((dato) => (
              <div key={dato.label}>
                <dt className="sr-only">{dato.label}</dt>
                <dd>
                  <span className="block font-display text-[clamp(1.75rem,3vw,2.25rem)] font-extrabold tabular-nums tracking-[-0.03em] text-centro-ink">
                    {dato.valor}
                  </span>
                  <span aria-hidden className="text-[14px] text-[#3f6b5f]">
                    {dato.label}
                  </span>
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
          {/* La recta: cruza la escena por detrás de la foto, como la avenida que le da nombre al centro. */}
          <motion.div
            aria-hidden
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, ease: [0.23, 1, 0.32, 1], delay: 0.5 }}
            className="absolute -left-[12%] top-[58%] h-[3px] w-[124%] origin-left rounded-full bg-[linear-gradient(90deg,transparent,var(--centro-accent)_18%,var(--centro-accent)_82%,transparent)]"
          />

          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", duration: 1.1, bounce: 0, delay: 0.15 }}
            className="relative aspect-[4/4.6] overflow-hidden rounded-[32px] shadow-[0_40px_80px_-40px_rgb(10_58_48/0.55)]"
          >
            <motion.div className="absolute inset-0" style={reduce ? undefined : { y: fotoY, scale: fotoScale }}>
              <Image
                src={portada.src}
                alt={portada.alt}
                fill
                priority
                sizes="(min-width: 1024px) 520px, 90vw"
                className="object-cover object-[60%_center]"
              />
            </motion.div>
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(10_58_48/0.35))]" />
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", duration: 0.9, bounce: 0.2, delay: 0.95 }}
            className="absolute -left-4 bottom-10 w-[min(310px,88%)] rounded-2xl border border-white/70 bg-white/95 p-4 shadow-[0_24px_50px_-24px_rgb(10_58_48/0.5)] backdrop-blur sm:-left-10"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-centro-tint text-centro">
                <CalendarCheck2 aria-hidden className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-[#3f6b5f]">Turno confirmado</p>
                <p className="truncate font-display text-[15px] font-bold text-centro-ink">Clínica médica · mar 10:30</p>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-[#55627a]">
              <ShieldCheck aria-hidden className="size-3.5 text-centro" />
              Te llegó la confirmación por WhatsApp
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
